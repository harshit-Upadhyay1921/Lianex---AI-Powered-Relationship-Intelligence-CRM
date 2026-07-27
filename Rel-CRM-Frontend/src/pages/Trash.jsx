import { useState, useEffect, useRef } from "react";
import api from "../services/api";

function Trash() {
  const [trashedContacts, setTrashedContacts] = useState([]);
  const [companiesMap, setCompaniesMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [restoringId, setRestoringId] = useState(null);

  // Toast
  const [toastMessage, setToastMessage] = useState(null);
  const toastRef = useRef(null);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    if (toastRef.current) clearTimeout(toastRef.current);
    toastRef.current = setTimeout(() => setToastMessage(null), 4000);
  };

  // Fetch Companies
  useEffect(() => {
    api.get("companies/").then((res) => {
      const list = Array.isArray(res.data) ? res.data : res.data?.results || [];
      const map = {};
      list.forEach((c) => { map[c.id] = c.name; });
      setCompaniesMap(map);
    }).catch(() => {});
  }, []);

  // Fetch Trashed Contacts
  const fetchTrashed = async () => {
    try {
      setLoading(true);
      const res = await api.get("contacts/trash/");
      const list = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.results)
        ? res.data.results
        : [];
      setTrashedContacts(list);
    } catch (err) {
      console.error("Failed to fetch trash:", err);
      setTrashedContacts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrashed();
  }, []);

  // Restore Contact
  const handleRestore = async (contact) => {
    try {
      setRestoringId(contact.id);
      await api.post(`contacts/${contact.id}/restore/`);
      setTrashedContacts((prev) => prev.filter((c) => c.id !== contact.id));
      triggerToast("Contact restored successfully.");
    } catch (err) {
      console.error("Failed to restore contact:", err);
      triggerToast("Failed to restore contact. Please try again.");
    } finally {
      setRestoringId(null);
    }
  };

  // Calculate days remaining (30-day window from deleted_at)
  const getDaysRemaining = (deletedAt) => {
    if (!deletedAt) return "—";
    const deleted = new Date(deletedAt);
    const expiresAt = new Date(deleted.getTime() + 30 * 24 * 60 * 60 * 1000);
    const now = new Date();
    const diff = Math.ceil((expiresAt - now) / (1000 * 60 * 60 * 24));
    if (diff <= 0) return "Expired";
    return diff;
  };

  const getDaysRemainingBadge = (deletedAt) => {
    const days = getDaysRemaining(deletedAt);
    if (days === "Expired" || days === "—") {
      return (
        <span className="inline-flex items-center rounded-full border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs font-semibold text-zinc-500">
          {days}
        </span>
      );
    }
    if (days <= 5) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/20 bg-red-950/40 px-2.5 py-1 text-xs font-semibold text-red-400">
          <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
          {days} {days === 1 ? "day" : "days"} left
        </span>
      );
    }
    if (days <= 10) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-950/40 px-2.5 py-1 text-xs font-semibold text-amber-400">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
          {days} days left
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-950/40 px-2.5 py-1 text-xs font-semibold text-emerald-400">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        {days} days left
      </span>
    );
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  return (
    <div className="space-y-8 py-6">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-2xl border border-brand-purple/30 bg-charcoal/95 px-5 py-3.5 shadow-2xl backdrop-blur-xl">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-purple/20 text-brand-purple">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-sm font-semibold text-white">{toastMessage}</p>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-extrabold tracking-tight text-gradient-purple">
            Trash
          </h1>
          {!loading && trashedContacts.length > 0 && (
            <span className="flex items-center justify-center rounded-full bg-red-500/15 border border-red-500/20 px-2.5 py-0.5 text-xs font-bold text-red-400">
              {trashedContacts.length}
            </span>
          )}
        </div>
        <p className="text-sm font-medium text-accent-grey">
          Soft-deleted contacts remain here for 30 days before permanent deletion.
        </p>
      </div>

      {/* Table Container */}
      <section className="overflow-hidden rounded-3xl border border-white/10 bg-charcoal/40 shadow-2xl backdrop-blur-md">
        {loading ? (
          <div className="p-6 space-y-4">
            <div className="h-6 w-48 rounded-lg bg-white/5 animate-pulse" />
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex h-14 w-full items-center rounded-2xl bg-white/5 px-6 animate-pulse" />
              ))}
            </div>
          </div>
        ) : trashedContacts.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center p-12 text-center md:p-16">
            <div className="relative mb-6 flex h-20 w-20 items-center justify-center rounded-3xl border border-white/10 bg-white/5 shadow-2xl backdrop-blur-md">
              <div className="pointer-events-none absolute inset-0 rounded-3xl bg-emerald-500/10 blur-xl" />
              <svg className="h-10 w-10 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-white">Trash is empty.</h3>
            <p className="mt-1.5 max-w-sm text-sm text-accent-grey font-medium">
              Soft-deleted contacts will appear here for 30 days.
            </p>
          </div>
        ) : (
          /* Trash Table */
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-light-grey">
              <thead className="border-b border-white/10 bg-white/5 text-xs font-semibold text-accent-grey uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Company</th>
                  <th className="px-6 py-4">Deleted At</th>
                  <th className="px-6 py-4">Days Remaining</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {trashedContacts.map((contact) => (
                  <tr key={contact.id} className="transition-colors duration-150 hover:bg-white/[0.02]">
                    {/* Name */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <p className="font-semibold text-white">{contact.name}</p>
                      {contact.email && (
                        <p className="text-xs text-accent-grey/80 font-normal mt-0.5">{contact.email}</p>
                      )}
                    </td>

                    {/* Company */}
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-accent-grey">
                      {contact.company_name || companiesMap[contact.company] || contact.company || "—"}
                    </td>

                    {/* Deleted At */}
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-accent-grey">
                      {formatDate(contact.deleted_at)}
                    </td>

                    {/* Days Remaining */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getDaysRemainingBadge(contact.deleted_at)}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <button
                        type="button"
                        disabled={restoringId === contact.id}
                        onClick={() => handleRestore(contact)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-brand-purple/30 bg-brand-purple/10 px-4 py-2 text-xs font-bold text-brand-purple transition-all hover:bg-brand-purple/20 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                      >
                        {restoringId === contact.id ? (
                          <>
                            <span className="h-3 w-3 animate-spin rounded-full border border-brand-purple border-t-transparent" />
                            Restoring...
                          </>
                        ) : (
                          <>
                            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
                            </svg>
                            Restore
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Table footer info */}
        {!loading && trashedContacts.length > 0 && (
          <div className="border-t border-white/10 bg-white/[0.02] px-6 py-4">
            <p className="text-xs font-medium text-accent-grey">
              <span className="font-bold text-white">{trashedContacts.length}</span> contact{trashedContacts.length !== 1 ? "s" : ""} in Trash · Contacts are permanently deleted after 30 days
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

export default Trash;
