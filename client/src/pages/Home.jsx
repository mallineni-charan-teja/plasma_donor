import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Home() {
  const { user } = useAuth();
  return (
    <div className="grid gap-8 md:grid-cols-2 md:items-center">
      <div className="space-y-4">
        <div className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-sm text-brand-700">
          Production-ready MERN plasma matching
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">
          VitalPlasma – Plasma Donor Management System
        </h1>
        <p className="text-slate-600">
          Donors update availability, hospitals create urgent requests, and the system matches by blood group and
          location with real-time notifications.
        </p>
        <div className="flex flex-wrap gap-2">
          {user ? (
            <Link className="rounded-lg bg-brand-600 px-4 py-2 text-white hover:bg-brand-700" to="/app">
              Go to dashboard
            </Link>
          ) : (
            <>
              <Link className="rounded-lg bg-brand-600 px-4 py-2 text-white hover:bg-brand-700" to="/signup">
                Create account
              </Link>
              <Link className="rounded-lg border px-4 py-2 hover:bg-white" to="/login">
                Login
              </Link>
            </>
          )}
        </div>
        <div className="grid gap-2 text-sm text-slate-600">
          <div className="rounded-xl border bg-white p-3">
            <span className="font-medium text-slate-900">Roles:</span> donor · hospital · admin
          </div>
          <div className="rounded-xl border bg-white p-3">
            <span className="font-medium text-slate-900">Matching:</span> blood group + location + availability
          </div>
        </div>
      </div>
      <div className="rounded-2xl border bg-white p-6">
        <div className="grid gap-3">
          <div className="rounded-xl bg-slate-50 p-4">
            <div className="text-sm font-medium text-slate-900">Donor</div>
            <div className="text-sm text-slate-600">Create profile, toggle availability, accept/reject requests.</div>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <div className="text-sm font-medium text-slate-900">Hospital</div>
            <div className="text-sm text-slate-600">Search donors, create plasma requests, view matches.</div>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <div className="text-sm font-medium text-slate-900">Admin</div>
            <div className="text-sm text-slate-600">Manage users, monitor requests and system activity.</div>
          </div>
        </div>
      </div>
    </div>
  );
}

