import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function cx({ isActive }) {
  return isActive
    ? "text-brand-700 font-medium"
    : "text-slate-600 hover:text-slate-900";
}

export function Shell({ children }) {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-full">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-brand-600" />
            <div className="leading-tight">
              <div className="font-semibold">VitalPlasma</div>
              <div className="text-xs text-slate-500">Plasma Donor Management</div>
            </div>
          </Link>
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <nav className="hidden items-center gap-4 md:flex">
                  <NavLink to="/app" className={cx}>
                    Dashboard
                  </NavLink>
                  <NavLink to="/notifications" className={cx}>
                    Notifications
                  </NavLink>
                </nav>
                <div className="hidden text-sm text-slate-600 md:block">
                  {user.name} · <span className="uppercase">{user.role}</span>
                </div>
                <button
                  onClick={logout}
                  className="rounded-lg border px-3 py-1.5 text-sm hover:bg-slate-50"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link className="rounded-lg px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100" to="/login">
                  Login
                </Link>
                <Link className="rounded-lg bg-brand-600 px-3 py-1.5 text-sm text-white hover:bg-brand-700" to="/signup">
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}

