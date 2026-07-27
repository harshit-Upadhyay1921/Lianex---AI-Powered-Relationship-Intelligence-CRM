import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const INTERACTION_TYPE_CHOICES = [
  { value: "", label: "All Types" },
  { value: "CALL", label: "Call" },
  { value: "MEETING", label: "Meeting" },
  { value: "EMAIL", label: "Email" },
  { value: "LINKEDIN", label: "LinkedIn Message" },
];

const ORDERING_CHOICES = [
  { value: "-interaction_date", label: "Newest First" },
  { value: "interaction_date", label: "Oldest First" },
];

const TYPE_META = {
  CALL: {
    label: "Call",
    color: "border-blue-500/20 bg-blue-950/40 text-blue-400",
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-1.36 1.83a8.234 8.234 0 01-4.827-4.827l1.83-1.36c.362-.272.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
      </svg>
    ),
  },
  MEETING: {
    label: "Meeting",
    color: "border-purple-500/20 bg-purple-950/40 text-purple-400",
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94-3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
      </svg>
    ),
  },
  EMAIL: {
    label: "Email",
    color: "border-emerald-500/20 bg-emerald-950/40 text-emerald-400",
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
      </svg>
    ),
  },
  LINKEDIN: {
    label: "LinkedIn",
    color: "border-cyan-500/20 bg-cyan-950/40 text-cyan-400",
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 9.75a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375m-13.5 3.01c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.184-4.183a1.14 1.14 0 01.778-.332 48.294 48.294 0 005.83-.498c1.585-.233 2.708-1.626 2.708-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
      </svg>
    ),
  },
};

function Interactions() {
  const navigate = useNavigate();

  // Data State
  const [interactions, setInteractions] = useState([]);
  const [companiesMap, setCompaniesMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Filter State
  const [search, setSearch] = useState("");
  const [interactionType, setInteractionType] = useState("");
  const [ordering, setOrdering] = useState("-interaction_date");

  // Pagination State
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);

  // Actions Menu
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [editingInteraction, setEditingInteraction] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Contacts list for Add Form
  const [contactsList, setContactsList] = useState([]);

  // Toast
  const [toastMessage, setToastMessage] = useState(null);
  const toastRef = useRef(null);

  // Add/Edit Interaction Form state
  const [form, setForm] = useState({
    contact_id: "",
    interaction_type: "EMAIL",
    interaction_date: new Date().toISOString().substring(0, 16),
    notes: "",
  });

  const triggerToast = (msg) => {
    setToastMessage(msg);
    if (toastRef.current) clearTimeout(toastRef.current);
    toastRef.current = setTimeout(() => setToastMessage(null), 4000);
  };

  // Close menus when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (!e.target.closest(".actions-menu-wrapper")) setActiveMenuId(null);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Fetch contacts for Add Interaction contact dropdown
  useEffect(() => {
    api.get("contacts/").then((res) => {
      const list = Array.isArray(res.data) ? res.data : res.data?.results || [];
      setContactsList(list);
    }).catch(() => {});
  }, []);

  // Fetch Interactions
  const fetchInteractions = async () => {
    try {
      setLoading(true);
      const params = { page, ordering };
      if (search.trim()) params.search = search.trim();
      if (interactionType) params.interaction_type = interactionType;

      const res = await api.get("interactions/", { params });

      let list = [];
      let count = 0;
      let nextUrl = null;
      let prevUrl = null;

      if (Array.isArray(res.data)) {
        list = res.data;
        count = list.length;
      } else if (res.data && Array.isArray(res.data.results)) {
        list = res.data.results;
        count = res.data.count || list.length;
        nextUrl = res.data.next;
        prevUrl = res.data.previous;
      }

      setInteractions(list);
      setTotalCount(count);
      setHasNext(!!nextUrl);
      setHasPrev(!!prevUrl);
    } catch (err) {
      console.error("Failed to fetch interactions:", err);
      setInteractions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInteractions();
  }, [search, interactionType, ordering, page]);

  // Open Edit Interaction
  const openEditInteraction = (interaction) => {
    setActiveMenuId(null);
    const contactId = interaction.contact?.id ?? interaction.contact;
    setEditingInteraction(interaction);
    setForm({
      contact_id: String(contactId || ""),
      interaction_type: interaction.interaction_type,
      interaction_date: interaction.interaction_date
        ? new Date(interaction.interaction_date).toISOString().substring(0, 16)
        : new Date().toISOString().substring(0, 16),
      notes: interaction.notes || "",
    });
    setShowAddForm(false); // close Add form if open
  };

  // Close edit/add form
  const closeForm = () => {
    setEditingInteraction(null);
    setShowAddForm(false);
    setForm({
      contact_id: "",
      interaction_type: "EMAIL",
      interaction_date: new Date().toISOString().substring(0, 16),
      notes: "",
    });
  };

  // Handle Add/Edit Submission
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!form.notes.trim()) {
      triggerToast("Please provide interaction notes.");
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        contact_id: Number(form.contact_id),
        interaction_type: form.interaction_type,
        notes: form.notes.trim(),
        interaction_date: new Date(form.interaction_date).toISOString(),
      };

      if (editingInteraction) {
        await api.put(`interactions/${editingInteraction.id}/`, payload);
        triggerToast("Interaction updated successfully.");
      } else {
        await api.post("interactions/", payload);
        triggerToast("Interaction created successfully.");
      }

      closeForm();
      fetchInteractions();
    } catch (err) {
      console.error("Failed to save interaction:", err);
      triggerToast("Failed to save interaction. Please verify your input.");
    } finally {
      setSubmitting(false);
    }
  };

  // Helpers
  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "-";
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  const formatCreatedAt = (dateStr) => {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "-";
    return (
      d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) +
      " at " +
      d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
    );
  };

  const truncateNotes = (notes, len = 80) => {
    if (!notes) return "-";
    return notes.length > len ? notes.substring(0, len) + "..." : notes;
  };

  const getContactName = (interaction) => {
    if (interaction.contact && typeof interaction.contact === "object") {
      return interaction.contact.name || "-";
    }
    return "-";
  };

  const getContactId = (interaction) => {
    if (interaction.contact && typeof interaction.contact === "object") {
      return interaction.contact.id;
    }
    return interaction.contact;
  };

  const typeMeta = (type) => TYPE_META[type] || {
    label: type,
    color: "border-slate-700 bg-slate-800 text-slate-400",
    icon: null,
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

      {/* Page Header & Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gradient-purple">
            Interactions
          </h1>
          <p className="mt-1 text-sm font-medium text-accent-grey">
            Track and manage every conversation across your professional network.
          </p>
        </div>
        <button
          type="button"
          onClick={() => { setShowAddForm(true); setEditingInteraction(null); }}
          className="flex items-center gap-2 rounded-full bg-brand-purple px-5 py-2.5 text-sm font-bold text-matte-black shadow-lg shadow-brand-purple/20 transition-all duration-200 hover:bg-brand-purple-hover active:scale-95 cursor-pointer"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Add Interaction
        </button>
      </div>

      {/* Inline Add Interaction Form */}
      {(showAddForm || editingInteraction) && (
        <div className="rounded-3xl border border-brand-purple/30 bg-charcoal/80 p-5 shadow-2xl backdrop-blur-md animate-fade-in">
          <h3 className="text-sm font-bold text-white mb-4">
            {editingInteraction ? "Edit Interaction" : "Log New Interaction"}
          </h3>
          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {/* Contact Select */}
              {!editingInteraction && (
                <div>
                  <label className="block text-xs font-semibold text-accent-grey uppercase tracking-wider mb-1.5">
                    Contact *
                  </label>
                  <select
                    required
                    value={form.contact_id}
                    onChange={(e) => setForm({ ...form, contact_id: e.target.value })}
                    className="w-full rounded-2xl border border-white/10 bg-dark-grey px-4 py-2.5 text-sm text-white outline-none focus:border-brand-purple/40 cursor-pointer"
                  >
                    <option value="">Select contact...</option>
                    {contactsList.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Type */}
              <div>
                <label className="block text-xs font-semibold text-accent-grey uppercase tracking-wider mb-1.5">
                  Type
                </label>
                <select
                  value={form.interaction_type}
                  onChange={(e) => setForm({ ...form, interaction_type: e.target.value })}
                  className="w-full rounded-2xl border border-white/10 bg-dark-grey px-4 py-2.5 text-sm text-white outline-none focus:border-brand-purple/40 cursor-pointer"
                >
                  {INTERACTION_TYPE_CHOICES.filter((t) => t.value).map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>

              {/* Date */}
              <div>
                <label className="block text-xs font-semibold text-accent-grey uppercase tracking-wider mb-1.5">
                  Date & Time
                </label>
                <input
                  type="datetime-local"
                  required
                  value={form.interaction_date}
                  onChange={(e) => setForm({ ...form, interaction_date: e.target.value })}
                  className="w-full rounded-2xl border border-white/10 bg-dark-grey px-4 py-2.5 text-sm text-white outline-none focus:border-brand-purple/40"
                />
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-semibold text-accent-grey uppercase tracking-wider mb-1.5">
                Notes *
              </label>
              <textarea
                rows={3}
                required
                placeholder="Describe the conversation, key takeaways, or action items..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="w-full rounded-2xl border border-white/10 bg-dark-grey px-4 py-2.5 text-sm text-white placeholder-accent-grey/50 outline-none focus:border-brand-purple/40 resize-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={closeForm}
                disabled={submitting}
                className="rounded-full border border-white/10 bg-white/5 px-5 py-2.5 text-xs font-semibold text-white transition-all hover:bg-white/10 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-full bg-brand-purple px-6 py-2.5 text-xs font-bold text-matte-black shadow-lg shadow-brand-purple/20 hover:bg-brand-purple-hover cursor-pointer"
              >
                {submitting ? "Saving..." : editingInteraction ? "Save Changes" : "Create Interaction"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filters Panel */}
      <section className="rounded-3xl border border-white/10 bg-charcoal/50 p-4 shadow-xl backdrop-blur-md md:p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Search */}
          <div className="relative">
            <svg className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-accent-grey" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
            <input
              type="text"
              placeholder="Search by contact name..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full rounded-2xl border border-white/10 bg-dark-grey/80 pl-11 pr-4 py-2.5 text-sm text-white placeholder-accent-grey/60 outline-none transition-all focus:border-brand-purple/40 focus:ring-1 focus:ring-brand-purple/20"
            />
          </div>

          {/* Type Filter */}
          <select
            value={interactionType}
            onChange={(e) => { setInteractionType(e.target.value); setPage(1); }}
            className="w-full rounded-2xl border border-white/10 bg-dark-grey/80 px-4 py-2.5 text-sm text-white outline-none focus:border-brand-purple/40 cursor-pointer"
          >
            {INTERACTION_TYPE_CHOICES.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-dark-grey">{opt.label}</option>
            ))}
          </select>

          {/* Ordering */}
          <select
            value={ordering}
            onChange={(e) => { setOrdering(e.target.value); setPage(1); }}
            className="w-full rounded-2xl border border-white/10 bg-dark-grey/80 px-4 py-2.5 text-sm text-white outline-none focus:border-brand-purple/40 cursor-pointer"
          >
            {ORDERING_CHOICES.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-dark-grey">Sort: {opt.label}</option>
            ))}
          </select>
        </div>
      </section>

      {/* Interactions Table */}
      <section className="overflow-hidden rounded-3xl border border-white/10 bg-charcoal/40 shadow-2xl backdrop-blur-md">
        {loading ? (
          <div className="p-6 space-y-4">
            <div className="h-6 w-48 rounded-lg bg-white/5 animate-pulse" />
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex h-14 w-full items-center justify-between rounded-2xl bg-white/5 px-6 animate-pulse" />
              ))}
            </div>
          </div>
        ) : interactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center md:p-16">
            <div className="relative mb-6 flex h-20 w-20 items-center justify-center rounded-3xl border border-white/10 bg-white/5 shadow-2xl backdrop-blur-md">
              <div className="pointer-events-none absolute inset-0 rounded-3xl bg-brand-purple/10 blur-xl" />
              <svg className="h-10 w-10 text-brand-purple" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-white">No interactions found.</h3>
            <p className="mt-1.5 max-w-sm text-sm text-accent-grey font-medium">
              Start building stronger relationships by recording your first interaction.
            </p>
            <button
              type="button"
              onClick={() => setShowAddForm(true)}
              className="mt-6 flex items-center gap-2 rounded-full bg-brand-purple px-6 py-2.5 text-sm font-bold text-matte-black shadow-lg shadow-brand-purple/20 transition-all hover:bg-brand-purple-hover cursor-pointer"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              Add Interaction
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-light-grey">
              <thead className="border-b border-white/10 bg-white/5 text-xs font-semibold text-accent-grey uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Contact</th>
                  <th className="px-6 py-4">Interaction Type</th>
                  <th className="px-6 py-4">Interaction Date</th>
                  <th className="px-6 py-4">Notes Preview</th>
                  <th className="px-6 py-4">Created At</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {interactions.map((item) => {
                  const meta = typeMeta(item.interaction_type);
                  return (
                    <tr key={item.id} className="transition-colors duration-150 hover:bg-white/[0.02]">
                      {/* Contact (clickable) */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => navigate(`/contacts/${getContactId(item)}`)}
                          className="font-semibold text-white transition-colors hover:text-brand-purple cursor-pointer"
                        >
                          {getContactName(item)}
                        </button>
                      </td>

                      {/* Interaction Type Badge */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${meta.color}`}>
                          {meta.icon}
                          {meta.label}
                        </span>
                      </td>

                      {/* Interaction Date */}
                      <td className="px-6 py-4 whitespace-nowrap font-medium text-accent-grey">
                        {formatDate(item.interaction_date)}
                      </td>

                      {/* Notes Preview */}
                      <td className="px-6 py-4 max-w-xs">
                        <span className="text-accent-grey/90 font-medium">{truncateNotes(item.notes)}</span>
                      </td>

                      {/* Created At */}
                      <td className="px-6 py-4 whitespace-nowrap font-medium text-accent-grey/70 text-xs">
                        {formatCreatedAt(item.created_at)}
                      </td>

                      {/* Actions (3-dot menu) */}
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="relative inline-block text-left actions-menu-wrapper">
                          <button
                            type="button"
                            onClick={() => setActiveMenuId(activeMenuId === item.id ? null : item.id)}
                            className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-accent-grey transition-all hover:border-white/20 hover:bg-white/10 hover:text-white cursor-pointer"
                            aria-label="Actions"
                          >
                            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
                            </svg>
                          </button>

                          {activeMenuId === item.id && (
                            <div className="absolute right-0 z-50 mt-2 w-44 origin-top-right rounded-2xl border border-white/10 bg-charcoal/95 p-1.5 shadow-2xl backdrop-blur-xl animate-fade-in">
                              <button
                                type="button"
                                onClick={() => { setActiveMenuId(null); navigate(`/contacts/${getContactId(item)}`); }}
                                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10 cursor-pointer"
                              >
                                <svg className="h-4 w-4 text-brand-purple" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                                View Contact
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditInteraction(item)}
                                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10 cursor-pointer"
                              >
                                <svg className="h-4 w-4 text-brand-purple" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                                </svg>
                                Edit Interaction
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        {!loading && interactions.length > 0 && (
          <div className="flex items-center justify-between border-t border-white/10 bg-white/[0.02] px-6 py-4">
            <p className="text-xs font-medium text-accent-grey">
              Total <span className="font-bold text-white">{totalCount}</span> interactions
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={!hasPrev || page === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              >
                Previous
              </button>
              <span className="text-xs font-semibold text-accent-grey">Page {page}</span>
              <button
                type="button"
                disabled={!hasNext}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default Interactions;
