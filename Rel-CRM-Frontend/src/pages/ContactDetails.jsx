import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../services/api";

const INTERACTION_TYPES = [
  { value: "CALL", label: "Call" },
  { value: "MEETING", label: "Meeting" },
  { value: "EMAIL", label: "Email" },
  { value: "LINKEDIN", label: "LinkedIn Message" },
];

function ContactDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  // State Management
  const [contact, setContact] = useState(null);
  const [interactions, setInteractions] = useState([]);
  const [companiesMap, setCompaniesMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadingInteractions, setLoadingInteractions] = useState(true);
  const [savingInteraction, setSavingInteraction] = useState(false);

  // UI Interactive States
  const [showAddInteractionForm, setShowAddInteractionForm] = useState(false);
  const [visibleInteractionsCount, setVisibleInteractionsCount] = useState(5);
  const [copied, setCopied] = useState(false);

  // Toast Notification State
  const [toastMessage, setToastMessage] = useState(null);
  const toastTimeoutRef = useRef(null);

  // New Interaction Form State
  const [interactionForm, setInteractionForm] = useState({
    interaction_type: "EMAIL",
    interaction_date: new Date().toISOString().substring(0, 16), // datetime-local format
    notes: "",
  });

  // Display toast alert
  const triggerToast = (msg) => {
    setToastMessage(msg);
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }
    toastTimeoutRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Fetch Companies List to map company ID to name
  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const res = await api.get("companies/");
        const list = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.results)
          ? res.data.results
          : [];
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

  // Fetch Contact Details
  const fetchContactDetails = async () => {
    try {
      setLoading(true);
      const res = await api.get(`contacts/${id}/`);
      setContact(res.data);
    } catch (err) {
      console.error("Failed to load contact details:", err);
      triggerToast("Error loading contact profile.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch Interactions specifically for this contact
  const fetchInteractions = async () => {
    try {
      setLoadingInteractions(true);
      const res = await api.get("interactions/", {
        params: { contact: id },
      });
      const list = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.results)
        ? res.data.results
        : [];
      setInteractions(list);
    } catch (err) {
      console.error("Failed to fetch interactions:", err);
    } finally {
      setLoadingInteractions(false);
    }
  };

  // Initial Data Fetch
  useEffect(() => {
    fetchContactDetails();
    fetchInteractions();
  }, [id]);

  // AI Summary Polling: If summary is currently GENERATING, poll every 3 seconds to check when it completes
  useEffect(() => {
    let intervalId;
    if (contact && contact.summary_status === "GENERATING") {
      intervalId = setInterval(async () => {
        try {
          const res = await api.get(`contacts/${id}/`);
          if (res.data.summary_status !== "GENERATING") {
            setContact(res.data);
            clearInterval(intervalId);
          }
        } catch (err) {
          console.error("Failed to poll contact summary state:", err);
        }
      }, 3000);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [contact?.summary_status, id]);

  // Copy Follow-up Suggestion to Clipboard
  const handleCopySuggestion = () => {
    if (!contact?.follow_up_suggestion) return;
    navigator.clipboard.writeText(contact.follow_up_suggestion);
    setCopied(true);
    triggerToast("Suggestion copied to clipboard.");
    setTimeout(() => setCopied(false), 2000);
  };

  // Add Interaction Submission Handler
  const handleAddInteractionSubmit = async (e) => {
    e.preventDefault();
    if (!interactionForm.notes.trim()) {
      triggerToast("Please provide interaction notes.");
      return;
    }
    try {
      setSavingInteraction(true);
      const payload = {
        contact_id: Number(id),
        interaction_type: interactionForm.interaction_type,
        notes: interactionForm.notes.trim(),
        interaction_date: new Date(interactionForm.interaction_date).toISOString(),
      };

      await api.post("interactions/", payload);

      triggerToast("Interaction saved successfully.");
      setShowAddInteractionForm(false);
      setInteractionForm({
        interaction_type: "EMAIL",
        interaction_date: new Date().toISOString().substring(0, 16),
        notes: "",
      });

      // Refresh data
      fetchContactDetails();
      fetchInteractions();
    } catch (err) {
      console.error("Failed to save interaction:", err);
      triggerToast("Failed to save interaction. Please check input values.");
    } finally {
      setSavingInteraction(false);
    }
  };

  // Helpers for formatting Badges & Date strings
  const formatDateString = (dateStr) => {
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
          Score: {num}/100
        </span>
      );
    }
    if (num >= 50) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-950/40 px-3 py-1 text-xs font-bold text-amber-400">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
          Score: {num}/100
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/20 bg-red-950/40 px-3 py-1 text-xs font-bold text-red-400">
        <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
        Score: {num}/100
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

  const getInteractionIcon = (type) => {
    switch (type) {
      case "CALL":
        return (
          <svg className="h-4.5 w-4.5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-1.36 1.83a8.234 8.234 0 01-4.827-4.827l1.83-1.36c.362-.272.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
          </svg>
        );
      case "MEETING":
        return (
          <svg className="h-4.5 w-4.5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94-3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
          </svg>
        );
      case "EMAIL":
        return (
          <svg className="h-4.5 w-4.5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
          </svg>
        );
      case "LINKEDIN":
        return (
          <svg className="h-4.5 w-4.5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 9.75a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375m-13.5 3.01c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.184-4.183a1.14 1.14 0 01.778-.332 48.294 48.294 0 005.83-.498c1.585-.233 2.708-1.626 2.708-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
          </svg>
        );
      default:
        return (
          <svg className="h-4.5 w-4.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        );
    }
  };

  // Compile Unified Relationship History
  const getUnifiedHistory = () => {
    const list = [];
    if (contact?.audit_logs && Array.isArray(contact.audit_logs)) {
      contact.audit_logs.forEach((log) => {
        let title = "Event";
        if (log.action === "CREATE") title = "Contact Created";
        else if (log.action === "UPDATE") {
          if (log.description.includes("Reactivated")) title = "Contact Reactivated";
          else if (log.description.includes("summary")) title = "AI Summary Generated";
          else title = "Contact Updated";
        }
        list.push({
          id: `audit-${log.id}`,
          title,
          description: log.description,
          timestamp: new Date(log.created_at),
          type: "audit",
        });
      });
    }

    if (Array.isArray(interactions)) {
      interactions.forEach((item) => {
        let title = "Interaction Record";
        if (item.interaction_type === "CALL") title = "Call Added";
        else if (item.interaction_type === "MEETING") title = "Meeting Added";
        else if (item.interaction_type === "EMAIL") title = "Email Added";
        else if (item.interaction_type === "LINKEDIN") title = "LinkedIn Message Added";

        list.push({
          id: `inter-${item.id}`,
          title,
          description: item.notes ? item.notes.substring(0, 80) + (item.notes.length > 80 ? "..." : "") : "",
          timestamp: new Date(item.interaction_date || item.created_at),
          type: "interaction",
        });
      });
    }

    list.sort((a, b) => b.timestamp - a.timestamp);
    return list;
  };

  const timelineItems = getUnifiedHistory();

  // Loading Skeleton State UI
  if (loading) {
    return (
      <div className="mx-auto max-w-6xl my-6 rounded-3xl border border-white/10 bg-charcoal/80 p-8 shadow-2xl backdrop-blur-xl animate-pulse">
        <div className="flex justify-between items-center pb-6 border-b border-white/5">
          <div className="space-y-3">
            <div className="h-7 w-48 rounded bg-white/5" />
            <div className="h-4 w-96 rounded bg-white/5" />
          </div>
          <div className="h-10 w-10 rounded-full bg-white/5" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          <div className="space-y-6">
            <div className="h-48 rounded-2xl bg-white/5" />
            <div className="h-48 rounded-2xl bg-white/5" />
          </div>
          <div className="h-96 rounded-2xl bg-white/5" />
        </div>
      </div>
    );
  }

  // Fallback if contact does not exist
  if (!contact) {
    return (
      <div className="mx-auto max-w-xl my-12 rounded-3xl border border-white/10 bg-charcoal/80 p-8 text-center shadow-2xl backdrop-blur-xl">
        <h2 className="text-xl font-bold text-white">Contact not found</h2>
        <p className="text-sm text-accent-grey mt-2">The contact profile you are trying to view does not exist or has been removed.</p>
        <Link to="/contacts" className="mt-6 inline-flex rounded-full bg-brand-purple px-5 py-2.5 text-xs font-bold text-matte-black transition-all hover:bg-brand-purple-hover">
          Back to Contacts
        </Link>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-2xl border border-brand-purple/30 bg-charcoal/95 px-5 py-3.5 shadow-2xl backdrop-blur-xl transition-all duration-300 animate-slide-up">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-purple/20 text-brand-purple">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-sm font-semibold text-white">{toastMessage}</p>
        </div>
      )}

      {/* Large Viewport Center Modal Card */}
      <div className="mx-auto max-w-6xl my-6 rounded-3xl border border-white/10 bg-charcoal/70 p-6 md:p-8 shadow-2xl backdrop-blur-xl relative z-10">
        
        {/* Header Navigation Area */}
        <div className="flex items-center justify-between pb-6 border-b border-white/5">
          <div className="flex items-center gap-2 text-xs font-semibold text-accent-grey">
            <Link to="/contacts" className="hover:text-white transition-colors">Contacts</Link>
            <span>/</span>
            <span className="text-white">Contact Details</span>
          </div>

          <button
            type="button"
            onClick={() => navigate("/contacts")}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-accent-grey transition-all hover:border-white/20 hover:bg-white/10 hover:text-white cursor-pointer"
            aria-label="Close details"
          >
            <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* 2. Basic Information Section */}
        <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-start md:justify-between pb-8 border-b border-white/5">
          <div className="space-y-4">
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight text-white leading-tight">
                {contact.name}
              </h1>
              <p className="text-sm font-semibold text-brand-purple mt-1 flex items-center gap-1.5">
                <span>{contact.job_title || "Professional"}</span>
                {contact.company && (
                  <>
                    <span className="text-accent-grey/60">@</span>
                    <span className="text-white">{companiesMap[contact.company] || contact.company_name || contact.company}</span>
                  </>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-accent-grey">
              {contact.email && (
                <span className="flex items-center gap-1.5">
                  <svg className="h-4 w-4 text-accent-grey/70" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                  </svg>
                  {contact.email}
                </span>
              )}
              {contact.phone && (
                <span className="flex items-center gap-1.5">
                  <svg className="h-4 w-4 text-accent-grey/70" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-1.36 1.83a8.234 8.234 0 01-4.827-4.827l1.83-1.36c.362-.272.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                  </svg>
                  {contact.phone}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <svg className="h-4 w-4 text-accent-grey/70" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                </svg>
                Last Contacted: {formatDateString(contact.last_interaction_date)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Score Highlight */}
            {getScoreBadge(contact.relationship_score)}

            {/* Category */}
            {getCategoryBadge(contact.category)}

            {/* Status */}
            {getStatusBadge(contact.status)}

            {/* Needs Follow Up Alert */}
            {(contact.needs_follow_up || contact.relationship_score < 50) && (
              <span className="inline-flex items-center gap-1 rounded-full border border-red-500/20 bg-red-950/40 px-2.5 py-1 text-xs font-bold text-red-400">
                Needs Follow Up
              </span>
            )}
          </div>
        </div>

        {/* 3. Intelligence Section (Two-Column Layout) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
          
          {/* LEFT COLUMN: AI Summary & Follow-up suggestions */}
          <div className="space-y-6">
            
            {/* AI Summary Card */}
            <div className="rounded-3xl border border-white/5 bg-charcoal/40 p-6 shadow-xl backdrop-blur-md">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <svg className="h-4.5 w-4.5 text-brand-purple" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 21l8.982-8.997M18 13.65a4.893 4.893 0 00-6.974-6.958L3 16.5V21h4.5l11.85-11.85a4.893 4.893 0 000-6.974z" />
                  </svg>
                  AI Summary
                </h3>

                {contact.summary_status === "STALE" && (
                  <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-400 border border-amber-500/20">
                    Outdated Summary
                  </span>
                )}
                {contact.summary_status === "GENERATING" && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-purple/10 px-2 py-0.5 text-[10px] font-bold text-brand-purple border border-brand-purple/20">
                    <span className="h-1 w-1 rounded-full bg-brand-purple animate-ping" />
                    Generating...
                  </span>
                )}
              </div>

              {contact.summary_status === "GENERATING" ? (
                <div className="py-6 flex flex-col items-center justify-center space-y-3">
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-brand-purple border-t-transparent" />
                  <p className="text-xs text-accent-grey font-medium">Assembling relationship intelligence...</p>
                </div>
              ) : contact.summary_status === "NOT_GENERATED" || !contact.ai_summary ? (
                <p className="py-6 text-sm text-accent-grey/80 italic text-center">No AI summary has been generated yet.</p>
              ) : (
                <p className="text-sm text-light-grey/95 leading-relaxed font-medium">
                  {contact.ai_summary}
                </p>
              )}
            </div>

            {/* Follow-up Suggestion Card */}
            <div className="rounded-3xl border border-white/5 bg-charcoal/40 p-6 shadow-xl backdrop-blur-md">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <svg className="h-4.5 w-4.5 text-brand-purple" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 01-2.25 2.25M16.5 7.5V18a2.25 2.25 0 002.25 2.25M16.5 7.5V4.875c0-.621-.504-1.125-1.125-1.125H4.125C3.504 3.75 3 4.254 3 4.875V18a2.25 2.25 0 002.25 2.25h13.5M6 7.5h3v3H6v-3z" />
                  </svg>
                  Follow-up Suggestion
                </h3>

                {contact.follow_up_suggestion && (
                  <button
                    type="button"
                    onClick={handleCopySuggestion}
                    className="flex items-center gap-1 text-[11px] font-bold text-brand-purple hover:text-brand-purple-hover cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                        </svg>
                        Copied!
                      </>
                    ) : (
                      <>
                        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 7.5V6.108c0-1.135.845-2.098 1.976-2.192.373-.03.748-.057 1.123-.08M15.75 18H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08M15.75 18.75v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5A3.375 3.375 0 006.375 7.5H5.25m11.9-3.664A2.251 2.251 0 0015 2.25h-1.5a2.251 2.251 0 00-2.15 1.586m5.8 0c.065.21.1.433.1.664v.75h-6V4.5c0-.231.035-.454.1-.664M6.75 7.5H4.875c-.621 0-1.125.504-1.125 1.125v12c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V16.5" />
                        </svg>
                        Copy Suggestion
                      </>
                    )}
                  </button>
                )}
              </div>

              {!contact.follow_up_suggestion ? (
                <p className="py-6 text-sm text-accent-grey/80 italic text-center">No follow-up suggestions available.</p>
              ) : (
                <p className="text-sm text-light-grey/95 leading-relaxed font-medium">
                  {contact.follow_up_suggestion}
                </p>
              )}
            </div>

          </div>

          {/* RIGHT COLUMN: Unified Relationship History Timeline */}
          <div className="rounded-3xl border border-white/5 bg-charcoal/40 p-6 shadow-xl backdrop-blur-md flex flex-col max-h-[500px]">
            <h3 className="text-base font-bold text-white flex items-center gap-2 mb-5 shrink-0">
              <svg className="h-4.5 w-4.5 text-brand-purple" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Relationship History
            </h3>

            <div className="flex-1 overflow-y-auto pr-1">
              {timelineItems.length === 0 ? (
                <p className="py-12 text-sm text-accent-grey/80 italic text-center">No relationship history available.</p>
              ) : (
                <div className="relative border-l border-white/10 pl-6 ml-3 space-y-6">
                  {timelineItems.map((item) => (
                    <div key={item.id} className="relative">
                      {/* Timeline Node Icon Indicator */}
                      <span className={`absolute -left-[31px] top-1.5 flex h-4.5 w-4.5 items-center justify-center rounded-full border-2 bg-charcoal ${
                        item.type === "interaction" 
                          ? "border-brand-purple text-brand-purple" 
                          : "border-slate-500 text-slate-400"
                      }`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${
                          item.type === "interaction" ? "bg-brand-purple" : "bg-slate-500"
                        }`} />
                      </span>

                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-white leading-tight">
                          {item.title}
                        </p>
                        {item.description && (
                          <p className="text-xs text-accent-grey/85 font-medium leading-relaxed">
                            {item.description}
                          </p>
                        )}
                        <p className="text-[10px] text-accent-grey/50 font-semibold uppercase tracking-wider">
                          {item.timestamp.toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}{" "}
                          at{" "}
                          {item.timestamp.toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>

        {/* 4. Interactions Section (Full-Width Bottom) */}
        <div className="mt-10 pt-8 border-t border-white/5 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">Interactions</h2>
              <p className="text-xs text-accent-grey mt-0.5">Logs of meetings, calls, and email activities</p>
            </div>

            <button
              type="button"
              onClick={() => setShowAddInteractionForm(!showAddInteractionForm)}
              className="flex items-center gap-1.5 rounded-full bg-brand-purple px-4 py-2 text-xs font-bold text-matte-black shadow-lg shadow-brand-purple/20 transition-all duration-200 hover:bg-brand-purple-hover active:scale-95 cursor-pointer"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              Add Interaction
            </button>
          </div>

          {/* Inline Add Interaction Form Card */}
          {showAddInteractionForm && (
            <div className="rounded-3xl border border-brand-purple/30 bg-charcoal/80 p-5 shadow-2xl backdrop-blur-md animate-fade-in">
              <h3 className="text-sm font-bold text-white mb-4">Log New Interaction</h3>
              <form onSubmit={handleAddInteractionSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-accent-grey uppercase tracking-wider mb-1.5">
                      Interaction Type
                    </label>
                    <select
                      value={interactionForm.interaction_type}
                      onChange={(e) => setInteractionForm({ ...interactionForm, interaction_type: e.target.value })}
                      className="w-full rounded-2xl border border-white/10 bg-dark-grey px-4 py-2.5 text-sm text-white outline-none focus:border-brand-purple/40 cursor-pointer"
                    >
                      {INTERACTION_TYPES.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-accent-grey uppercase tracking-wider mb-1.5">
                      Interaction Date & Time
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={interactionForm.interaction_date}
                      onChange={(e) => setInteractionForm({ ...interactionForm, interaction_date: e.target.value })}
                      className="w-full rounded-2xl border border-white/10 bg-dark-grey px-4 py-2.5 text-sm text-white outline-none focus:border-brand-purple/40"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-accent-grey uppercase tracking-wider mb-1.5">
                    Notes
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Enter detailed notes from the email, call, or meeting..."
                    value={interactionForm.notes}
                    onChange={(e) => setInteractionForm({ ...interactionForm, notes: e.target.value })}
                    className="w-full rounded-2xl border border-white/10 bg-dark-grey px-4 py-2.5 text-sm text-white placeholder-accent-grey/50 outline-none focus:border-brand-purple/40 resize-none"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    disabled={savingInteraction}
                    onClick={() => setShowAddInteractionForm(false)}
                    className="rounded-full border border-white/10 bg-white/5 px-5 py-2.5 text-xs font-semibold text-white transition-all hover:bg-white/10 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingInteraction}
                    className="rounded-full bg-brand-purple px-6 py-2.5 text-xs font-bold text-matte-black shadow-lg shadow-brand-purple/20 transition-all hover:bg-brand-purple-hover cursor-pointer"
                  >
                    {savingInteraction ? "Saving..." : "Save Interaction"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Interactions List */}
          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
            {loadingInteractions ? (
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <div key={i} className="h-20 w-full rounded-2xl bg-white/5 animate-pulse" />
                ))}
              </div>
            ) : interactions.length === 0 ? (
              <div className="text-center py-10 rounded-3xl border border-dashed border-white/10 p-6">
                <p className="text-sm text-accent-grey font-semibold">No interactions found for this contact.</p>
                <p className="text-xs text-accent-grey/70 mt-1">Log calls, emails, or meetings to start tracking relationship health.</p>
                <button
                  type="button"
                  onClick={() => setShowAddInteractionForm(true)}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-brand-purple px-4 py-2 text-xs font-bold text-matte-black shadow-md cursor-pointer"
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                  Add Interaction
                </button>
              </div>
            ) : (
              <>
                {interactions.slice(0, visibleInteractionsCount).map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col md:flex-row md:items-start justify-between gap-4 rounded-3xl border border-white/5 bg-white/5 p-5 transition-all duration-200 hover:border-white/10"
                  >
                    <div className="flex gap-4 items-start">
                      {/* Circle Type Icon Indicator */}
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5">
                        {getInteractionIcon(item.interaction_type)}
                      </div>
                      
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-white uppercase tracking-wide">
                            {item.interaction_type}
                          </span>
                          <span className="text-xs text-accent-grey font-medium">
                            on {formatDateString(item.interaction_date)}
                          </span>
                        </div>
                        <p className="text-sm text-light-grey/90 leading-relaxed font-medium">
                          {item.notes}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[10px] text-accent-grey/50 font-semibold uppercase tracking-wider block">
                        Logged on
                      </span>
                      <span className="text-[10px] text-accent-grey/70 font-bold block mt-0.5">
                        {new Date(item.created_at).toLocaleDateString()}{" "}
                        {new Date(item.created_at).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                ))}

                {/* Load More Pagination */}
                {interactions.length > visibleInteractionsCount && (
                  <div className="flex justify-center pt-2">
                    <button
                      type="button"
                      onClick={() => setVisibleInteractionsCount((prev) => prev + 5)}
                      className="rounded-full border border-white/10 bg-white/5 px-6 py-2.5 text-xs font-bold text-white transition-all hover:border-white/15 hover:bg-white/10 cursor-pointer"
                    >
                      Load More
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}

export default ContactDetails;