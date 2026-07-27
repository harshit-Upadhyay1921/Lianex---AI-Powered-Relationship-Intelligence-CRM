import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

const MOCK_CONTACTS = [
  {
    id: 1,
    name: "Alex Rivera",
    email: "alex@riveraventures.com",
    status: "ACTIVE",
    category: "INVESTOR",
    relationship_score: 95,
    needs_follow_up: false,
    audit_logs: [
      { id: 1, action: "UPDATE", description: "Updated contact notes", created_at: new Date(Date.now() - 3600000 * 2).toISOString() },
      { id: 2, action: "CREATE", description: "Created contact 'Alex Rivera'", created_at: new Date(Date.now() - 86400000 * 3).toISOString() }
    ]
  },
  {
    id: 2,
    name: "Sarah Chen",
    email: "sarah@growthlab.io",
    status: "ACTIVE",
    category: "FOUNDER",
    relationship_score: 42,
    needs_follow_up: true,
    audit_logs: [
      { id: 3, action: "UPDATE", description: "Logged email interaction", created_at: new Date(Date.now() - 3600000 * 12).toISOString() }
    ]
  },
  {
    id: 3,
    name: "Marcus Vance",
    email: "m.vance@techrecruits.com",
    status: "DORMANT",
    category: "RECRUITER",
    relationship_score: 18,
    needs_follow_up: true,
    audit_logs: [
      { id: 4, action: "UPDATE", description: "Status changed to DORMANT due to inactivity", created_at: new Date(Date.now() - 86400000 * 10).toISOString() }
    ]
  },
  {
    id: 4,
    name: "Dr. Aris Thorne",
    email: "thorne@stanford.edu",
    status: "ACTIVE",
    category: "MENTOR",
    relationship_score: 88,
    needs_follow_up: false,
    audit_logs: [
      { id: 5, action: "UPDATE", description: "Logged meeting notes", created_at: new Date(Date.now() - 3600000 * 24).toISOString() }
    ]
  },
  {
    id: 5,
    name: "Elena Rostova",
    email: "elena@rostova.co",
    status: "DORMANT",
    category: "COLLEAGUE",
    relationship_score: 35,
    needs_follow_up: true,
    audit_logs: [
      { id: 6, action: "UPDATE", description: "Updated job title to Director of Product", created_at: new Date(Date.now() - 86400000 * 15).toISOString() }
    ]
  },
  {
    id: 6,
    name: "David Kim",
    email: "david@kimventures.com",
    status: "ARCHIVED",
    category: "OTHER",
    relationship_score: 5,
    needs_follow_up: true,
    audit_logs: [
      { id: 7, action: "UPDATE", description: "Contact archived", created_at: new Date(Date.now() - 86400000 * 30).toISOString() }
    ]
  }
];

const MOCK_INTERVIEWS = [
  {
    id: 1,
    title: "Teacher Interview",
    badge: "Academic Questions",
    badgeStyle: "bg-indigo-950/40 text-[#c8bbfd] border border-[#c8bbfd]/20",
    iconType: "amazon",
    date: "Jan 29, 2026",
    score: "3/100",
    description: "The candidate's performance in this initial interaction was extremely poor.",
    actionLabel: "Check Feedback"
  },
  {
    id: 2,
    title: "Back End Engineer Interview",
    badge: "Mixed",
    badgeStyle: "bg-slate-800/60 text-slate-300 border border-slate-700",
    iconType: "adobe",
    date: "Jan 20, 2026",
    score: "---/100",
    description: "You haven't take the interview yet. Take it to improve your skills",
    actionLabel: "View Interview"
  },
  {
    id: 3,
    title: "Project Manager Interview",
    badge: "Technical",
    badgeStyle: "bg-blue-950/40 text-blue-300 border border-blue-500/20",
    iconType: "reddit",
    date: "Feb 14, 2026",
    score: "---/100",
    description: "The candidate did not engage with the interview questions and chose to stop th...",
    actionLabel: "Check Feedback"
  }
];

// Donut Chart Component
function DonutChart({ active = 0, dormant = 0, archived = 0 }) {
  const total = active + dormant + archived;
  if (total === 0) {
    return (
      <div className="flex h-44 items-center justify-center text-sm text-accent-grey">
        No contact distribution data available.
      </div>
    );
  }

  const pActive = active / total;
  const pDormant = dormant / total;
  const pArchived = archived / total;

  const circ = 2 * Math.PI * 35; // radius = 35, circumference ~ 219.9
  const activeOffset = 0;
  const dormantOffset = pActive * circ;
  const archivedOffset = (pActive + pDormant) * circ;

  return (
    <div className="flex flex-col items-center justify-center sm:flex-row gap-8 py-2">
      <div className="relative h-36 w-36">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="35"
            fill="transparent"
            stroke="rgba(255,255,255,0.03)"
            strokeWidth="8"
          />
          {/* Active Slice - Lavender */}
          {active > 0 && (
            <circle
              cx="50"
              cy="50"
              r="35"
              fill="transparent"
              stroke="#c8bbfd"
              strokeWidth="8"
              strokeDasharray={`${pActive * circ} ${circ}`}
              strokeDashoffset={-activeOffset}
              strokeLinecap="round"
              className="transition-all duration-500 ease-out"
            />
          )}
          {/* Dormant Slice - Slate Grey */}
          {dormant > 0 && (
            <circle
              cx="50"
              cy="50"
              r="35"
              fill="transparent"
              stroke="#64748b"
              strokeWidth="8"
              strokeDasharray={`${pDormant * circ} ${circ}`}
              strokeDashoffset={-dormantOffset}
              strokeLinecap="round"
              className="transition-all duration-500 ease-out"
            />
          )}
          {/* Archived Slice - Brand Dark Purple */}
          {archived > 0 && (
            <circle
              cx="50"
              cy="50"
              r="35"
              fill="transparent"
              stroke="#3a2a7a"
              strokeWidth="8"
              strokeDasharray={`${pArchived * circ} ${circ}`}
              strokeDashoffset={-archivedOffset}
              strokeLinecap="round"
              className="transition-all duration-500 ease-out"
            />
          )}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-extrabold text-white">{total}</span>
          <span className="text-[10px] font-bold uppercase tracking-wider text-accent-grey">Total</span>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <span className="h-3 w-3 rounded-full bg-[#c8bbfd] shadow-md shadow-brand-purple/20" />
          <div className="text-sm">
            <span className="font-semibold text-white">Active</span>
            <span className="mx-2 text-xs text-accent-grey">{active} ({Math.round(pActive * 100)}%)</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="h-3 w-3 rounded-full bg-[#64748b]" />
          <div className="text-sm">
            <span className="font-semibold text-white">Dormant</span>
            <span className="mx-2 text-xs text-accent-grey">{dormant} ({Math.round(pDormant * 100)}%)</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="h-3 w-3 rounded-full bg-[#3a2a7a]" />
          <div className="text-sm">
            <span className="font-semibold text-white">Archived</span>
            <span className="mx-2 text-xs text-accent-grey">{archived} ({Math.round(pArchived * 100)}%)</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// Line Chart Component
function LineChart({ data = [4, 8, 3, 5, 9, 2, 6] }) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const maxVal = Math.max(...data, 5);

  const width = 450;
  const height = 150;
  const paddingX = 40;
  const paddingY = 20;

  const points = data.map((val, idx) => {
    const x = paddingX + (idx * (width - 2 * paddingX)) / 6;
    const y = height - paddingY - (val * (height - 2 * paddingY)) / maxVal;
    return { x, y, val };
  });

  const pathD = points.reduce((acc, p, idx) => {
    if (idx === 0) return `M ${p.x} ${p.y}`;
    const prev = points[idx - 1];
    const cpX1 = prev.x + (p.x - prev.x) / 2;
    const cpY1 = prev.y;
    const cpX2 = prev.x + (p.x - prev.x) / 2;
    const cpY2 = p.y;
    return `${acc} C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p.x} ${p.y}`;
  }, "");

  const fillD = points.length > 0
    ? `${pathD} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`
    : "";

  return (
    <div className="w-full">
      <svg className="w-full overflow-visible" viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <linearGradient id="glowGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c8bbfd" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#c8bbfd" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Grid Lines */}
        {[0, 0.5, 1].map((ratio, i) => {
          const y = paddingY + ratio * (height - 2 * paddingY);
          const valLabel = Math.round(maxVal * (1 - ratio));
          return (
            <g key={i} className="opacity-10">
              <line
                x1={paddingX}
                y1={y}
                x2={width - paddingX}
                y2={y}
                stroke="#ffffff"
                strokeWidth="1"
              />
              <text
                x={paddingX - 10}
                y={y + 4}
                fill="#ffffff"
                fontSize="9"
                textAnchor="end"
              >
                {valLabel}
              </text>
            </g>
          );
        })}

        {/* Fill */}
        {fillD && (
          <path
            d={fillD}
            fill="url(#glowGradient)"
            className="transition-all duration-500 ease-out"
          />
        )}

        {/* Line */}
        {pathD && (
          <path
            d={pathD}
            fill="none"
            stroke="#c8bbfd"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="transition-all duration-500 ease-out"
          />
        )}

        {/* Points */}
        {points.map((p, idx) => (
          <g key={idx} className="group/point">
            <circle
              cx={p.x}
              cy={p.y}
              r="3.5"
              fill="#0b0b0f"
              stroke="#c8bbfd"
              strokeWidth="2"
              className="cursor-pointer transition-all duration-150 hover:r-5"
            />
            {/* Tooltip */}
            <g className="opacity-0 transition-opacity duration-150 group-hover/point:opacity-100">
              <rect
                x={p.x - 15}
                y={p.y - 25}
                width="30"
                height="16"
                rx="4"
                fill="#141418"
                stroke="rgba(255,255,255,0.15)"
                strokeWidth="1"
              />
              <text
                x={p.x}
                y={p.y - 14}
                fill="#fff"
                fontSize="8"
                fontWeight="bold"
                textAnchor="middle"
              >
                {p.val}
              </text>
            </g>
          </g>
        ))}

        {/* X labels */}
        {days.map((day, idx) => {
          const x = paddingX + (idx * (width - 2 * paddingX)) / 6;
          return (
            <text
              key={idx}
              x={x}
              y={height - 2}
              fill="#94a3b8"
              fontSize="9"
              fontWeight="600"
              textAnchor="middle"
              className="opacity-60"
            >
              {day}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

function Dashboard() {
  const [contacts, setContacts] = useState([]);
  const [interactions, setInteractions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [contactsRes, interactionsRes] = await Promise.all([
          api.get("contacts/"),
          api.get("interactions/"),
        ]);

        // Handle paginated vs non-paginated API responses
        const contactsData = Array.isArray(contactsRes.data)
          ? contactsRes.data
          : (contactsRes.data && Array.isArray(contactsRes.data.results))
            ? contactsRes.data.results
            : [];

        const interactionsData = Array.isArray(interactionsRes.data)
          ? interactionsRes.data
          : (interactionsRes.data && Array.isArray(interactionsRes.data.results))
            ? interactionsRes.data.results
            : [];

        setContacts(contactsData);
        setInteractions(interactionsData);
        setError(null);
      } catch (err) {
        console.error("Error loading dashboard data:", err);
        setError("Unable to load dashboard data. Please refresh the page.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const displayContacts = contacts;

  // Calculate Metrics
  const totalContacts = displayContacts.length;
  const needsFollowUp = displayContacts.filter(
    (c) => c.relationship_score < 50 || c.needs_follow_up
  ).length;
  const dormantContacts = displayContacts.filter(
    (c) => c.status === "DORMANT"
  ).length;

  // Status Distribution
  const activeCount = displayContacts.filter((c) => c.status === "ACTIVE").length;
  const dormantCount = displayContacts.filter((c) => c.status === "DORMANT").length;
  const archivedCount = displayContacts.filter((c) => c.status === "ARCHIVED").length;

  // Contacts Requiring Attention
  const attentionContacts = [...displayContacts]
    .filter((c) => c.relationship_score < 50)
    .sort((a, b) => a.relationship_score - b.relationship_score)
    .slice(0, 5);

  // Extract Recent Activity
  const getActivityLogs = () => {
    let logs = [];
    displayContacts.forEach((contact) => {
      if (contact.audit_logs && Array.isArray(contact.audit_logs)) {
        contact.audit_logs.forEach((log) => {
          logs.push({
            ...log,
            contactName: contact.name,
            contactId: contact.id,
          });
        });
      }
    });
    logs.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return logs.slice(0, 5);
  };
  const activityList = getActivityLogs();

  const getInteractionsCounts = () => {
    const counts = [0, 0, 0, 0, 0, 0, 0];
    interactions.forEach((item) => {
      const date = new Date(item.interaction_date);
      let day = date.getDay() - 1; // Mon = 0
      if (day === -1) day = 6; // Sun = 6
      if (day >= 0 && day < 7) {
        counts[day] += 1;
      }
    });
    return counts;
  };
  const interactionCounts = getInteractionsCounts();

  return (
    <div className="space-y-10 py-6">
      {/* Top Welcome Title */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent-grey">
            Overview
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-gradient-purple">
            Executive Workspace
          </h1>
        </div>
      </div>

      {/* Hero Banner Section */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-charcoal/90 via-charcoal/80 to-[#141418] p-8 md:p-10 shadow-2xl backdrop-blur-md">
        {/* Glow */}
        <div className="pointer-events-none absolute right-[-5%] top-[-10%] h-[300px] w-[300px] rounded-full bg-brand-purple/5 blur-[80px]" />

        <div className="relative z-10 grid gap-8 md:grid-cols-12 items-center">
          <div className="md:col-span-7 space-y-4">
            <h2 className="text-3xl md:text-4xl font-extrabold text-white leading-tight">
              <span className="text-gradient-purple">Manage Relationships</span> Stay Connected & Take Actions.
            </h2>
            <p className="text-sm text-accent-grey max-w-md font-medium leading-relaxed">
              Manage every relationship with confidence using AI-powered summaries, follow-up recommendations, and intelligent insights—all in one place.
            </p>
            <div className="mt-2 flex gap-4">
              <button className="inline-flex items-center justify-center rounded-full bg-brand-purple px-6 py-3 text-sm font-bold text-matte-black shadow-lg shadow-brand-purple/20 transition-all duration-200 hover:bg-brand-purple-hover active:scale-95 cursor-pointer">
                Add Contact
              </button>

              <button className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-6 py-3 text-sm font-bold text-white backdrop-blur-md transition-all duration-200 hover:bg-white/10 active:scale-95 cursor-pointer">
                Sync Contacts
              </button>
            </div>
          </div>

          <div className="md:col-span-5 flex justify-center">
            {/* Robot SVG Graphic */}
            <img
              src="/robot-crm.png"
              alt="CRM Robot"
              className="w-full max-w-[400px] h-auto"
            />
          </div>
        </div>
      </section>

      {/* Metrics Row */}
      <section className="grid gap-6 sm:grid-cols-3">
        <div className="rounded-3xl border border-white/5 bg-charcoal/40 p-6 shadow-lg backdrop-blur-sm">
          <p className="text-xs font-semibold text-accent-grey uppercase tracking-wider">Total Contacts</p>
          <p className="mt-2 text-3xl font-extrabold text-white">{totalContacts}</p>
        </div>
        <div className="rounded-3xl border border-white/5 bg-charcoal/40 p-6 shadow-lg backdrop-blur-sm">
          <p className="text-xs font-semibold text-accent-grey uppercase tracking-wider">Needs Follow-up</p>
          <div className="mt-2 flex items-baseline gap-2">
            <p className="text-3xl font-extrabold text-white">{needsFollowUp}</p>
            {needsFollowUp > 0 && (
              <span className="text-xs font-semibold text-red-400">Action Required</span>
            )}
          </div>
        </div>
        <div className="rounded-3xl border border-white/5 bg-charcoal/40 p-6 shadow-lg backdrop-blur-sm">
          <p className="text-xs font-semibold text-accent-grey uppercase tracking-wider">Dormant Contacts</p>
          <p className="mt-2 text-3xl font-extrabold text-white">{dormantContacts}</p>
        </div>
      </section>

      {/* Charts Section */}
      <section className="grid gap-6 lg:grid-cols-2">
        {/* Chart 1: Donut Chart */}
        <div className="rounded-3xl border border-white/5 bg-charcoal/40 p-6 shadow-xl backdrop-blur-md">
          <div className="mb-4">
            <h3 className="text-lg font-bold text-white">Contact Status Distribution</h3>
            <p className="text-xs text-accent-grey">Division of current active, dormant, and archived relationships</p>
          </div>
          <DonutChart active={activeCount} dormant={dormantCount} archived={archivedCount} />
        </div>

        {/* Chart 2: Line Chart */}
        <div className="rounded-3xl border border-white/5 bg-charcoal/40 p-6 shadow-xl backdrop-blur-md">
          <div className="mb-4">
            <h3 className="text-lg font-bold text-white">Interactions Over Last 7 Days</h3>
            <p className="text-xs text-accent-grey">Total logged meetings, calls, and messages weekly</p>
          </div>
          <div className="flex h-44 items-center justify-center">
            <LineChart data={interactionCounts} />
          </div>
        </div>
      </section>

      {/* Lists Section: Attention List & Activity Logs */}
      <section className="grid gap-6 lg:grid-cols-2">
        {/* Left: Contacts Requiring Attention */}
        <div className="rounded-3xl border border-white/5 bg-charcoal/40 p-6 shadow-xl backdrop-blur-md">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-white">Requires Attention</h3>
              <p className="text-xs text-accent-grey">Contacts with a relationship score below 50</p>
            </div>
            <Link to="/contacts" className="text-xs font-semibold text-brand-purple hover:text-brand-purple-hover transition-colors">
              Manage all
            </Link>
          </div>

          <div className="space-y-4">
            {attentionContacts.length === 0 ? (
              <p className="py-6 text-center text-sm text-accent-grey">All relationships are healthy! Excellent work.</p>
            ) : (
              attentionContacts.map((contact) => (
                <div key={contact.id} className="flex items-center justify-between rounded-2xl border border-white/5 bg-white/5 p-4 transition-all duration-200 hover:border-white/10">
                  <div>
                    <p className="text-sm font-semibold text-white">{contact.name}</p>
                    <p className="text-xs text-accent-grey mt-0.5">{contact.email || "No email listed"}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-accent-grey">Score:</span>
                    <span className={`inline-flex items-center justify-center rounded-full h-8 w-8 text-xs font-bold ${contact.relationship_score < 25
                      ? "bg-red-950/40 text-red-400 border border-red-500/20"
                      : "bg-amber-950/40 text-amber-400 border border-amber-500/20"
                      }`}>
                      {contact.relationship_score}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Recent Activity Log */}
        <div className="rounded-3xl border border-white/5 bg-charcoal/40 p-6 shadow-xl backdrop-blur-md">
          <div className="mb-5">
            <h3 className="text-lg font-bold text-white">Recent Activity</h3>
            <p className="text-xs text-accent-grey">Audit logs and edits across your contacts list</p>
          </div>

          <div className="space-y-4">
            {activityList.length === 0 ? (
              <p className="py-6 text-center text-sm text-accent-grey">No recent activities recorded.</p>
            ) : (
              activityList.map((log, idx) => (
                <div key={log.id || idx} className="flex gap-4.5 items-start rounded-2xl border border-white/5 bg-white/5 p-4">
                  {/* Action Icon Badge */}
                  <div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-[10px] font-bold uppercase tracking-wider ${log.action === "CREATE"
                    ? "bg-emerald-950/40 text-emerald-400 border-emerald-500/20"
                    : log.action === "DELETE"
                      ? "bg-rose-950/40 text-rose-400 border-rose-500/20"
                      : "bg-indigo-950/40 text-[#c8bbfd] border-[#c8bbfd]/20"
                    }`}>
                    {log.action?.slice(0, 3)}
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-semibold text-white leading-tight">
                      {log.description}
                    </p>
                    <div className="flex justify-between items-center text-xs text-accent-grey">
                      <span className="font-medium text-accent-grey/80">Contact: {log.contactName}</span>
                      <span>{new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Screenshot Showcase Section */}
      <section className="space-y-6 pt-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent-grey">
            Practice Center
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-white">
            Mock Practice Interviews
          </h2>
        </div>

        {/* The Three Screenshot Cards Grid */}
        <div className="grid gap-6 md:grid-cols-3">
          {MOCK_INTERVIEWS.map((card) => (
            <div
              key={card.id}
              className="group flex flex-col justify-between h-[360px] rounded-3xl border border-white/10 bg-charcoal/50 p-6 shadow-xl transition-all duration-300 hover:border-brand-purple/20 hover:bg-charcoal/80 hover:shadow-2xl hover:shadow-brand-purple/5"
            >
              <div>
                {/* Header Row: Company Icon & Tag */}
                <div className="flex items-center justify-between">
                  {/* Styled Company Icon matching screenshot */}
                  {card.iconType === "amazon" && (
                    <div className="h-14 w-14 rounded-full bg-[#fcd34d] flex items-center justify-center text-matte-black font-black text-3xl shadow-md relative">
                      <span className="font-serif select-none mt-[-4px]">a</span>
                      <svg className="absolute bottom-2.5 h-1.5 w-6 text-matte-black" viewBox="0 0 28 8" fill="none" stroke="currentColor" strokeWidth={2}>
                        <path d="M2 2 C 8 7, 20 7, 26 2 M 25 1 L 27 3 L 24 4" strokeLinecap="round" />
                      </svg>
                    </div>
                  )}

                  {card.iconType === "adobe" && (
                    <div className="h-14 w-14 rounded-full bg-[#dc2626] flex items-center justify-center shadow-md">
                      <svg className="h-7 w-7 text-white" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M14.3 2H22v19.8zM9.7 2H2v19.8zM12 9.3l4.7 10.7H13l-1-2.4H9.5l-1 2.4H5.3z" />
                      </svg>
                    </div>
                  )}

                  {card.iconType === "reddit" && (
                    <div className="h-14 w-14 rounded-full bg-[#ff4500] flex items-center justify-center shadow-md">
                      <svg className="h-7 w-7 text-white" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M17.16 8.94a2.23 2.23 0 00-2.22-2.22 8.35 8.35 0 00-3.66-.85l.77-2.43 2.1.45a1.35 1.35 0 101.35-1.35c0-.6-.4-1.12-.96-1.3l-2.3-.5a.45.45 0 00-.51.34l-.87 2.76a8.53 8.53 0 00-3.9.88 2.23 2.23 0 00-3.18 3.22c-.01.16-.01.32-.01.48 0 3.24 3.75 5.87 8.37 5.87s8.38-2.63 8.38-5.87c0-.16 0-.31-.01-.47a2.23 2.23 0 00-.86-1.44zM5.9 9.32a1.13 1.13 0 111.13 1.13c-.62 0-1.13-.5-1.13-1.13zm6.65 3.32a4.42 4.42 0 01-5.1 0 .34.34 0 11.4-.53c1.23.94 3.07.94 4.3 0a.34.34 0 01.4.53zm-.8-2.2a1.13 1.13 0 111.13-1.13c0 .63-.5 1.13-1.13 1.13z" />
                      </svg>
                    </div>
                  )}

                  {/* Category Badge */}
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold tracking-wide ${card.badgeStyle}`}>
                    {card.badge}
                  </span>
                </div>

                {/* Title & Info */}
                <h3 className="mt-4 text-xl font-bold text-white transition-colors duration-200 group-hover:text-brand-purple">
                  {card.title}
                </h3>

                <div className="mt-2.5 flex items-center gap-4 text-xs font-semibold text-accent-grey/95">
                  <span className="flex items-center gap-1">
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                    </svg>
                    {card.date}
                  </span>
                  <span className="flex items-center gap-1">
                    <svg className="h-3.5 w-3.5 text-brand-purple" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M11.48 3.499c.15-.316.606-.316.756 0l2.224 4.507 4.973.723c.348.051.488.49.236.736l-3.6 3.51 1.05 4.93c.074.347-.29.611-.597.447L12 16.13l-4.444 2.333c-.307.162-.671-.102-.597-.447l1.05-4.93-3.6-3.51c-.252-.246-.112-.685.236-.736l4.973-.723 2.224-4.507z" />
                    </svg>
                    {card.score}
                  </span>
                </div>

                {/* Description */}
                <p className="mt-3.5 text-sm text-accent-grey/75 leading-relaxed font-medium line-clamp-3">
                  {card.description}
                </p>
              </div>

              {/* Footer Row: Actions */}
              <div className="mt-6 flex items-center justify-between border-t border-white/5 pt-4">
                <button
                  type="button"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-accent-grey transition-all duration-200 hover:border-white/20 hover:bg-white/10 hover:text-white cursor-pointer"
                  aria-label="Settings"
                >
                  <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </button>

                <button
                  type="button"
                  className="rounded-full bg-brand-purple px-5 py-2 text-xs font-bold text-matte-black shadow-md shadow-brand-purple/15 transition-all duration-200 hover:bg-brand-purple-hover active:scale-95 cursor-pointer"
                >
                  {card.actionLabel}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Dashboard;