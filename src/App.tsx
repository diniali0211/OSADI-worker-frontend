import { useEffect, useState } from "react";
import { getHealth } from "./services/api";

type State = "checking" | "ok" | "error";

export default function App() {
  const [state, setState] = useState<State>("checking");
  const [detail, setDetail] = useState("");

  useEffect(() => {
    getHealth()
      .then((h) => {
        setState(h.status === "ok" && h.database === "ok" ? "ok" : "error");
        setDetail(`Backend: ${h.status}, database: ${h.database}`);
      })
      .catch((e: Error) => {
        setState("error");
        setDetail(e.message);
      });
  }, []);

  const label = { checking: "Checking…", ok: "Connected", error: "Not connected" }[state];

  return (
    <main className="page">
      <h1>OSADI Foreign Worker System</h1>
      <div className={`status status-${state}`}>
        <span className="dot" />
        <strong>{label}</strong>
      </div>
      {detail && <p className="detail">{detail}</p>}
    </main>
  );
}
