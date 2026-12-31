import { useEffect, useState, type FormEvent } from "react";
import { createUser, listRoles, listUsers, type Role, type UserRow } from "../services/api";
import { initials } from "../labels";

export default function Users() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ full_name: "", email: "", temporary_password: "", role: "" });

  async function load() {
    try {
      const [u, r] = await Promise.all([listUsers(), listRoles()]);
      setUsers(u);
      setRoles(r);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const roleName = (code: string) => roles.find((r) => r.code === code)?.name ?? code;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const u = await createUser({
        full_name: form.full_name,
        email: form.email,
        temporary_password: form.temporary_password,
        role_codes: [form.role],
      });
      setMessage(`${u.full_name} added. Give them their temporary password; they'll choose their own when they first log in.`);
      setForm({ full_name: "", email: "", temporary_password: "", role: "" });
      setAdding(false);
      await load();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <header className="page-head with-action">
        <div>
          <h1>Staff</h1>
          <p>Everyone who can log in, and the role that decides what they can do.</p>
        </div>
        {!adding && (
          <button className="primary" onClick={() => { setAdding(true); setMessage(""); }}>Add staff member</button>
        )}
      </header>

      {message && <p className="notice" role="status">{message}</p>}

      {adding && (
        <form className="panel" onSubmit={submit}>
          <h2>Add staff member</h2>
          <div className="grid">
            <label>
              Full name
              <input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required autoFocus />
            </label>
            <label>
              Email
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </label>
            <label>
              Temporary password
              <input value={form.temporary_password} minLength={8}
                onChange={(e) => setForm({ ...form, temporary_password: e.target.value })} required />
            </label>
            <label>
              Role
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} required>
                <option value="">Choose a role</option>
                {roles.map((r) => <option key={r.code} value={r.code}>{r.name}</option>)}
              </select>
            </label>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="row">
            <button type="submit" className="primary" disabled={busy}>{busy ? "Adding…" : "Add staff member"}</button>
            <button type="button" className="ghost" onClick={() => { setAdding(false); setError(""); }}>Cancel</button>
          </div>
        </form>
      )}

      {!adding && error && <p className="error" role="alert">{error}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Name</th><th>Role</th><th>Status</th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>
                  <span className="person">
                    <span className="avatar small">{initials(u.full_name)}</span>
                    <span>
                      <strong>{u.full_name}</strong>
                      <small>{u.email}</small>
                    </span>
                  </span>
                </td>
                <td>{u.roles.map(roleName).join(", ")}</td>
                <td>
                  <span className={u.is_active ? "state state-on" : "state"}>{u.is_active ? "Active" : "Disabled"}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
