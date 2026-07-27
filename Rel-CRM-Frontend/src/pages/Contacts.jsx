import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

const STATUS_CHOICES = [
  { value: "", label: "All Statuses" },
  { value: "ACTIVE", label: "Active" },
  { value: "DORMANT", label: "Dormant" },
  { value: "ARCHIVED", label: "Archived" },
];

const CATEGORY_CHOICES = [
  { value: "", label: "All Categories" },
  { value: "MENTOR", label: "Mentor" },
  { value: "FOUNDER", label: "Founder" },
  { value: "INVESTOR", label: "Investor" },
  { value: "RECRUITER", label: "Recruiter" },
  { value: "COLLEAGUE", label: "Colleague" },
  { value: "OTHER", label: "Other" },
];

const ORDERING_CHOICES = [
  { value: "name", label: "Name (A-Z)" },
  { value: "-name", label: "Name (Z-A)" },
  { value: "-created_at", label: "Newest First" },
  { value: "created_at", label: "Oldest First" },
];

function Contacts() {
  const navigate = useNavigate();

  // State Management
  const [contacts, setContacts] = useState([]);
  const [companiesMap, setCompaniesMap] = useState({});
  const [companiesList, setCompaniesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Filters State
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [ordering, setOrdering] = useState("name");

  // Pagination State
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);

  // UI Modals & Menus State
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [contactToDelete, setContactToDelete] = useState(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importFile, setImportFile] = useState(null);

  // Toast Notification State
  const [toastMessage, setToastMessage] = useState(null);
  const toastTimeoutRef = useRef(null);

  // Add Contact Form State
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    job_title: "",
    company: "",
    category: "OTHER",
    status: "ACTIVE",
    notes: "",
  });

  // Show Toast Helper (4 seconds auto dismiss)
  const triggerToast = (msg) => {
    setToastMessage(msg);
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }
    toastTimeoutRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Close actions menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest(".actions-menu-wrapper")) {
        setActiveMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch Companies List to map company IDs to names
  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const res = await api.get("companies/");
        const list = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.results)
          ? res.data.results
          : [];
        setCompaniesList(list);
        const map = {};
        list.forEach((c) => {
          map[c.id] = c.name;
        });
        setCompaniesMap(map);
      } catch (err) {
        console.error("Could not load companies:", err);
      }
    };
    fetchCompanies();
  }, []);

  // Fetch Contacts with Filters & Pagination
  const fetchContacts = async () => {
    try {
      setLoading(true);
      const params = { page };
      if (search.trim()) params.search = search.trim();
      if (status) params.status = status;
      if (category) params.category = category;
      if (ordering) params.ordering = ordering;

      const res = await api.get("contacts/", { params });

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

      setContacts(list);
      setTotalCount(count);
      setHasNext(!!nextUrl);
      setHasPrev(!!prevUrl);
    } catch (err) {
      console.error("Error fetching contacts:", err);
      setContacts([]);
    } finally {
      setLoading(false);
    }
  };

  // Trigger API fetch on filter/page change
  useEffect(() => {
    fetchContacts();
  }, [search, status, category, ordering, page]);

  // Soft Delete Handler
  const confirmSoftDelete = (contact) => {
    setContactToDelete(contact);
    setShowDeleteModal(true);
    setActiveMenuId(null);
  };

  const handleExecuteSoftDelete = async () => {
    if (!contactToDelete) return;
    try {
      setDeleting(true);
      await api.delete(`contacts/${contactToDelete.id}/`);
      setShowDeleteModal(false);
      setContactToDelete(null);
      triggerToast("Contact moved to Trash. You can restore it within 30 days.");
      fetchContacts();
    } catch (err) {
      console.error("Failed to delete contact:", err);
      triggerToast("Error deleting contact. Please try again.");
    } finally {
      setDeleting(false);
    }
  };

  // Add Contact Handler
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const payload = { ...formData };
      if (!payload.company) delete payload.company;

      await api.post("contacts/", payload);
      setShowAddModal(false);
      setFormData({
        name: "",
        email: "",
        phone: "",
        job_title: "",
        company: "",
        category: "OTHER",
        status: "ACTIVE",
        notes: "",
      });
      triggerToast("Contact created successfully.");
      fetchContacts();
    } catch (err) {
      console.error("Failed to create contact:", err);
      triggerToast("Failed to create contact. Please verify the input.");
    } finally {
      setSubmitting(false);
    }
  };

  // Export CSV Handler
  const handleExportCSV = async () => {
    try {
      const response = await api.get("contacts/export/", {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "contacts_export.csv");
      document.body.appendChild(link);
      link.click();
      link.remove();
      triggerToast("Contacts exported successfully.");
    } catch (err) {
      console.error("Failed to export contacts:", err);
      triggerToast("Failed to export contacts.");
    }
  };

  // Import CSV Handler
  const handleImportSubmit = async (e) => {
    e.preventDefault();
    if (!importFile) return;

    try {
      setSubmitting(true);
      const data = new FormData();
      data.append("file", importFile);

      await api.post("contacts/import/", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setShowImportModal(false);
      setImportFile(null);
      triggerToast("CSV import started successfully.");
      fetchContacts();
    } catch (err) {
      console.error("Failed to import CSV:", err);
      triggerToast("Import failed. Ensure you uploaded a valid CSV file.");
    } finally {
      setSubmitting(false);
    }
  };

  // Helpers for Badges & Formatting
  const formatDate = (dateStr) => {
    if (!dateStr) return "No Interactions Yet";
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "No Interactions Yet";
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getScoreBadge = (score) => {
    const num = Number(score) || 0;
    if (num >= 80) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-950/40 px-3 py-1 text-xs font-bold text-emerald-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          {num}/100
        </span>
      );
    }
    if (num >= 50) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-950/40 px-3 py-1 text-xs font-bold text-amber-400">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
          {num}/100
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/20 bg-red-950/40 px-3 py-1 text-xs font-bold text-red-400">
        <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
        {num}/100
      </span>
    );
  };

  const getStatusBadge = (st) => {
    switch (st) {
      case "ACTIVE":
        return (
          <span className="inline-flex items-center rounded-full border border-emerald-500/20 bg-emerald-950/40 px-2.5 py-1 text-xs font-semibold text-emerald-400">
            Active
          </span>
        );
      case "DORMANT":
        return (
          <span className="inline-flex items-center rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs font-semibold text-slate-400">
            Dormant
          </span>
        );
      case "ARCHIVED":
        return (
          <span className="inline-flex items-center rounded-full border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs font-semibold text-zinc-500">
            Archived
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center rounded-full border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-400">
            {st || "Unknown"}
          </span>
        );
    }
  };

  const getCategoryBadge = (cat) => {
    const map = {
      MENTOR: "border-purple-500/20 bg-purple-950/40 text-purple-300",
      FOUNDER: "border-amber-500/20 bg-amber-950/40 text-amber-300",
      INVESTOR: "border-emerald-500/20 bg-emerald-950/40 text-emerald-300",
      RECRUITER: "border-blue-500/20 bg-blue-950/40 text-blue-300",
      COLLEAGUE: "border-indigo-500/20 bg-indigo-950/40 text-indigo-300",
      OTHER: "border-slate-700 bg-slate-800 text-slate-300",
    };
    const style = map[cat] || map.OTHER;
    return (
      <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${style}`}>
        {cat ? cat.toLowerCase() : "other"}
      </span>
    );
  };

  return (
    <div className="space-y-8 py-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-2xl border border-brand-purple/30 bg-charcoal/95 px-5 py-3.5 shadow-2xl backdrop-blur-xl transition-all duration-300 animate-slide-up">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-purple/20 text-brand-purple">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
            </svg>
          </div>
          <p className="text-sm font-semibold text-white">{toastMessage}</p>
        </div>
      )}

      {/* Header & Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gradient-purple">
            Contacts
          </h1>
          <p className="mt-1 text-sm font-medium text-accent-grey">
            Manage and monitor all your professional relationships.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 rounded-full bg-brand-purple px-5 py-2.5 text-sm font-bold text-matte-black shadow-lg shadow-brand-purple/20 transition-all duration-200 hover:bg-brand-purple-hover active:scale-95 cursor-pointer"
          >
            <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add Contact
          </button>

          <button
            type="button"
            onClick={() => setShowImportModal(true)}
            className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4.5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:border-white/20 hover:bg-white/10 cursor-pointer"
          >
            <svg className="h-4.5 w-4.5 text-accent-grey" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
            Import CSV
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4.5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:border-white/20 hover:bg-white/10 cursor-pointer"
          >
            <svg className="h-4.5 w-4.5 text-accent-grey" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            Export CSV
          </button>
        </div>
      </div>

      {/* Backend API Filters Panel */}
      <section className="rounded-3xl border border-white/10 bg-charcoal/50 p-4 shadow-xl backdrop-blur-md md:p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Search Input */}
          <div className="relative">
            <svg className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-accent-grey" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
            <input
              type="text"
              placeholder="Search by name, email, job title..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-2xl border border-white/10 bg-dark-grey/80 pl-11 pr-4 py-2.5 text-sm text-white placeholder-accent-grey/60 outline-none transition-all focus:border-brand-purple/40 focus:ring-1 focus:ring-brand-purple/20"
            />
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-2xl border border-white/10 bg-dark-grey/80 px-4 py-2.5 text-sm text-white outline-none transition-all focus:border-brand-purple/40 focus:ring-1 focus:ring-brand-purple/20 cursor-pointer"
            >
              {STATUS_CHOICES.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-dark-grey text-white">
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-2xl border border-white/10 bg-dark-grey/80 px-4 py-2.5 text-sm text-white outline-none transition-all focus:border-brand-purple/40 focus:ring-1 focus:ring-brand-purple/20 cursor-pointer"
            >
              {CATEGORY_CHOICES.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-dark-grey text-white">
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Ordering Filter */}
          <div>
            <select
              value={ordering}
              onChange={(e) => {
                setOrdering(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-2xl border border-white/10 bg-dark-grey/80 px-4 py-2.5 text-sm text-white outline-none transition-all focus:border-brand-purple/40 focus:ring-1 focus:ring-brand-purple/20 cursor-pointer"
            >
              {ORDERING_CHOICES.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-dark-grey text-white">
                  Sort: {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Main Content Area: Table / Skeleton / Empty State */}
      <section className="overflow-hidden rounded-3xl border border-white/10 bg-charcoal/40 shadow-2xl backdrop-blur-md">
        {loading ? (
          /* Skeleton Loader */
          <div className="p-6 space-y-4">
            <div className="h-6 w-48 rounded-lg bg-white/5 animate-pulse" />
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex h-14 w-full items-center justify-between rounded-2xl bg-white/5 px-6 animate-pulse" />
              ))}
            </div>
          </div>
        ) : contacts.length === 0 ? (
          /* Empty State View */
          <div className="flex flex-col items-center justify-center p-12 text-center md:p-16">
            <div className="relative mb-6 flex h-20 w-20 items-center justify-center rounded-3xl border border-white/10 bg-white/5 shadow-2xl backdrop-blur-md">
              <div className="pointer-events-none absolute inset-0 rounded-3xl bg-brand-purple/10 blur-xl" />
              <svg className="h-10 w-10 text-brand-purple" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-white">No contacts found.</h3>
            <p className="mt-1.5 max-w-sm text-sm text-accent-grey font-medium">
              Create your first contact to start building meaningful relationships.
            </p>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="mt-6 flex items-center gap-2 rounded-full bg-brand-purple px-6 py-2.5 text-sm font-bold text-matte-black shadow-lg shadow-brand-purple/20 transition-all hover:bg-brand-purple-hover cursor-pointer"
            >
              <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              Add Contact
            </button>
          </div>
        ) : (
          /* Contacts Table */
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-light-grey">
              <thead className="border-b border-white/10 bg-white/5 text-xs font-semibold text-accent-grey uppercase tracking-wider">
                <tr>
                  <th scope="col" className="px-6 py-4">Name</th>
                  <th scope="col" className="px-6 py-4">Company</th>
                  <th scope="col" className="px-6 py-4">Job Title</th>
                  <th scope="col" className="px-6 py-4">Category</th>
                  <th scope="col" className="px-6 py-4">Status</th>
                  <th scope="col" className="px-6 py-4">Relationship Score</th>
                  <th scope="col" className="px-6 py-4">Last Interaction Date</th>
                  <th scope="col" className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {contacts.map((c) => (
                  <tr
                    key={c.id}
                    className="transition-colors duration-150 hover:bg-white/[0.02]"
                  >
                    {/* Name (Clickable link to Contact Details) */}
                    <td className="px-6 py-4 whitespace-nowrap font-medium">
                      <Link
                        to={`/contacts/${c.id}`}
                        className="font-semibold text-white transition-colors duration-200 hover:text-brand-purple"
                      >
                        {c.name}
                      </Link>
                      {c.email && (
                        <p className="text-xs text-accent-grey/80 font-normal">{c.email}</p>
                      )}
                    </td>

                    {/* Company */}
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-accent-grey">
                      {c.company_name || companiesMap[c.company] || c.company || "-"}
                    </td>

                    {/* Job Title */}
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-accent-grey">
                      {c.job_title || "-"}
                    </td>

                    {/* Category */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getCategoryBadge(c.category)}
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(c.status)}
                    </td>

                    {/* Relationship Score */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getScoreBadge(c.relationship_score)}
                    </td>

                    {/* Last Interaction Date */}
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-accent-grey">
                      {formatDate(c.last_interaction_date)}
                    </td>

                    {/* Actions Column (3 Dots Menu) */}
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="relative inline-block text-left actions-menu-wrapper">
                        <button
                          type="button"
                          onClick={() =>
                            setActiveMenuId(activeMenuId === c.id ? null : c.id)
                          }
                          className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-accent-grey transition-all hover:border-white/20 hover:bg-white/10 hover:text-white cursor-pointer"
                          aria-label="Actions menu"
                        >
                          <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
                          </svg>
                        </button>

                        {/* Dropdown Menu */}
                        {activeMenuId === c.id && (
                          <div className="absolute right-0 z-50 mt-2 w-44 origin-top-right rounded-2xl border border-white/10 bg-charcoal/95 p-1.5 shadow-2xl backdrop-blur-xl animate-fade-in">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                navigate(`/contacts/${c.id}`);
                              }}
                              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10 cursor-pointer"
                            >
                              <svg className="h-4 w-4 text-brand-purple" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                              Contact Details
                            </button>

                            <button
                              type="button"
                              onClick={() => confirmSoftDelete(c)}
                              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-red-400 transition-colors hover:bg-red-500/10 cursor-pointer"
                            >
                              <svg className="h-4 w-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                              </svg>
                              Soft Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        {!loading && contacts.length > 0 && (
          <div className="flex items-center justify-between border-t border-white/10 bg-white/[0.02] px-6 py-4">
            <p className="text-xs font-medium text-accent-grey">
              Total <span className="font-bold text-white">{totalCount}</span> contacts found
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={!hasPrev || page === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-white/10 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              >
                Previous
              </button>
              <span className="text-xs font-semibold text-accent-grey">
                Page {page}
              </span>
              <button
                type="button"
                disabled={!hasNext}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-white/10 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Confirmation Modal: Soft Delete */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-matte-black/80 p-4 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-md rounded-3xl border border-white/10 bg-charcoal/95 p-6 shadow-2xl md:p-8">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-red-500/20 bg-red-950/40 text-red-400">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
              </svg>
            </div>

            <h3 className="text-xl font-bold text-white">Move Contact to Trash?</h3>
            <p className="mt-2 text-sm text-accent-grey font-medium leading-relaxed">
              This contact can be restored from the Trash page within 30 days.
            </p>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => {
                  setShowDeleteModal(false);
                  setContactToDelete(null);
                }}
                className="rounded-full border border-white/10 bg-white/5 px-5 py-2.5 text-xs font-semibold text-white transition-all hover:bg-white/10 disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleExecuteSoftDelete}
                className="rounded-full bg-red-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-red-600/20 transition-all hover:bg-red-500 disabled:opacity-50 active:scale-95 cursor-pointer"
              >
                {deleting ? "Moving..." : "Move to Trash"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add Contact Form */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-matte-black/80 p-4 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-charcoal/95 p-6 shadow-2xl md:p-8 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="text-xl font-bold text-white">Add New Contact</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-full p-1 text-accent-grey hover:bg-white/10 hover:text-white"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-accent-grey uppercase tracking-wider mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sarah Chen"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full rounded-2xl border border-white/10 bg-dark-grey px-4 py-2.5 text-sm text-white placeholder-accent-grey/50 outline-none focus:border-brand-purple/40"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-accent-grey uppercase tracking-wider mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    placeholder="sarah@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full rounded-2xl border border-white/10 bg-dark-grey px-4 py-2.5 text-sm text-white placeholder-accent-grey/50 outline-none focus:border-brand-purple/40"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-accent-grey uppercase tracking-wider mb-1.5">
                    Phone
                  </label>
                  <input
                    type="text"
                    placeholder="+1 555 0192"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full rounded-2xl border border-white/10 bg-dark-grey px-4 py-2.5 text-sm text-white placeholder-accent-grey/50 outline-none focus:border-brand-purple/40"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-accent-grey uppercase tracking-wider mb-1.5">
                    Job Title
                  </label>
                  <input
                    type="text"
                    placeholder="VP of Product"
                    value={formData.job_title}
                    onChange={(e) => setFormData({ ...formData, job_title: e.target.value })}
                    className="w-full rounded-2xl border border-white/10 bg-dark-grey px-4 py-2.5 text-sm text-white placeholder-accent-grey/50 outline-none focus:border-brand-purple/40"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-accent-grey uppercase tracking-wider mb-1.5">
                    Company
                  </label>
                  <select
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    className="w-full rounded-2xl border border-white/10 bg-dark-grey px-4 py-2.5 text-sm text-white outline-none focus:border-brand-purple/40 cursor-pointer"
                  >
                    <option value="">No Company</option>
                    {companiesList.map((comp) => (
                      <option key={comp.id} value={comp.id}>
                        {comp.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-accent-grey uppercase tracking-wider mb-1.5">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full rounded-2xl border border-white/10 bg-dark-grey px-4 py-2.5 text-sm text-white outline-none focus:border-brand-purple/40 cursor-pointer"
                  >
                    {CATEGORY_CHOICES.filter((c) => c.value).map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-accent-grey uppercase tracking-wider mb-1.5">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full rounded-2xl border border-white/10 bg-dark-grey px-4 py-2.5 text-sm text-white outline-none focus:border-brand-purple/40 cursor-pointer"
                  >
                    {STATUS_CHOICES.filter((s) => s.value).map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-accent-grey uppercase tracking-wider mb-1.5">
                  Notes
                </label>
                <textarea
                  rows={3}
                  placeholder="Key details, relationship context..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full rounded-2xl border border-white/10 bg-dark-grey px-4 py-2.5 text-sm text-white placeholder-accent-grey/50 outline-none focus:border-brand-purple/40 resize-none"
                />
              </div>

              <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setShowAddModal(false)}
                  className="rounded-full border border-white/10 bg-white/5 px-5 py-2.5 text-xs font-semibold text-white transition-all hover:bg-white/10 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-full bg-brand-purple px-6 py-2.5 text-xs font-bold text-matte-black shadow-lg shadow-brand-purple/20 transition-all hover:bg-brand-purple-hover cursor-pointer"
                >
                  {submitting ? "Saving..." : "Create Contact"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Import CSV */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-matte-black/80 p-4 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-md rounded-3xl border border-white/10 bg-charcoal/95 p-6 shadow-2xl md:p-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="text-xl font-bold text-white">Import Contacts CSV</h3>
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="rounded-full p-1 text-accent-grey hover:bg-white/10 hover:text-white"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleImportSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-accent-grey uppercase tracking-wider mb-2">
                  Select CSV File
                </label>
                <input
                  type="file"
                  accept=".csv"
                  required
                  onChange={(e) => setImportFile(e.target.files[0])}
                  className="w-full rounded-2xl border border-white/10 bg-dark-grey p-3 text-xs text-white file:mr-3 file:rounded-xl file:border-0 file:bg-brand-purple/20 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-brand-purple hover:file:bg-brand-purple/30 cursor-pointer"
                />
              </div>

              <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setShowImportModal(false)}
                  className="rounded-full border border-white/10 bg-white/5 px-5 py-2.5 text-xs font-semibold text-white transition-all hover:bg-white/10 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !importFile}
                  className="rounded-full bg-brand-purple px-6 py-2.5 text-xs font-bold text-matte-black shadow-lg shadow-brand-purple/20 transition-all hover:bg-brand-purple-hover disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? "Uploading..." : "Start Import"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Contacts;