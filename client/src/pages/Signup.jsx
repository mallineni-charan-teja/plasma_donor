import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Signup() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("donor");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register({ name, email, password, role });
      nav("/app");
    } catch (err) {
      setError(err?.response?.data?.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <h2 className="text-2xl font-semibold">Create account</h2>
      <p className="mt-1 text-sm text-slate-600">Register as a donor, hospital, or admin.</p>

      <form onSubmit={onSubmit} className="mt-6 space-y-3 rounded-2xl border bg-white p-5">
        {error ? <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div> : null}
        <label className="block">
          <div className="text-sm font-medium">Full name</div>
          <input className="mt-1 w-full rounded-lg border px-3 py-2" value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label className="block">
          <div className="text-sm font-medium">Email</div>
          <input className="mt-1 w-full rounded-lg border px-3 py-2" value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
        </label>
        <label className="block">
          <div className="text-sm font-medium">Password</div>
          <input className="mt-1 w-full rounded-lg border px-3 py-2" value={password} onChange={(e) => setPassword(e.target.value)} type="password" required minLength={6} />
        </label>
        <label className="block">
          <div className="text-sm font-medium">Role</div>
          <select className="mt-1 w-full rounded-lg border px-3 py-2" value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="donor">Donor</option>
            <option value="hospital">Hospital</option>
            <option value="admin">Admin</option>
          </select>
          <div className="mt-1 text-xs text-slate-500">
            Admin accounts are allowed for local development; restrict this in production.
          </div>
        </label>
        <button disabled={loading} className="w-full rounded-lg bg-brand-600 px-4 py-2 text-white hover:bg-brand-700 disabled:opacity-60">
          {loading ? "Creating..." : "Create account"}
        </button>
        <div className="text-sm text-slate-600">
          Already have an account?{" "}
          <Link className="text-brand-700 hover:underline" to="/login">
            Login
          </Link>
        </div>
      </form>
    </div>
  );
}

