import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { useSocket } from "../context/SocketContext";

function Badge({ children }) {
  return <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">{children}</span>;
}

export function Notifications() {
  const { socket } = useSocket() || {};
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  async function load() {
    setError("");
    try {
      const { data } = await api.get("/notify");
      setItems(data);
    } catch (e) {
      setError(e?.response?.data?.message || "Failed to load notifications");
    }
  }

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!socket) return;
    const onNew = () => load();
    socket.on("notification:new", onNew);
    return () => socket.off("notification:new", onNew);
  }, [socket]);

  async function markRead(id) {
    await api.put(`/notify/${id}/read`);
    await load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Notifications</h2>
        <p className="mt-1 text-sm text-slate-600">Real-time updates for plasma requests and system alerts.</p>
      </div>

      {error ? <div className="rounded-xl border bg-red-50 p-4 text-sm text-red-700">{error}</div> : null}

      <div className="rounded-2xl border bg-white p-5">
        {items.length === 0 ? (
          <div className="text-sm text-slate-600">No notifications.</div>
        ) : (
          <div className="space-y-2">
            {items.map((n) => (
              <div key={n._id} className="rounded-xl border bg-slate-50 p-3 text-sm">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="font-medium text-slate-900">{n.title}</div>
                    <div className="mt-1 text-slate-600">{n.message}</div>
                    <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                      <Badge>{n.type}</Badge>
                      {n.read ? <Badge>read</Badge> : <Badge>unread</Badge>}
                    </div>
                  </div>
                  {!n.read ? (
                    <button onClick={() => markRead(n._id)} className="rounded-lg border bg-white px-3 py-1.5 text-xs hover:bg-slate-50">
                      Mark read
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

