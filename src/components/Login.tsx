import { useState, type FormEvent } from "react";
import { login, type User } from "../services/api";

type Props = { onLoggedIn: (u: User) => void; online: "checking" | "ok" | "error" };

export default function Login({ onLoggedIn, online }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      onLoggedIn(await login(email, password));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login">
      <section className="login-art">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true" />
          <span>
            <strong>OSADI</strong>
            <small>Worker Housing</small>
          </span>
        </div>
        <div className="login-pitch">
          <h1>Every worker, every bed, on record.</h1>
          <p>Hostels, check-ins and move-outs for the workers OSADI places, in one place.</p>
        </div>
      </section>

      <section className="login-form">
        <form onSubmit={submit} className="form">
          <h2>Log in</h2>
          <p className="muted">Use the email your admin set up for you.</p>
          <label>
            Email
            <input type="email" autoComplete="username" value={email}
              onChange={(e) => setEmail(e.target.value)} required autoFocus />
          </label>
          <label>
            Password
            <input type="password" autoComplete="current-password" value={password}
              onChange={(e) => setPassword(e.target.value)} required />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <button type="submit" className="primary" disabled={busy}>{busy ? "Logging in…" : "Log in"}</button>
          {online === "error" && (
            <p className="error">Can't reach the system right now. Check your connection and try again.</p>
          )}
          <p className="muted small">Forgot your password? Ask your admin to reset it.</p>
        </form>
      </section>
    </div>
  );
}
