import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pg from "pg";
import path from "node:path";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { MONTHS } from "./plan.js";

const {
  DATABASE_URL,
  JWT_SECRET,
  API_BIBLE_KEY,
  CLIENT_ORIGIN = "http://localhost:5173",
  PORT = 4000,
} = process.env;
if (!DATABASE_URL || !JWT_SECRET || JWT_SECRET.length < 32)
  throw new Error(
    "Set DATABASE_URL and a JWT_SECRET of 32+ characters in .env",
  );
const db = new pg.Pool({ connectionString: DATABASE_URL });
await db.query(`CREATE TABLE IF NOT EXISTS users(id SERIAL PRIMARY KEY, email TEXT UNIQUE NOT NULL, hash TEXT NOT NULL, prefs JSONB NOT NULL DEFAULT '{}');
CREATE TABLE IF NOT EXISTS items(user_id INT REFERENCES users ON DELETE CASCADE, section TEXT, key TEXT, value JSONB NOT NULL, PRIMARY KEY(user_id,section,key))`);

const SECTIONS = ["done", "notes", "marks", "favs", "bookmarks", "answers"];
const origin = CLIENT_ORIGIN.split(",");
const app = express();
const server = createServer(app);
const io = new Server(server, { cors: { origin } });
const uid = (token) => jwt.verify(token, JWT_SECRET).id;
io.use((s, next) => {
  try {
    s.join("u" + uid(s.handshake.auth.token));
    next();
  } catch {
    next(new Error("unauthorized"));
  }
});

app.set("trust proxy", 1);
app.use(helmet(), cors({ origin }), express.json({ limit: "50kb" }));
const h = (fn) => (req, res, next) => fn(req, res, next).catch(next);
const auth = (req, res, next) => {
  try {
    req.uid = uid((req.headers.authorization || "").slice(7));
    next();
  } catch {
    res.status(401).json({ error: "Please log in again." });
  }
};

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.get("/api/plan", (req, res) => res.json(MONTHS));
app.post(
  "/api/auth/:mode",
  rateLimit({
    windowMs: 15 * 60e3,
    limit: 20,
    message: { error: "Too many attempts. Try again in 15 minutes." },
  }),
  h(async (req, res) => {
    const email = String(req.body.email || "")
        .trim()
        .toLowerCase(),
      password = String(req.body.password || "");
    if (
      !/^\S+@\S+\.\S+$/.test(email) ||
      password.length < 8 ||
      password.length > 72
    )
      return res.status(400).json({
        error: "Use a valid email and a password of 8 to 72 characters.",
      });
    let user;
    if (req.params.mode === "signup") {
      user = (
        await db.query(
          "INSERT INTO users(email,hash) VALUES($1,$2) ON CONFLICT DO NOTHING RETURNING id",
          [email, await bcrypt.hash(password, 12)],
        )
      ).rows[0];
      if (!user)
        return res.status(409).json({
          error: "That email already has an account. Log in instead.",
        });
    } else {
      user = (
        await db.query("SELECT id,hash FROM users WHERE email=$1", [email])
      ).rows[0];
      if (!user || !(await bcrypt.compare(password, user.hash)))
        return res
          .status(401)
          .json({ error: "Email or password is incorrect." });
    }
    res.json({
      token: jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: "7d" }),
    });
  }),
);
app.get(
  "/api/data",
  auth,
  h(async (req, res) => {
    const user = (
      await db.query("SELECT prefs FROM users WHERE id=$1", [req.uid])
    ).rows[0];
    if (!user) return res.status(401).json({ error: "Please log in again." });
    const data = {
      ...Object.fromEntries(SECTIONS.map((s) => [s, {}])),
      prefs: user.prefs,
    };
    for (const r of (
      await db.query("SELECT * FROM items WHERE user_id=$1", [req.uid])
    ).rows)
      data[r.section][r.key] = r.value;
    res.json(data);
  }),
);
app.put(
  "/api/data/:section",
  auth,
  h(async (req, res) => {
    const { section } = req.params,
      { key, value } = req.body;
    if (
      !SECTIONS.includes(section) ||
      !/^[\w:.-]{1,60}$/.test(key) ||
      value === undefined
    )
      return res.sendStatus(400);
    if (value === null)
      await db.query(
        "DELETE FROM items WHERE user_id=$1 AND section=$2 AND key=$3",
        [req.uid, section, key],
      );
    else
      await db.query(
        "INSERT INTO items VALUES($1,$2,$3,$4) ON CONFLICT(user_id,section,key) DO UPDATE SET value=$4",
        [req.uid, section, key, JSON.stringify(value)],
      );
    io.to("u" + req.uid).emit("sync");
    res.json({ ok: true });
  }),
);
app.put(
  "/api/prefs",
  auth,
  h(async (req, res) => {
    const version = String(req.body.version || "");
    if (!/^[\w:-]{1,60}$/.test(version)) return res.sendStatus(400);
    await db.query("UPDATE users SET prefs=$2 WHERE id=$1", [
      req.uid,
      { version },
    ]);
    io.to("u" + req.uid).emit("sync");
    res.json({ ok: true });
  }),
);

// Bible text: getBible (open texts) and, with a key, API.Bible (licensed texts)
const cache = new Map();
async function get(url, headers) {
  const hit = cache.get(url);
  if (hit && hit.until > Date.now()) return hit.body;
  const r = await fetch(url, { headers, signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error("Bible provider " + r.status);
  const body = await r.json();
  if (cache.size > 500) cache.clear();
  cache.set(url, { body, until: Date.now() + 3600e3 });
  return body;
}
const AB = "https://rest.api.bible/v1/bibles";
const USFM =
  "GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV".split(
    " ",
  );
app.get(
  "/api/versions",
  h(async (req, res) => {
    const lists = await Promise.allSettled([
      get("https://api.getbible.net/v2/translations.json").then((j) =>
        Object.values(j).map((v) => ({
          id: v.abbreviation,
          name: v.translation,
          language: v.language,
        })),
      ),
      API_BIBLE_KEY
        ? get(AB, { "api-key": API_BIBLE_KEY }).then((j) =>
            j.data.map((v) => ({
              id: "ab:" + v.id,
              name: `${v.abbreviationLocal} - ${v.name}`,
              language: v.language.name,
            })),
          )
        : [],
    ]);
    res.json(
      lists
        .flatMap((l) => l.value || [])
        .sort((a, b) =>
          (a.language + a.name).localeCompare(b.language + b.name),
        ),
    );
  }),
);
app.get(
  "/api/bible/:v/:book/:ch",
  h(async (req, res) => {
    const { v, book, ch } = req.params;
    if (
      !/^(ab:[\w-]+|\w+)$/.test(v) ||
      !USFM[book - 1] ||
      !/^\d{1,3}$/.test(ch)
    )
      return res.sendStatus(400);
    if (!v.startsWith("ab:"))
      return res.json({
        verses: (
          await get(`https://api.getbible.net/v2/${v}/${book}/${ch}.json`)
        ).verses,
      });
    const { data } = await get(
      `${AB}/${v.slice(3)}/chapters/${USFM[book - 1]}.${ch}?content-type=text&include-verse-numbers=true`,
      { "api-key": API_BIBLE_KEY },
    );
    const parts = data.content.split(/\[(\d+)(?:-\d+)?\]/).slice(1),
      verses = [];
    for (let i = 0; i < parts.length; i += 2)
      verses.push({ verse: +parts[i], text: parts[i + 1].trim() });
    res.json({ verses, copyright: data.copyright });
  }),
);

app.use(express.static(path.join(import.meta.dirname, "../dist")));
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(500).json({
    error: "Something went wrong. Try again, or choose another version.",
  });
});
server.listen(PORT, () => console.log("Server on port " + PORT));
