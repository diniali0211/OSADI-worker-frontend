import { useEffect, useState } from "react";
import { clearToken, getHealth, getMe, getToken, type User } from "./services/api";
import { DUTIES, ROLE_NAMES, initials } from "./labels";
import Login from "./components/Login";
import ChangePassword from "./components/ChangePassword";
import Users from "./components/Users";

type State = "checking" | "ok" | "error";
type Page = "home" | "staff" | "password";

export default function App() {
  const [state, setState] = useState<State>("checking");
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(!!getToken());
  const [page, setPage] = useState<Page>("home");

  useEffect(() => {
    getHealth()
      .then((h) => setState(h.status === "ok" && h.database === "ok" ? "ok" : "error"))
      .catch(() => setState("error"));
    if (getToken()) {
      getMe()
        .then(setUser)
        .catch(() => clearToken())
        .finally(() => setLoading(false));
    }
  }, []);

  function logout() {
    clearToken();
    setUser(null);
    setPage("home");
  }

  async function passwordChanged() {
    setPage("home");
    setUser(await getMe());
  }

  if (loading) return <div className="loading">Loading…</div>;

  if (!user) return <Login onLoggedIn={setUser} online={state} />;

  if (user.must_change_password) {
    return (
      <div className="solo">
        <ChangePassword forced onDone={passwordChanged} />
      </div>
    );
  }

  const canManageStaff = user.duties.includes("manage_users");
  const roleNames = user.roles.map((r) => ROLE_NAMES[r] ?? r).join(", ");
  const statusText = { checking: "Checking connection…", ok: "System online", error: "Can't reach the system" }[state];

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true" />
          <span>
            <strong>OSADI</strong>
            <small>Worker Housing</small>
          </span>
        </div>

        <nav className="nav">
          <button className={page === "home" ? "active" : ""} onClick={() => setPage("home")}>Home</button>
          {canManageStaff && (
            <button className={page === "staff" ? "active" : ""} onClick={() => setPage("staff")}>Staff</button>
          )}
        </nav>

        <div className="me">
          <span className="avatar">{initials(user.full_name)}</span>
          <span className="me-text">
            <strong>{user.full_name}</strong>
            <small>{roleNames}</small>
          </span>
          <div className="me-actions">
            <button onClick={() => setPage("password")}>Change password</button>
            <button onClick={logout}>Log out</button>
          </div>
          <p className={`online online-${state}`}><span className="dot" />{statusText}</p>
        </div>
      </aside>

      <main className="main">
        {page === "home" && (
          <>
            <header className="page-head">
              <h1>Selamat datang, {user.full_name.split(" ")[0]}</h1>
              <p>You're signed in as {roleNames}. Here is what your role lets you do.</p>
            </header>
            <ul className="duties">
              {DUTIES.filter((d) => user.duties.includes(d.code)).map((d) => (
                <li key={d.code}>
                  <span>{d.label}</span>
                  {d.ready ? (
                    d.code === "manage_users" ? (
                      <button className="tag tag-ready" onClick={() => setPage("staff")}>Open</button>
                    ) : (
                      <span className="tag tag-ready">Available</span>
                    )
                  ) : (
                    <span className="tag">Coming next</span>
                  )}
                </li>
              ))}
            </ul>
            {user.duties.length === 0 && (
              <p className="muted">Your role has no duties yet. Ask your admin to add some.</p>
            )}
          </>
        )}

        {page === "staff" && canManageStaff && <Users />}

        {page === "password" && (
          <ChangePassword forced={false} onDone={passwordChanged} onCancel={() => setPage("home")} />
        )}
      </main>
    </div>
  );
}
