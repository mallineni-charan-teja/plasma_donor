import { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

function Badge({ children, tone = "slate" }) {
  const map = {
    slate: "bg-slate-100 text-slate-700",
    green: "bg-green-100 text-green-700",
    red: "bg-red-100 text-red-700",
    amber: "bg-amber-100 text-amber-800"
  };
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${map[tone]}`}>{children}</span>;
}

export function DonorDashboard() {
  const [profile, setProfile] = useState(null);
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    bloodGroup: "O+",
    location: "",
    contactNumber: ""
  });

  const availabilityTone = useMemo(() => {
    if (!profile) return "slate";
    return profile.availabilityStatus === "available" ? "green" : "red";
  }, [profile]);

  async function load() {
    setError("");
    setLoading(true);
    try {
      const [p, r] = await Promise.allSettled([api.get("/donor"), api.get("/request")]);
      setProfile(p.status === "fulfilled" ? p.value.data : null);
      setRequests(r.status === "fulfilled" ? r.value.data : []);
    } catch (e) {
      setError(e?.response?.data?.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function createProfile(e) {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.post("/donor/create", form);
      setProfile(data);
    } catch (e) {
      setError(e?.response?.data?.message || "Failed to create profile");
    }
  }

  async function toggleAvailability() {
    if (!profile) return;
    const next = profile.availabilityStatus === "available" ? "unavailable" : "available";
    const { data } = await api.put("/donor/update", { availabilityStatus: next });
    setProfile(data);
  }

  async function respond(requestId, status) {
    await api.put(`/request/${requestId}/respond`, { status });
    await load();
  }

  if (loading) return <div className="text-sm text-slate-600">Loading donor dashboard…</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">Donor Dashboard</h2>
          <p className="mt-1 text-sm text-slate-600">Manage your donor profile, availability, and incoming requests.</p>
        </div>
        {profile ? (
          <button onClick={toggleAvailability} className="rounded-lg border bg-white px-3 py-2 text-sm hover:bg-slate-50">
            Toggle availability
          </button>
        ) : null}
      </div>

      {error ? <div className="rounded-xl border bg-red-50 p-4 text-sm text-red-700">{error}</div> : null}

      {!profile ? (
        <form onSubmit={createProfile} className="rounded-2xl border bg-white p-5">
          <div className="mb-3 text-sm font-medium text-slate-900">Create donor profile</div>
          <div className="grid gap-3 md:grid-cols-3">
            <label className="block">
              <div className="text-sm font-medium">Blood group</div>
              <select className="mt-1 w-full rounded-lg border px-3 py-2" value={form.bloodGroup} onChange={(e) => setForm((f) => ({ ...f, bloodGroup: e.target.value }))}>
                {bloodGroups.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <div className="text-sm font-medium">Location</div>
              <input className="mt-1 w-full rounded-lg border px-3 py-2" value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} required />
            </label>
            <label className="block">
              <div className="text-sm font-medium">Contact number</div>
              <input className="mt-1 w-full rounded-lg border px-3 py-2" value={form.contactNumber} onChange={(e) => setForm((f) => ({ ...f, contactNumber: e.target.value }))} required />
            </label>
          </div>
          <button className="mt-4 rounded-lg bg-brand-600 px-4 py-2 text-white hover:bg-brand-700">Save profile</button>
        </form>
      ) : (
        <div className="rounded-2xl border bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-medium text-slate-900">Your profile</div>
            <Badge tone={availabilityTone}>{profile.availabilityStatus}</Badge>
          </div>
          <div className="mt-3 grid gap-3 text-sm md:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-3">
              <div className="text-xs text-slate-500">Blood group</div>
              <div className="font-medium">{profile.bloodGroup}</div>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <div className="text-xs text-slate-500">Location</div>
              <div className="font-medium">{profile.location}</div>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <div className="text-xs text-slate-500">Contact</div>
              <div className="font-medium">{profile.contactNumber}</div>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-2xl border bg-white p-5">
        <div className="text-sm font-medium text-slate-900">Matched plasma requests</div>
        {requests.length === 0 ? (
          <div className="mt-3 text-sm text-slate-600">No requests yet.</div>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-xs text-slate-500">
                <tr>
                  <th className="py-2">Blood</th>
                  <th className="py-2">Location</th>
                  <th className="py-2">Urgent</th>
                  <th className="py-2">Status</th>
                  <th className="py-2"></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {requests.map((r) => (
                  <tr key={r._id} className="align-middle">
                    <td className="py-2 font-medium">{r.bloodGroupRequired}</td>
                    <td className="py-2">{r.location}</td>
                    <td className="py-2">{r.urgent ? <Badge tone="amber">urgent</Badge> : <Badge>normal</Badge>}</td>
                    <td className="py-2">
                      <Badge tone={r.requestStatus === "fulfilled" ? "green" : "slate"}>{r.requestStatus}</Badge>
                    </td>
                    <td className="py-2">
                      <div className="flex gap-2">
                        <button onClick={() => respond(r._id, "accepted")} className="rounded-lg bg-green-600 px-3 py-1.5 text-xs text-white hover:bg-green-700">
                          Accept
                        </button>
                        <button onClick={() => respond(r._id, "rejected")} className="rounded-lg border px-3 py-1.5 text-xs hover:bg-slate-50">
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

