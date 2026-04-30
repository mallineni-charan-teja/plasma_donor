import { useEffect, useState } from "react";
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

export function HospitalDashboard() {
  const [profile, setProfile] = useState(null);
  const [requests, setRequests] = useState([]);
  const [results, setResults] = useState([]);
  const [error, setError] = useState("");

  const [profileForm, setProfileForm] = useState({
    hospitalName: "",
    location: "",
    contactDetails: ""
  });

  const [search, setSearch] = useState({
    bloodGroup: "O+",
    location: "",
    availability: "available"
  });

  const [requestForm, setRequestForm] = useState({
    bloodGroupRequired: "O+",
    location: "",
    urgent: true
  });

  async function load() {
    setError("");
    try {
      const [p, r] = await Promise.allSettled([api.get("/hospital"), api.get("/request")]);
      setProfile(p.status === "fulfilled" ? p.value.data : null);
      setRequests(r.status === "fulfilled" ? r.value.data : []);
    } catch (e) {
      setError(e?.response?.data?.message || "Failed to load hospital dashboard");
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function createProfile(e) {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.post("/hospital/create", profileForm);
      setProfile(data);
    } catch (e) {
      setError(e?.response?.data?.message || "Failed to create profile");
    }
  }

  async function runSearch(e) {
    e.preventDefault();
    setError("");
    try {
      const qs = new URLSearchParams({
        bloodGroup: search.bloodGroup,
        location: search.location,
        availability: search.availability
      });
      const { data } = await api.get(`/search?${qs.toString()}`);
      setResults(data);
    } catch (e) {
      setError(e?.response?.data?.message || "Search failed");
    }
  }

  async function createRequest(e) {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.post("/request", requestForm);
      await load();
      setResults([]);
      setError(`Request created. Matched donors: ${data.matchedCount}`);
    } catch (e) {
      setError(e?.response?.data?.message || "Failed to create request");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Hospital Dashboard</h2>
        <p className="mt-1 text-sm text-slate-600">Search donors and create plasma requests.</p>
      </div>

      {error ? <div className="rounded-xl border bg-slate-50 p-4 text-sm text-slate-700">{error}</div> : null}

      {!profile ? (
        <form onSubmit={createProfile} className="rounded-2xl border bg-white p-5">
          <div className="mb-3 text-sm font-medium text-slate-900">Create hospital profile</div>
          <div className="grid gap-3 md:grid-cols-3">
            <label className="block">
              <div className="text-sm font-medium">Hospital name</div>
              <input className="mt-1 w-full rounded-lg border px-3 py-2" value={profileForm.hospitalName} onChange={(e) => setProfileForm((f) => ({ ...f, hospitalName: e.target.value }))} required />
            </label>
            <label className="block">
              <div className="text-sm font-medium">Location</div>
              <input className="mt-1 w-full rounded-lg border px-3 py-2" value={profileForm.location} onChange={(e) => setProfileForm((f) => ({ ...f, location: e.target.value }))} required />
            </label>
            <label className="block">
              <div className="text-sm font-medium">Contact details</div>
              <input className="mt-1 w-full rounded-lg border px-3 py-2" value={profileForm.contactDetails} onChange={(e) => setProfileForm((f) => ({ ...f, contactDetails: e.target.value }))} required />
            </label>
          </div>
          <button className="mt-4 rounded-lg bg-brand-600 px-4 py-2 text-white hover:bg-brand-700">Save profile</button>
        </form>
      ) : (
        <div className="rounded-2xl border bg-white p-5">
          <div className="text-sm font-medium text-slate-900">Hospital profile</div>
          <div className="mt-3 grid gap-3 text-sm md:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-3">
              <div className="text-xs text-slate-500">Name</div>
              <div className="font-medium">{profile.hospitalName}</div>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <div className="text-xs text-slate-500">Location</div>
              <div className="font-medium">{profile.location}</div>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <div className="text-xs text-slate-500">Contact</div>
              <div className="font-medium">{profile.contactDetails}</div>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <form onSubmit={runSearch} className="rounded-2xl border bg-white p-5">
          <div className="mb-3 text-sm font-medium text-slate-900">Search donors</div>
          <div className="grid gap-3 md:grid-cols-3">
            <label className="block">
              <div className="text-sm font-medium">Blood group</div>
              <select className="mt-1 w-full rounded-lg border px-3 py-2" value={search.bloodGroup} onChange={(e) => setSearch((s) => ({ ...s, bloodGroup: e.target.value }))}>
                {bloodGroups.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <div className="text-sm font-medium">Location</div>
              <input className="mt-1 w-full rounded-lg border px-3 py-2" value={search.location} onChange={(e) => setSearch((s) => ({ ...s, location: e.target.value }))} placeholder="e.g. Delhi" />
            </label>
            <label className="block">
              <div className="text-sm font-medium">Availability</div>
              <select className="mt-1 w-full rounded-lg border px-3 py-2" value={search.availability} onChange={(e) => setSearch((s) => ({ ...s, availability: e.target.value }))}>
                <option value="available">available</option>
                <option value="unavailable">unavailable</option>
              </select>
            </label>
          </div>
          <button className="mt-4 rounded-lg bg-brand-600 px-4 py-2 text-white hover:bg-brand-700">Search</button>

          {results.length ? (
            <div className="mt-4 space-y-2">
              {results.map((d) => (
                <div key={d._id} className="rounded-xl border bg-slate-50 p-3 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-medium">{d.user?.name || "Donor"}</div>
                    <Badge tone={d.availabilityStatus === "available" ? "green" : "red"}>{d.availabilityStatus}</Badge>
                  </div>
                  <div className="mt-1 text-slate-600">
                    {d.bloodGroup} · {d.location} · {d.contactNumber}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4 text-sm text-slate-600">No results yet. Run a search.</div>
          )}
        </form>

        <form onSubmit={createRequest} className="rounded-2xl border bg-white p-5">
          <div className="mb-3 text-sm font-medium text-slate-900">Create plasma request</div>
          <div className="grid gap-3">
            <label className="block">
              <div className="text-sm font-medium">Blood group required</div>
              <select className="mt-1 w-full rounded-lg border px-3 py-2" value={requestForm.bloodGroupRequired} onChange={(e) => setRequestForm((f) => ({ ...f, bloodGroupRequired: e.target.value }))}>
                {bloodGroups.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <div className="text-sm font-medium">Location</div>
              <input className="mt-1 w-full rounded-lg border px-3 py-2" value={requestForm.location} onChange={(e) => setRequestForm((f) => ({ ...f, location: e.target.value }))} required placeholder="Match uses case-insensitive contains" />
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={requestForm.urgent} onChange={(e) => setRequestForm((f) => ({ ...f, urgent: e.target.checked }))} />
              Mark as urgent (triggers real-time notifications)
            </label>
          </div>
          <button className="mt-4 w-full rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700">Send request</button>

          <div className="mt-5">
            <div className="text-sm font-medium text-slate-900">Your requests</div>
            {requests.length === 0 ? (
              <div className="mt-2 text-sm text-slate-600">No requests yet.</div>
            ) : (
              <div className="mt-2 space-y-2">
                {requests.map((r) => (
                  <div key={r._id} className="rounded-xl border bg-slate-50 p-3 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-medium">
                        {r.bloodGroupRequired} · {r.location}
                      </div>
                      <div className="flex items-center gap-2">
                        {r.urgent ? <Badge tone="amber">urgent</Badge> : null}
                        <Badge tone={r.requestStatus === "fulfilled" ? "green" : "slate"}>{r.requestStatus}</Badge>
                      </div>
                    </div>
                    <div className="mt-1 text-xs text-slate-500">Matched donors: {r.matchedDonors?.length ?? 0}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

