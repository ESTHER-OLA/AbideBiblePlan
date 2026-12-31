import { io } from "socket.io-client";
export const API = import.meta.env.VITE_API_URL || "";
export const connect = () =>
  io(API || undefined, { auth: { token: localStorage.token } });
export let MONTHS;
export const TOTAL = 365;
export async function loadPlan() {
  const r = await fetch(API + "/api/plan");
  if (!r.ok) throw new Error();
  MONTHS = await r.json();
}
