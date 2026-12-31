import { useState, type FormEvent } from "react";
import { changePassword } from "../services/api";

type Props = { forced: boolean; onDone: () => void; onCancel?: () => void };

export default function ChangePassword({ forced, onDone, onCancel }: Props) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [repeat, setRepeat] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (next !== repeat) {
      setError("The new passwords don't match");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await changePassword(current, next);
      onDone();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form narrow" onSubmit={submit}>
      <h2>{forced ? "Set your own password" : "Change password"}</h2>
      <p className="muted">
        {forced
          ? "You're using a temporary password from your admin. Choose your own to continue."
          : "Use at least 8 characters."}
      </p>
      <label>
        {forced ? "Temporary password" : "Current password"}
        <input type="password" autoComplete="current-password" value={current}
          onChange={(e) => setCurrent(e.target.value)} required />
      </label>
      <label>
        New password (at least 8 characters)
        <input type="password" autoComplete="new-password" value={next}
          onChange={(e) => setNext(e.target.value)} minLength={8} required />
      </label>
      <label>
        New password again
        <input type="password" autoComplete="new-password" value={repeat}
          onChange={(e) => setRepeat(e.target.value)} minLength={8} required />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="row">
        <button type="submit" className="primary" disabled={busy}>{busy ? "Saving…" : "Save password"}</button>
        {onCancel && <button type="button" className="ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
