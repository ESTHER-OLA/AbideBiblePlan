import { useEffect, useState } from "react";
import { API, MONTHS, TOTAL, connect } from "./plan.js";

async function api(url, method = "GET", body) {
  const r = await fetch(API + "/api" + url, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + localStorage.token,
    },
    body: body && JSON.stringify(body),
  });
  const json = await r.json().catch(() => ({}));
  if (!r.ok)
    throw Object.assign(
      new Error(json.error || "Could not reach the server."),
      { status: r.status },
    );
  return json;
}
const today = () => {
  const d = new Date();
  return d.getFullYear() === 2027
    ? MONTHS[d.getMonth()].days[d.getDate() - 1]
    : MONTHS[0].days[0];
};

export default function App() {
  const [data, setData] = useState(null);
  const [month, setMonth] = useState(today().key.split("-")[0] - 1);
  const [open, setOpen] = useState(null);
  const [view, setView] = useState("plan");
  const [login, setLogin] = useState(false);
  const [error, setError] = useState("");
  const [versions, setVersions] = useState([]);
  const version = data?.prefs.version || "kjv";
  const signedIn = !!data;
  const load = () => api("/data").then(setData);
  const logout = () => {
    localStorage.removeItem("token");
    setData(null);
    setOpen(null);
    setView("plan");
  };
  useEffect(() => {
    if (localStorage.token)
      load().catch((e) => (e.status === 401 ? logout() : setError(e.message)));
    api("/versions")
      .then(setVersions)
      .catch((e) => setError(e.message));
  }, []);
  useEffect(() => {
    if (!signedIn) return;
    const socket = connect();
    const sync = () => load().catch((e) => setError(e.message));
    socket.on("sync", sync).on("connect", sync);
    return () => {
      socket.disconnect();
    };
  }, [signedIn]);
  const put = async (section, key, value) => {
    try {
      await api("/data/" + section, "PUT", { key, value });
      setData((d) => {
        const s = { ...d[section], [key]: value };
        if (value === null) delete s[key];
        return { ...d, [section]: s };
      });
      setError("");
    } catch (e) {
      e.status === 401 ? logout() : setError("Not saved. " + e.message);
    }
  };
  const read = (d) => {
    if (!data) return setLogin(true);
    setOpen(d);
    setView("read");
    window.scrollTo(0, 0);
  };
  const pick = async (v) => {
    try {
      await api("/prefs", "PUT", { version: v });
      setData((d) => ({ ...d, prefs: { version: v } }));
    } catch (e) {
      setError("Not saved. " + e.message);
    }
  };
  const M = MONTHS[month];
  const done = data ? Object.keys(data.done).length : 0;

  return (
    <div style={{ "--hue": (220 + month * 30) % 360 }}>
      <nav>
        <b onClick={() => setView("plan")}>Year of Growth</b>
        <button onClick={() => setView("plan")}>Plan</button>
        <button onClick={() => read(today())}>Read</button>
        {data && <button onClick={() => setView("saved")}>Saved</button>}
        {data && <button onClick={() => setView("settings")}>Settings</button>}
        <button className="gold" onClick={data ? logout : () => setLogin(true)}>
          {data ? "Log out" : "Sign up or log in"}
        </button>
      </nav>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {login && (
        <Auth
          close={() => setLogin(false)}
          done={() => load().then(() => setLogin(false))}
        />
      )}

      {view === "plan" && (
        <>
          <header>
            <h1>2027, our year of spiritual growth</h1>
            <p>
              One theme a month. One chapter a day. “Meditate therein day and
              night” (Joshua 1:8).
            </p>
            <div className="dots">
              {MONTHS.flatMap((x) =>
                x.days.map((d) => (
                  <i
                    key={d.key}
                    title={`${x.name} ${d.day}: ${d.label}`}
                    style={{ "--h": (220 + x.m * 30) % 360 }}
                    className={data?.done[d.key] ? "on" : ""}
                    onClick={() => {
                      setMonth(x.m);
                      read(d);
                    }}
                  />
                )),
              )}
            </div>
            <p>
              {data
                ? `${done} of ${TOTAL} chapters read`
                : "Sign up to fill in your year."}
            </p>
          </header>
          <div className="months">
            {MONTHS.map((x) => (
              <button
                key={x.m}
                className={x.m === month ? "sel" : ""}
                onClick={() => setMonth(x.m)}
              >
                {x.name.slice(0, 3)}
              </button>
            ))}
          </div>
          <main>
            <h2>
              {M.name}: {M.theme}
            </h2>
            <p className="question">{M.question}</p>
            <p>{M.why}</p>
            <ol className="days">
              {M.days.map((d) => (
                <li key={d.key}>
                  <button
                    className={data?.done[d.key] ? "read" : ""}
                    onClick={() => read(d)}
                  >
                    <small>{d.day}</small>
                    {d.label}
                    {data?.done[d.key] && " ✓"}
                  </button>
                </li>
              ))}
            </ol>
            <p>
              <strong>Expected growth.</strong> {M.growth}
            </p>
            {data && (
              <Reflect
                key={month}
                id={"m" + (month + 1)}
                title={`${M.name} check-in`}
                data={data}
                put={put}
                questions={[
                  M.question,
                  `Where did I grow in ${M.theme.toLowerCase()} this month?`,
                  "What will I carry into next month?",
                ]}
                prayer={`Father, thank You for walking with me through ${M.name}. Root what I have learned about ${M.theme.toLowerCase()} in my heart and let it show in how I live. In Jesus’ name, amen.`}
              />
            )}
          </main>
        </>
      )}

      {view === "read" && data && open && (
        <Reader
          key={open.key}
          d={open}
          version={version}
          versions={versions}
          data={data}
          put={put}
          go={read}
        />
      )}

      {view === "settings" && data && (
        <main>
          <h2>Settings</h2>
          <p>Your default Bible language and version on all your devices.</p>
          <Picker versions={versions} value={version} onChange={pick} />
        </main>
      )}

      {view === "saved" && data && (
        <main>
          <h2>Saved verses</h2>
          {[
            ["bookmarks", "Bookmarks"],
            ["favs", "Favourites"],
            ["marks", "Highlights"],
          ].map(([s, title]) => (
            <section key={s}>
              <h3>{title}</h3>
              {!Object.keys(data[s]).length && (
                <p>Tap a verse while reading to add one.</p>
              )}
              {Object.entries(data[s]).map(([k, v]) => (
                <p key={k} className="saved">
                  <b>{v.ref}</b> {v.text}{" "}
                  <button onClick={() => put(s, k, null)}>Remove</button>
                </p>
              ))}
            </section>
          ))}
        </main>
      )}
    </div>
  );
}

function Auth({ close, done }) {
  const [mode, setMode] = useState("signup");
  const [f, setF] = useState({ email: "", password: "" });
  const [msg, setMsg] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    try {
      localStorage.token = (await api("/auth/" + mode, "POST", f)).token;
      await done();
    } catch (x) {
      setMsg(x.message);
    }
  };
  const title = mode === "signup" ? "Create account" : "Log in";
  return (
    <div className="modal">
      <form onSubmit={submit}>
        <h2>{title}</h2>
        {["email", "password"].map((k) => (
          <label key={k}>
            {k === "email" ? "Email" : "Password (8+ characters)"}
            <input
              type={k}
              required
              value={f[k]}
              onChange={(e) => setF({ ...f, [k]: e.target.value })}
            />
          </label>
        ))}
        {msg && <p className="error">{msg}</p>}
        <button className="gold">{title}</button>
        <button
          type="button"
          onClick={() => setMode(mode === "signup" ? "login" : "signup")}
        >
          {mode === "signup"
            ? "I already have an account"
            : "I need an account"}
        </button>
        <button type="button" onClick={close}>
          Close
        </button>
      </form>
    </div>
  );
}

function Picker({ versions, value, onChange }) {
  const language = versions.find((v) => v.id === value)?.language || "";
  return (
    <div className="picker">
      <label>
        Language
        <select
          value={language}
          onChange={(e) =>
            onChange(versions.find((v) => v.language === e.target.value).id)
          }
        >
          {[...new Set(versions.map((v) => v.language))].map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
      </label>
      <label>
        Version
        <select value={value} onChange={(e) => onChange(e.target.value)}>
          {versions
            .filter((v) => v.language === language)
            .map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
        </select>
      </label>
    </div>
  );
}

function useChapter(version, book, ch) {
  const [s, set] = useState({});
  useEffect(() => {
    let live = true;
    set({});
    if (!version) return;
    api(`/bible/${version}/${book}/${ch}`)
      .then((j) => live && set(j))
      .catch((e) => live && set({ error: e.message }));
    return () => {
      live = false;
    };
  }, [version, book, ch]);
  return s;
}

function Verse({ v, d, current, versions, data, sel, setSel, toggle }) {
  const [alt, setAlt] = useState(null);
  const [choosing, setChoosing] = useState(false);
  const other = useChapter(alt, d.book, d.ch);
  const found = other.verses?.find((x) => x.verse === v.verse);
  const text = !alt ? v.text : found?.text;
  const k = `${d.book}.${d.ch}.${v.verse}`;
  const name = versions.find((x) => x.id === alt)?.name;
  return (
    <div>
      <p
        dir="auto"
        tabIndex="0"
        className={data.marks[k] ? "marked" : ""}
        onClick={() => setSel(sel === v.verse ? null : v.verse)}
        onKeyDown={(e) => e.key === "Enter" && setSel(v.verse)}
      >
        <sup>{v.verse}</sup>{" "}
        {text ||
          other.error ||
          (other.verses
            ? "This verse is not available in that version."
            : "Loading…")}
        {data.favs[k] && " ♥"}
        {data.bookmarks[k] && " 🔖"}
      </p>
      {sel === v.verse && text && (
        <span className="tools">
          {[
            ["marks", "Highlight"],
            ["favs", "Favourite"],
            ["bookmarks", "Bookmark"],
          ].map(([s, t]) => (
            <button key={s} onClick={() => toggle(s, { verse: v.verse, text })}>
              {data[s][k] ? "Remove " + t.toLowerCase() : t}
            </button>
          ))}
        </span>
      )}
      <button
        className="switch"
        aria-expanded={choosing}
        onClick={() => setChoosing(!choosing)}
      >
        {name || "Language and version"} ▾
      </button>
      {alt && (
        <button
          className="switch"
          onClick={() => {
            setAlt(null);
            setChoosing(false);
          }}
        >
          Reset
        </button>
      )}
      {alt && other.copyright && <small> {other.copyright}</small>}
      {choosing && (
        <Picker versions={versions} value={alt || current} onChange={setAlt} />
      )}
    </div>
  );
}

function Reader({ d, version: preferred, versions, data, put, go }) {
  const [version, setVersion] = useState(preferred);
  useEffect(() => setVersion(preferred), [preferred]);
  const [sel, setSel] = useState(null);
  const chapter = useChapter(version, d.book, d.ch);
  const mem = useChapter(version, d.memory.book, d.memory.ch);
  const M = MONTHS[d.key.split("-")[0] - 1];
  const all = MONTHS.flatMap((m) => m.days);
  const i = all.findIndex((x) => x.key === d.key);
  const toggle = (s, v) => {
    const k = `${d.book}.${d.ch}.${v.verse}`;
    put(
      s,
      k,
      data[s][k] ? null : { ref: `${d.label}:${v.verse}`, text: v.text },
    );
  };
  return (
    <main>
      <p>
        {M.name} {d.day}, {M.theme}
      </p>
      <h2>{d.label}</h2>
      <blockquote>
        {mem.verses?.find((v) => v.verse === d.memory.v)?.text ||
          mem.error ||
          "Loading…"}
        <cite>Memory verse: {d.memory.label}</cite>
      </blockquote>
      {chapter.error && <p className="error">{chapter.error}</p>}
      {!chapter.verses && !chapter.error && <p>Loading chapter…</p>}
      <article>
        {chapter.verses?.map((v) => (
          <Verse
            key={v.verse}
            v={v}
            d={d}
            current={version}
            versions={versions}
            data={data}
            sel={sel}
            setSel={setSel}
            toggle={toggle}
          />
        ))}
      </article>
      {chapter.copyright && <small>{chapter.copyright}</small>}
      <Picker versions={versions} value={version} onChange={setVersion} />
      <button
        className="gold wide"
        onClick={() => put("done", d.key, data.done[d.key] ? null : true)}
      >
        {data.done[d.key] ? "Read ✓ (tap to undo)" : "Mark as read"}
      </button>
      <Reflect
        id={"d" + d.key}
        title="Reflect and pray"
        data={data}
        put={put}
        questions={[
          `What was happening in ${d.label}, and what did it mean to its first readers?`,
          `What does it show me about ${M.theme.toLowerCase()}?`,
          "What is one thing I will do about it today?",
        ]}
        prayer={`Lord, thank You for Your word in ${d.label}. Help me understand it truthfully and grow in ${M.theme.toLowerCase()}. Show me one way to live it today. In Jesus’ name, amen.`}
      />
      <div className="pager">
        {i > 0 && <button onClick={() => go(all[i - 1])}>Previous day</button>}
        {i < TOTAL - 1 && (
          <button onClick={() => go(all[i + 1])}>Next day</button>
        )}
      </div>
    </main>
  );
}

function Reflect({ id, title, questions, prayer, data, put }) {
  const [a, setA] = useState(data.answers[id] || { q: ["", "", ""], score: 0 });
  const [note, setNote] = useState(data.notes[id] || "");
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (data.answers[id]) setA(data.answers[id]);
  }, [JSON.stringify(data.answers[id])]);
  useEffect(() => setNote(data.notes[id] || ""), [data.notes[id]]);
  const save = async () => {
    await put("answers", id, a);
    await put("notes", id, note);
    setSaved(true);
  };
  return (
    <section className="reflect" onChange={() => setSaved(false)}>
      <h3>{title}</h3>
      {questions.map((q, i) => (
        <label key={q}>
          {q}
          <textarea
            value={a.q[i]}
            onChange={(e) =>
              setA({
                ...a,
                q: a.q.map((x, j) => (j === i ? e.target.value : x)),
              })
            }
          />
        </label>
      ))}
      <p>How well am I living this? (1 is struggling, 5 is flourishing)</p>
      <div>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            className={a.score === n ? "sel" : ""}
            onClick={() => {
              setA({ ...a, score: n });
              setSaved(false);
            }}
          >
            {n}
          </button>
        ))}
      </div>
      <h3>Prayer</h3>
      <p className="prayer">{prayer}</p>
      <label>
        My notes
        <textarea
          rows="4"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </label>
      <button className="gold" onClick={save}>
        {saved ? "Saved" : "Save reflection"}
      </button>
    </section>
  );
}
