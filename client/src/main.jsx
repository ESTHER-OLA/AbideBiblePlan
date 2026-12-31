import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { loadPlan } from "./plan.js";
import "./style.css";
const root = createRoot(document.getElementById("root"));
root.render(<p>Loading your plan…</p>);
loadPlan().then(
  () => root.render(<App />),
  () =>
    root.render(<p>We could not reach the server. Refresh to try again.</p>),
);
