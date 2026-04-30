import { useEffect, useState } from "react";
import { api } from "../lib/api";

function Badge({ children }) {
  return <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">{children}</span>;
}

export function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");

  async function load() {
    setError("");
    try {
      const [u, r] = await Promise.all([api.get("/admin/users"), api.get("/admin/requests")]);
      setUsers(u.data);
      setRequests(r.data);
    } catch (e) {
      setError(e?.response?.data?.message || "Failed to load admin dashboard");
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function removeUser(id) {
    await api.delete(`/admin/users/${id}`);
    await load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Admin Dashboard</h2>
        <p className="mt-1 text-sm text-slate-600">Manage users and monitor plasma requests.</p>
      </div>

      {error ? <div className="rounded-xl border bg-red-50 p-4 text-sm text-red-700">{error}</div> : null}

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border bg-white p-5">
          <div className="text-sm font-medium text-slate-900">Users</div>
          {users.length === 0 ? (
            <div className="mt-3 text-sm text-slate-600">No users found.</div>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="text-xs text-slate-500">
                  <tr>
                    <th className="py-2">Name</th>
                    <th className="py-2">Email</th>
                    <th className="py-2">Role</th>
                    <th className="py-2"></th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {users.map((u) => (
                    <tr key={u._id} className="align-middle">
                      <td className="py-2 font-medium">{u.name}</td>
                      <td className="py-2">{u.email}</td>
                      <td className="py-2">
                        <Badge>{u.role}</Badge>
                      </td>
                      <td className="py-2">
                        <button onClick={() => removeUser(u._id)} className="rounded-lg border px-3 py-1.5 text-xs hover:bg-slate-50">
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-2xl border bg-white p-5">
          <div className="text-sm font-medium text-slate-900">Requests</div>
          {requests.length === 0 ? (
            <div className="mt-3 text-sm text-slate-600">No requests found.</div>
          ) : (
            <div className="mt-3 space-y-2">
              {requests.slice(0, 15).map((r) => (
                <div key={r._id} className="rounded-xl border bg-slate-50 p-3 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-medium">
                      {r.bloodGroupRequired} · {r.location}
                    </div>
                    <div className="flex items-center gap-2">
                      {r.urgent ? <Badge>urgent</Badge> : null}
                      <Badge>{r.requestStatus}</Badge>
                    </div>
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    Hospital: {r.hospitalId?.hospitalName || "—"} · Matched donors: {r.matchedDonors?.length ?? 0}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

