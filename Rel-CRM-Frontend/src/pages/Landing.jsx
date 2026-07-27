import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useInView } from "framer-motion";

// ==========================================
// HIGH-FIDELITY MOCKUP COMPONENTS FOR LIANEX
// ==========================================

// ─── Shared micro-component: avatar circle ───────────────────────
function Av({ name = "A", size = "h-6 w-6", color = "bg-[#c8bbfd]/20 text-[#c8bbfd]" }) {
  return (
    <span className={`${size} ${color} rounded-full flex items-center justify-center font-extrabold text-[9px] shrink-0`}>
      {name[0].toUpperCase()}
    </span>
  );
}

// ─── Shared micro-component: status badge ─────────────────────────
function Badge({ label, color = "purple" }) {
  const styles = {
    purple: "border-[#c8bbfd]/20 bg-[#c8bbfd]/5 text-[#c8bbfd]",
    green:  "border-emerald-500/20 bg-emerald-950/40 text-emerald-400",
    red:    "border-red-500/20 bg-red-950/40 text-red-400",
    amber:  "border-amber-500/20 bg-amber-950/40 text-amber-400",
    blue:   "border-sky-500/20 bg-sky-950/40 text-sky-400",
    slate:  "border-slate-500/20 bg-slate-800/40 text-slate-400",
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[8px] font-bold tracking-wide ${styles[color]}`}>
      {label}
    </span>
  );
}

// 1. Dashboard Mockup ─────────────────────────────────────────────
function DashboardMockup({ className = "" }) {
  const bars = [28, 45, 38, 62, 51, 74, 58, 82, 67, 90, 73, 88];
  const months = ["J","F","M","A","M","J","J","A","S","O","N","D"];
  return (
    <div className={`w-full rounded-2xl border border-white/10 bg-[#0b0b0f] p-4 text-left font-sans select-none ${className}`}>
      {/* Header row */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/5">
        <div>
          <span className="text-[8px] font-bold uppercase tracking-widest text-[#94a3b8]">Executive Overview</span>
          <h4 className="text-[11px] font-extrabold text-white mt-0.5">Relationship Intelligence Dashboard</h4>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[8px] font-bold text-emerald-400">Live</span>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-4 gap-2 mb-3">
        {[
          { label: "Contacts", val: "248", delta: "+18", up: true },
          { label: "Interactions", val: "1,034", delta: "+47", up: true },
          { label: "Needs Action", val: "19", delta: "3 critical", up: false },
          { label: "Dormant", val: "31", delta: "-5%", up: true },
        ].map((s, i) => (
          <div key={i} className="rounded-xl border border-white/5 bg-[#141418]/80 p-2.5">
            <span className="text-[7px] font-bold uppercase tracking-wider text-[#94a3b8] block">{s.label}</span>
            <p className="text-[13px] font-black text-white mt-0.5 leading-none">{s.val}</p>
            <span className={`text-[7px] font-bold block mt-1 ${s.up ? "text-emerald-400" : "text-red-400"}`}>{s.delta}</span>
          </div>
        ))}
      </div>

      {/* Chart + donut row */}
      <div className="grid grid-cols-12 gap-2 mb-3">
        {/* Bar Chart */}
        <div className="col-span-8 rounded-xl border border-white/5 bg-[#141418]/60 p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[7px] font-bold uppercase tracking-wider text-[#94a3b8]">Interaction Velocity — 2026</span>
            <span className="text-[7px] text-[#c8bbfd] font-bold">Monthly</span>
          </div>
          <div className="h-10 flex items-end gap-0.5">
            {bars.map((h, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-0.5">
                <div
                  className={`w-full rounded-t transition-all ${
                    i === 10 ? "bg-[#c8bbfd]" : "bg-[#c8bbfd]/20"
                  }`}
                  style={{ height: `${h}%` }}
                />
                <span className="text-[5px] text-[#94a3b8] font-bold">{months[i]}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Donut */}
        <div className="col-span-4 rounded-xl border border-white/5 bg-[#141418]/60 p-3 flex flex-col justify-center items-center">
          <span className="text-[7px] font-bold uppercase tracking-wider text-[#94a3b8] mb-2">Category Mix</span>
          <div className="relative h-14 w-14">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="13" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="4" />
              <circle cx="18" cy="18" r="13" fill="none" stroke="#c8bbfd" strokeWidth="4" strokeDasharray="55 100" />
              <circle cx="18" cy="18" r="13" fill="none" stroke="#475569" strokeWidth="4" strokeDasharray="25 100" strokeDashoffset="-55" />
              <circle cx="18" cy="18" r="13" fill="none" stroke="#7c3aed" strokeWidth="4" strokeDasharray="15 100" strokeDashoffset="-80" />
              <circle cx="18" cy="18" r="13" fill="none" stroke="#0ea5e9" strokeWidth="4" strokeDasharray="5 100" strokeDashoffset="-95" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[9px] font-black text-white">248</span>
              <span className="text-[6px] text-[#94a3b8] font-bold">total</span>
            </div>
          </div>
          <div className="mt-2 space-y-0.5 w-full">
            {[["#c8bbfd","Colleague"],["#475569","Investor"],["#7c3aed","Client"]].map(([c,l]) => (
              <div key={l} className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ background: c }} />
                <span className="text-[7px] text-[#94a3b8] font-semibold">{l}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent contacts */}
      <div className="rounded-xl border border-white/5 bg-[#141418]/60 p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[7px] font-bold uppercase tracking-wider text-[#94a3b8]">Needs Attention</span>
          <span className="text-[7px] text-[#c8bbfd] font-bold cursor-pointer">View all →</span>
        </div>
        <div className="space-y-1.5">
          {[
            { n: "Sarah Chen", co: "OpenAI", s: 92, d: "2d ago", badge: "Client" },
            { n: "Marcus Reeves", co: "Sequoia", s: 78, d: "5d ago", badge: "Investor" },
            { n: "Priya Nair", co: "Stripe", s: 61, d: "12d ago", badge: "Colleague" },
          ].map((c, i) => (
            <div key={i} className="flex items-center gap-2">
              <Av name={c.n} size="h-5 w-5" color="bg-[#c8bbfd]/10 text-[#c8bbfd]" />
              <div className="flex-1 min-w-0">
                <p className="text-[8px] font-bold text-white leading-none truncate">{c.n}</p>
                <p className="text-[7px] text-[#94a3b8] font-semibold truncate">{c.co}</p>
              </div>
              <span className="text-[7px] text-[#94a3b8] font-bold shrink-0">{c.d}</span>
              <div className="w-8 h-1 rounded-full bg-white/5 overflow-hidden shrink-0">
                <div className="h-full rounded-full bg-[#c8bbfd]" style={{ width: `${c.s}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// 2. Contacts Page Mockup ─────────────────────────────────────────
function AddContactMockup({ className = "" }) {
  const contacts = [
    { n: "Sarah Chen", title: "VP of Product", co: "OpenAI", cat: "Colleague", score: 94, last: "Today", status: "Active" },
    { n: "Marcus Reeves", title: "Partner", co: "Sequoia Capital", cat: "Investor", score: 82, last: "2d ago", status: "Active" },
    { n: "Priya Nair", title: "Engineering Lead", co: "Stripe", cat: "Colleague", score: 61, last: "14d ago", status: "Dormant" },
    { n: "James Liu", title: "Co-founder", co: "Vercel", cat: "Client", score: 45, last: "29d ago", status: "Dormant" },
  ];
  const catColor = { Colleague: "purple", Investor: "blue", Client: "green" };
  const statusColor = { Active: "green", Dormant: "amber" };
  return (
    <div className={`w-full rounded-2xl border border-white/10 bg-[#0b0b0f] p-4 text-left font-sans select-none shadow-2xl ${className}`}>
      {/* Page header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <span className="text-[8px] font-bold uppercase tracking-widest text-[#94a3b8]">Directory</span>
          <h4 className="text-[11px] font-extrabold text-white mt-0.5">Contacts</h4>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-xl border border-white/8 bg-[#141418] px-2.5 py-1.5">
            <svg className="h-3 w-3 text-[#94a3b8]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803 7.5 7.5 0 0016.803 15.803z" />
            </svg>
            <span className="text-[8px] text-[#94a3b8] font-semibold">Search contacts...</span>
          </div>
          <button className="rounded-xl bg-[#c8bbfd] px-2.5 py-1.5 text-[8px] font-extrabold text-[#0b0b0f]">+ Add</button>
        </div>
      </div>

      {/* Filter pills */}
      <div className="flex items-center gap-1.5 mb-3">
        {["All (248)", "Active", "Dormant", "Colleague", "Investor"].map((f, i) => (
          <button key={f} className={`rounded-full px-2.5 py-0.5 text-[7px] font-bold border transition-colors ${
            i === 0
              ? "bg-[#c8bbfd] border-[#c8bbfd] text-[#0b0b0f]"
              : "border-white/8 bg-white/3 text-[#94a3b8] hover:text-white"
          }`}>{f}</button>
        ))}
      </div>

      {/* Table header */}
      <div className="grid grid-cols-12 gap-2 px-2 mb-1.5">
        {["Name", "Company", "Category", "Score", "Last Contact", "Status"].map(h => (
          <span key={h} className={`text-[7px] font-bold uppercase tracking-wider text-[#94a3b8]/60 ${
            h === "Name" ? "col-span-3" : h === "Company" ? "col-span-2" : "col-span-1"
          }`}>{h}</span>
        ))}
      </div>

      {/* Contact rows */}
      <div className="space-y-1">
        {contacts.map((c, i) => (
          <div key={i} className="grid grid-cols-12 gap-2 items-center rounded-xl border border-white/4 bg-[#141418]/60 px-2 py-2 hover:border-[#c8bbfd]/15 hover:bg-[#141418] transition-all">
            {/* Name */}
            <div className="col-span-3 flex items-center gap-2 min-w-0">
              <div className="h-6 w-6 rounded-lg bg-[#c8bbfd]/10 flex items-center justify-center text-[#c8bbfd] text-[8px] font-extrabold shrink-0">
                {c.n[0]}
              </div>
              <div className="min-w-0">
                <p className="text-[8px] font-bold text-white truncate">{c.n}</p>
                <p className="text-[7px] text-[#94a3b8] truncate">{c.title}</p>
              </div>
            </div>
            {/* Company */}
            <span className="col-span-2 text-[8px] text-[#94a3b8] font-semibold truncate">{c.co}</span>
            {/* Category */}
            <div className="col-span-2">
              <Badge label={c.cat} color={catColor[c.cat] || "slate"} />
            </div>
            {/* Score */}
            <div className="col-span-2 flex items-center gap-1">
              <div className="flex-1 h-1 rounded-full bg-white/5 overflow-hidden">
                <div className="h-full rounded-full bg-[#c8bbfd]" style={{ width: `${c.score}%` }} />
              </div>
              <span className="text-[7px] text-[#94a3b8] font-bold w-5 text-right shrink-0">{c.score}</span>
            </div>
            {/* Last */}
            <span className="col-span-1 text-[7px] text-[#94a3b8] font-semibold">{c.last}</span>
            {/* Status */}
            <div className="col-span-1">
              <Badge label={c.status} color={statusColor[c.status]} />
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-white/5">
        <span className="text-[7px] text-[#94a3b8] font-semibold">Showing 4 of 248 contacts</span>
        <div className="flex gap-1">
          {["←","1","2","3","→"].map((p, i) => (
            <button key={i} className={`h-5 w-5 rounded-md text-[8px] font-bold flex items-center justify-center ${
              p === "1" ? "bg-[#c8bbfd] text-[#0b0b0f]" : "text-[#94a3b8] hover:text-white hover:bg-white/5"
            }`}>{p}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

// 3. Interactions + AI Follow-up Mockup ──────────────────────────
function InteractionsMockup({ className = "" }) {
  const interactions = [
    { type: "Meeting", contact: "Sarah Chen", note: "Discussed Q4 product strategy and compliance roadmap", date: "Jul 27", time: "2:30pm", icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" },
    { type: "Call", contact: "Marcus Reeves", note: "Follow-up on Series B deck, terms sheet review", date: "Jul 25", time: "10:15am", icon: "M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" },
    { type: "Email", contact: "Priya Nair", note: "Sent architecture proposal for microservices migration", date: "Jul 22", time: "9:00am", icon: "M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" },
  ];
  const typeColor = { Meeting: "purple", Call: "green", Email: "blue" };
  const typeIcon = { Meeting: "#7c3aed", Call: "#10b981", Email: "#0ea5e9" };
  return (
    <div className={`w-full rounded-2xl border border-white/10 bg-[#0b0b0f] p-4 text-left font-sans select-none space-y-3 shadow-2xl ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-white/5">
        <div>
          <span className="text-[8px] font-bold uppercase tracking-widest text-[#94a3b8]">Activity Feed</span>
          <h4 className="text-[11px] font-extrabold text-white mt-0.5">Interactions Log</h4>
        </div>
        <button className="rounded-xl border border-white/8 bg-[#141418] px-2.5 py-1.5 text-[8px] font-bold text-white">+ Log Interaction</button>
      </div>

      {/* AI Follow-up card */}
      <div className="rounded-xl border border-[#c8bbfd]/20 bg-[#c8bbfd]/5 p-3 relative overflow-hidden">
        <div className="absolute -top-4 -right-4 h-16 w-16 rounded-full bg-[#c8bbfd]/8 blur-2xl pointer-events-none" />
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5">
            <div className="h-5 w-5 rounded-lg bg-[#c8bbfd]/10 flex items-center justify-center">
              <svg className="h-3 w-3 text-[#c8bbfd]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
              </svg>
            </div>
            <span className="text-[8px] font-extrabold text-[#c8bbfd] uppercase tracking-wider">AI Follow-up · Sarah Chen</span>
          </div>
          <button className="text-[7px] text-[#c8bbfd] font-bold border border-[#c8bbfd]/20 rounded-lg px-2 py-0.5 bg-[#c8bbfd]/5">Copy</button>
        </div>
        <p className="text-[8px] leading-relaxed text-[#94a3b8] font-medium">
          <span className="text-white font-semibold">Hi Sarah,</span> Following our Q4 strategy session, I&apos;d love to share a brief compliance framework analysis that addresses the key regulatory concerns we discussed. I think it could meaningfully shape the product timeline ahead of launch.
        </p>
        <div className="flex items-center gap-2 mt-2">
          <span className="text-[7px] text-[#94a3b8] font-semibold">Generated by Gemini · Jul 27</span>
          <span className="h-1 w-1 rounded-full bg-[#94a3b8]/30" />
          <span className="text-[7px] text-[#c8bbfd] font-bold cursor-pointer hover:underline">Regenerate</span>
        </div>
      </div>

      {/* Interaction entries */}
      <div className="space-y-1.5">
        {interactions.map((item, i) => (
          <div key={i} className="flex items-start gap-2.5 rounded-xl border border-white/5 bg-[#141418]/60 p-2.5 hover:border-[#c8bbfd]/15 transition-all">
            <div className="h-7 w-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${typeIcon[item.type]}15`, border: `1px solid ${typeIcon[item.type]}30` }}>
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke={typeIcon[item.type]} strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Badge label={item.type} color={typeColor[item.type]} />
                  <span className="text-[8px] font-bold text-white truncate">{item.contact}</span>
                </div>
                <span className="text-[7px] text-[#94a3b8] font-bold shrink-0">{item.date} · {item.time}</span>
              </div>
              <p className="text-[7px] text-[#94a3b8] mt-0.5 font-medium truncate">{item.note}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// 4. Contact Details Page Mockup ─────────────────────────────────
function ContactDetailsMockup({ className = "" }) {
  return (
    <div className={`w-full rounded-2xl border border-white/10 bg-[#0b0b0f] p-4 text-left font-sans select-none space-y-3 shadow-2xl ${className}`}>
      {/* Contact header */}
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#c8bbfd]/20 to-[#7c3aed]/20 border border-[#c8bbfd]/20 flex items-center justify-center text-[#c8bbfd] font-extrabold text-base shrink-0">
            S
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-sm font-extrabold text-white">Sarah Chen</h4>
              <Badge label="Colleague" color="purple" />
              <Badge label="Active" color="green" />
            </div>
            <p className="text-[9px] text-[#94a3b8] font-semibold mt-0.5">VP of Product · OpenAI · San Francisco, CA</p>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-[8px] text-[#94a3b8] font-semibold">sarah.chen@openai.com</span>
              <span className="text-[8px] text-[#94a3b8] font-semibold">+1 415 555 0192</span>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5 shrink-0">
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/20 bg-emerald-950/30 px-2.5 py-1 text-[8px] font-extrabold text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Score 94 / 100
          </span>
          <span className="text-[7px] text-[#94a3b8] font-semibold">Last contacted: <span className="text-[#c8bbfd]">Today</span></span>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-3">
        {/* Left: AI Summary + Particulars */}
        <div className="col-span-7 space-y-2">
          {/* AI Summary */}
          <div className="rounded-xl border border-[#c8bbfd]/15 bg-[#c8bbfd]/4 p-3">
            <div className="flex items-center gap-1.5 mb-2">
              <div className="h-4 w-4 rounded-md bg-[#c8bbfd]/10 flex items-center justify-center">
                <svg className="h-2.5 w-2.5 text-[#c8bbfd]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                </svg>
              </div>
              <span className="text-[8px] font-extrabold text-[#c8bbfd] uppercase tracking-wider">AI Relationship Summary</span>
              <span className="ml-auto text-[7px] text-[#94a3b8] font-semibold">Gemini · Jul 27</span>
            </div>
            <p className="text-[8px] leading-relaxed text-[#94a3b8] font-medium">
              Sarah is a high-value strategic contact with consistent engagement. Most recent interaction focused on Q4 product compliance. She&apos;s receptive to technical deep-dives and prefers data-backed analysis. Relationship health is strong — follow-up within 3 days recommended.
            </p>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "Interactions", val: "12", sub: "all time" },
              { label: "Avg. Response", val: "1.2d", sub: "turnaround" },
              { label: "Meetings", val: "7", sub: "of 12 total" },
            ].map((s, i) => (
              <div key={i} className="rounded-xl border border-white/5 bg-[#141418]/80 p-2.5 text-center">
                <p className="text-[11px] font-black text-white">{s.val}</p>
                <p className="text-[7px] text-[#94a3b8] font-bold uppercase tracking-wider mt-0.5">{s.label}</p>
                <p className="text-[6px] text-[#94a3b8]/60 font-semibold mt-0.5">{s.sub}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Timeline */}
        <div className="col-span-5 rounded-xl border border-white/5 bg-[#141418]/60 p-3">
          <span className="block text-[7px] font-bold uppercase tracking-wider text-[#94a3b8] mb-2.5">Relationship Timeline</span>
          <div className="space-y-2.5 relative before:absolute before:left-[7px] before:top-1 before:bottom-1 before:w-px before:bg-white/8">
            {[
              { ev: "AI Summary Generated", d: "Jul 27 · 2:45pm", c: "#c8bbfd" },
              { ev: "Meeting Logged", d: "Jul 27 · 2:30pm", c: "#7c3aed" },
              { ev: "Score Updated → 94", d: "Jul 25 · 8:00am", c: "#10b981" },
              { ev: "Call Logged", d: "Jul 25 · 10:15am", c: "#0ea5e9" },
              { ev: "Contact Created", d: "Jun 12 · 9:00am", c: "#94a3b8" },
            ].map((ev, i) => (
              <div key={i} className="flex gap-2.5 relative pl-5">
                <span className="absolute left-[4px] top-[4px] h-2 w-2 rounded-full z-10" style={{ background: ev.c, boxShadow: `0 0 6px ${ev.c}60` }} />
                <div>
                  <p className="text-[8px] font-bold text-white leading-tight">{ev.ev}</p>
                  <p className="text-[7px] text-[#94a3b8] font-semibold mt-0.5">{ev.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// 5. Trash / Recovery Mockup ──────────────────────────────────────
function TrashMockup({ className = "" }) {
  const trashItems = [
    { n: "Steve Holbrook", email: "steve.h@company.io", co: "Acme Corp", cat: "Colleague", del: "Jul 21, 2026", days: 25 },
    { n: "Rachel Kim", email: "rachel@ventures.io", co: "Peak Ventures", cat: "Investor", del: "Jul 15, 2026", days: 19 },
    { n: "Omar Patel", email: "omar@startups.dev", co: "—", cat: "Client", del: "Jul 03, 2026", days: 7 },
  ];
  return (
    <div className={`w-full rounded-2xl border border-white/10 bg-[#0b0b0f] p-4 text-left font-sans select-none space-y-3 shadow-2xl ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-white/5">
        <div>
          <span className="text-[8px] font-bold uppercase tracking-widest text-[#94a3b8]">Recovery Centre</span>
          <div className="flex items-center gap-2 mt-0.5">
            <h4 className="text-[11px] font-extrabold text-white">Trash</h4>
            <span className="flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-red-500/15 border border-red-500/20 text-red-400 px-1.5 text-[8px] font-black">3</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="rounded-xl border border-red-500/20 bg-red-950/20 px-2.5 py-1.5 text-[8px] font-bold text-red-400">Empty Trash</button>
        </div>
      </div>

      {/* Info banner */}
      <div className="rounded-xl border border-amber-500/15 bg-amber-950/15 px-3 py-2 flex items-center gap-2">
        <svg className="h-3.5 w-3.5 text-amber-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
        </svg>
        <p className="text-[7px] text-amber-400 font-semibold">Contacts are permanently deleted after 30 days. Restore them before the countdown expires.</p>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-white/5 overflow-hidden">
        <div className="grid grid-cols-12 gap-2 px-3 py-2 bg-[#141418]/80 border-b border-white/5">
          {["Name","Company","Category","Deleted","Expires",""].map((h, i) => (
            <span key={i} className={`text-[7px] font-bold uppercase tracking-wider text-[#94a3b8]/50 ${
              h === "Name" ? "col-span-3" : h === "Company" ? "col-span-2" : h === "" ? "col-span-1 text-right" : "col-span-2"
            }`}>{h}</span>
          ))}
        </div>
        {trashItems.map((item, i) => (
          <div key={i} className={`grid grid-cols-12 gap-2 items-center px-3 py-2.5 ${
            i < trashItems.length - 1 ? "border-b border-white/5" : ""
          } hover:bg-[#141418]/60 transition-colors`}>
            {/* Name */}
            <div className="col-span-3 flex items-center gap-2">
              <div className="h-5 w-5 rounded-lg bg-red-500/10 border border-red-500/15 flex items-center justify-center text-red-400 text-[8px] font-bold shrink-0">{item.n[0]}</div>
              <div className="min-w-0">
                <p className="text-[8px] font-bold text-white/70 truncate line-through">{item.n}</p>
                <p className="text-[7px] text-[#94a3b8] truncate">{item.email}</p>
              </div>
            </div>
            {/* Company */}
            <span className="col-span-2 text-[8px] text-[#94a3b8] font-semibold">{item.co}</span>
            {/* Category */}
            <div className="col-span-2">
              <Badge label={item.cat} color="slate" />
            </div>
            {/* Deleted */}
            <span className="col-span-2 text-[8px] text-[#94a3b8] font-semibold">{item.del}</span>
            {/* Days */}
            <div className="col-span-2">
              <Badge
                label={`${item.days}d left`}
                color={item.days <= 7 ? "red" : item.days <= 14 ? "amber" : "green"}
              />
            </div>
            {/* Actions */}
            <div className="col-span-1 flex justify-end">
              <button className="rounded-lg border border-white/10 bg-white/4 hover:bg-[#c8bbfd]/10 hover:border-[#c8bbfd]/20 hover:text-[#c8bbfd] px-2 py-0.5 text-[7px] font-extrabold text-white transition-all">
                Restore
              </button>
            </div>
          </div>
        ))}
      </div>
      <p className="text-[7px] text-[#94a3b8]/50 font-semibold text-center">3 contacts in Trash · Auto-permanently-deleted after 30 days</p>
    </div>
  );
}

// 6. Full Application Shell (Sidebar + Navbar + Dashboard) ─────────
function FullAppMockup({ className = "", headerOnly = false }) {
  const navItems = [
    { label: "Dashboard", active: true, icon: "M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" },
    { label: "Contacts", icon: "M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" },
    { label: "Interactions", icon: "M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155" },
    { label: "Trash", badge: "3", icon: "M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" },
    { label: "Settings", icon: "M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" },
  ];
  const miniAlerts = [
    { n: "Marcus R.", msg: "12d without contact", color: "#f59e0b" },
    { n: "James Liu", msg: "Score dropped → 45", color: "#ef4444" },
    { n: "Priya Nair", msg: "Dormant for 14 days", color: "#f59e0b" },
  ];
  return (
    <div className={`w-full rounded-2xl border border-white/10 bg-[#0b0b0f] shadow-2xl overflow-hidden font-sans select-none flex ${className}`}>

      {/* Sidebar */}
      <div className="w-[22%] border-r border-white/8 bg-[#141418]/80 flex flex-col justify-between shrink-0 hidden sm:flex">
        {/* Logo */}
        <div className="p-3">
          <div className="flex items-center gap-2 px-2 pb-3 border-b border-white/5 mb-4">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#c8bbfd]/10 border border-[#c8bbfd]/15">
              <svg className="h-3.5 w-3.5 text-[#c8bbfd]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
              </svg>
            </div>
            <div className="leading-none">
              <p className="text-[10px] font-extrabold text-white tracking-tight">Lianex</p>
              <p className="text-[7px] text-[#94a3b8] font-semibold">AI CRM</p>
            </div>
          </div>

          {/* Nav items */}
          <div className="space-y-0.5">
            {navItems.map((nav, i) => (
              <div key={i} className={`flex items-center justify-between rounded-xl px-2.5 py-2 text-[9px] font-bold cursor-pointer ${
                nav.active
                  ? "bg-[#c8bbfd] text-[#0b0b0f] shadow-md"
                  : "text-[#94a3b8] hover:bg-white/5 hover:text-white"
              }`}>
                <div className="flex items-center gap-2">
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                    <path strokeLinecap="round" strokeLinejoin="round" d={nav.icon} />
                  </svg>
                  <span>{nav.label}</span>
                </div>
                {nav.badge && (
                  <span className="flex h-3.5 min-w-[0.875rem] items-center justify-center rounded-full bg-red-500/20 border border-red-500/20 text-red-400 text-[7px] font-extrabold px-1">
                    {nav.badge}
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Mini alert panel */}
          <div className="mt-4 rounded-xl border border-amber-500/15 bg-amber-950/10 p-2.5">
            <span className="text-[7px] font-bold uppercase tracking-wider text-amber-400 block mb-2">Needs Attention</span>
            <div className="space-y-1.5">
              {miniAlerts.map((a, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ background: a.color }} />
                  <div className="min-w-0">
                    <p className="text-[7px] font-bold text-white truncate">{a.n}</p>
                    <p className="text-[6px] text-[#94a3b8] truncate">{a.msg}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom user */}
        <div className="border-t border-white/5 p-3">
          <div className="flex items-center gap-2 px-1">
            <div className="h-6 w-6 rounded-full bg-[#c8bbfd] flex items-center justify-center text-[#0b0b0f] font-extrabold text-[9px] shrink-0">
              A
            </div>
            <div className="min-w-0">
              <p className="text-[8px] font-bold text-white truncate">Alex Turner</p>
              <p className="text-[7px] text-[#94a3b8] truncate">alex@lianex.ai</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top navbar */}
        <div className="border-b border-white/8 px-4 py-2.5 flex items-center justify-between bg-[#141418]/40">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 border border-white/5 bg-white/4 rounded-xl px-2.5 py-1.5">
              <svg className="h-3 w-3 text-[#94a3b8]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803 7.5 7.5 0 0016.803 15.803z" />
              </svg>
              <span className="text-[8px] text-[#94a3b8] font-semibold">Quick search...</span>
              <span className="ml-2 rounded-md border border-white/8 bg-white/4 px-1.5 py-0.5 text-[7px] font-bold text-[#94a3b8]">⌘K</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Notification bell */}
            <div className="relative">
              <svg className="h-4 w-4 text-[#94a3b8]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
              </svg>
              <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-red-500 border border-[#0b0b0f]" />
            </div>
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#c8bbfd] text-[#0b0b0f] font-extrabold text-[9px] shadow-md shadow-[#c8bbfd]/20">
              A
            </div>
          </div>
        </div>

        {/* Dashboard content */}
        {!headerOnly && (
          <div className="flex-1 p-3 overflow-hidden">
            <DashboardMockup className="border-0 bg-transparent p-0" />
          </div>
        )}
      </div>
    </div>
  );
}

// Stats Counter Component
function AnimatedCounter({ value, duration = 1.2 }) {
  const [count, setCount] = useState("");
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  useEffect(() => {
    if (!isInView) return;
    const match = value.match(/(\d+)/);
    if (!match) {
      setCount(value);
      return;
    }
    const target = parseInt(match[0], 10);
    const suffix = value.replace(match[0], "");
    let start = 0;
    const increment = target / (duration * 60);
    
    const handle = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target + suffix);
        clearInterval(handle);
      } else {
        setCount(Math.floor(start) + suffix);
      }
    }, 1000 / 60);

    return () => clearInterval(handle);
  }, [value, duration, isInView]);

  return <span ref={ref}>{count || "0"}</span>;
}

// Fade-in scroll reveals
function ScrollReveal({ children, delay = 0, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function Landing() {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeShowcaseTab, setActiveShowcaseTab] = useState("dashboard");

  // Track scroll position for header blur
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Floating screen carousel state
  const [heroSlideIndex, setHeroSlideIndex] = useState(0);
  const heroSlides = [
    { component: <FullAppMockup className="w-full h-auto" /> },
    { component: <ContactDetailsMockup className="w-full h-auto" /> },
    { component: <InteractionsMockup className="w-full h-auto" /> },
    { component: <TrashMockup className="w-full h-auto" /> }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroSlideIndex((prev) => (prev + 1) % heroSlides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  // Scroll to helper
  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="relative min-h-screen bg-matte-black text-light-grey bg-grid-blocks overflow-hidden">
      
      {/* Background glow meshes */}
      <div className="pointer-events-none absolute top-[-10%] left-[-10%] h-[600px] w-[600px] rounded-full bg-brand-purple/5 blur-[120px]" />
      <div className="pointer-events-none absolute top-[40%] right-[-10%] h-[700px] w-[700px] rounded-full bg-brand-purple/5 blur-[150px]" />
      <div className="pointer-events-none absolute bottom-[-10%] left-[20%] h-[600px] w-[600px] rounded-full bg-brand-purple/5 blur-[120px]" />

      {/* Header/Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? "py-4 px-6 md:px-12 bg-charcoal/70 border-b border-white/10 backdrop-blur-lg shadow-2xl" 
          : "py-6 px-8 md:px-16 bg-transparent border-b border-transparent"
      }`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 shadow-md">
              <svg className="h-5 w-5 text-[#c8bbfd]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
              </svg>
            </div>
            <span className="text-xl font-extrabold text-white tracking-tight">Lianex</span>
          </div>

          <div className="hidden md:flex items-center gap-8">
            <button onClick={() => scrollToSection("why-lianex")} className="text-sm font-semibold text-accent-grey hover:text-white transition-colors duration-200 cursor-pointer">Features</button>
            <button onClick={() => scrollToSection("how-it-works")} className="text-sm font-semibold text-accent-grey hover:text-white transition-colors duration-200 cursor-pointer">How It Works</button>
            <button onClick={() => scrollToSection("action-showcase")} className="text-sm font-semibold text-accent-grey hover:text-white transition-colors duration-200 cursor-pointer">Screens</button>
          </div>

          <div className="flex items-center gap-4">
            <Link to="/login" className="text-sm font-bold text-accent-grey hover:text-white transition-colors duration-200 px-4 py-2">
              Login
            </Link>
            <Link to="/register" className="inline-flex items-center justify-center rounded-full bg-brand-purple hover:bg-brand-purple-hover text-matte-black font-extrabold text-xs px-5 py-2.5 shadow-lg shadow-brand-purple/20 transition-all duration-200 active:scale-[0.97]">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative pt-32 pb-20 md:pt-44 md:pb-32 px-6 sm:px-12 max-w-7xl mx-auto grid md:grid-cols-12 gap-12 items-center">
        <div className="md:col-span-6 space-y-6 text-left">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-purple/20 bg-brand-purple/5 px-3 py-1 text-xs font-bold text-brand-purple mb-4">
              <span className="h-1.5 w-1.5 rounded-full bg-[#c8bbfd]" />
              Introducing Lianex AI CRM
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.1] text-gradient-purple">
              Meet Lianex — The AI Relationship Intelligence CRM for Modern Professionals
            </h1>
          </motion.div>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="text-base sm:text-lg text-accent-grey font-medium leading-relaxed max-w-xl"
          >
            Lianex is an AI-powered Relationship Intelligence CRM that helps professionals manage contacts, capture interactions, generate relationship insights, and never miss important follow-ups.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex items-center gap-4 pt-2"
          >
            <Link to="/register" className="inline-flex items-center justify-center rounded-full bg-brand-purple hover:bg-brand-purple-hover text-matte-black font-bold text-sm px-7 py-3.5 shadow-xl shadow-brand-purple/20 transition-all duration-200 active:scale-[0.97]">
              Get Started
            </Link>
            <button onClick={() => scrollToSection("action-showcase")} className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 hover:bg-white/10 text-white font-bold text-sm px-6 py-3.5 backdrop-blur-md transition-all duration-200 active:scale-[0.97] cursor-pointer">
              Watch Demo
            </button>
          </motion.div>
        </div>

        {/* Hero Right: Animated showcase screen stack */}
        <div className="md:col-span-6 relative flex justify-center items-center min-h-[350px] sm:min-h-[450px]">
          <div className="relative w-full max-w-[500px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={heroSlideIndex}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="w-full"
              >
                {heroSlides[heroSlideIndex].component}
              </motion.div>
            </AnimatePresence>
            
            {/* Screen indicators */}
            <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
              {heroSlides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setHeroSlideIndex(i)}
                  className={`h-2 rounded-full transition-all duration-350 cursor-pointer ${
                    i === heroSlideIndex ? "w-6 bg-brand-purple" : "w-2 bg-white/15 hover:bg-white/30"
                  }`}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Section 2: Why Lianex? */}
      <section id="why-lianex" className="py-24 px-6 sm:px-12 max-w-7xl mx-auto text-center border-t border-white/5">
        <ScrollReveal>
          <span className="text-xs font-bold uppercase tracking-widest text-[#c8bbfd]">Platform Benefits</span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-white tracking-tight">Why Choose Lianex?</h2>
          <p className="mt-4 text-sm sm:text-base text-accent-grey max-w-xl mx-auto font-medium">
            Discover a smarter framework for network growth, insight management, and workflow automation.
          </p>
        </ScrollReveal>

        <div className="mt-16 grid sm:grid-cols-2 gap-8 text-left">
          
          {/* Card 1: AI Relationship Intelligence */}
          <ScrollReveal delay={0.1}>
            <div className="group relative rounded-3xl border border-white/10 bg-charcoal/30 p-6 md:p-8 flex flex-col gap-6 hover:border-brand-purple/20 transition-all duration-300 overflow-hidden shadow-xl">
              <div className="absolute top-0 right-0 w-[120px] h-[120px] bg-brand-purple/5 rounded-full blur-2xl pointer-events-none group-hover:bg-brand-purple/10 transition-all" />
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-white group-hover:text-brand-purple transition-colors">AI Relationship Intelligence</h3>
                <p className="text-xs font-semibold text-accent-grey leading-relaxed">
                  Automatically generates relationship summaries after conversations to capture critical context instantly.
                </p>
              </div>
              <DashboardMockup className="h-[200px] overflow-hidden" />
            </div>
          </ScrollReveal>

          {/* Card 2: Smart Follow-up Suggestions */}
          <ScrollReveal delay={0.2}>
            <div className="group relative rounded-3xl border border-white/10 bg-charcoal/30 p-6 md:p-8 flex flex-col gap-6 hover:border-brand-purple/20 transition-all duration-300 overflow-hidden shadow-xl">
              <div className="absolute top-0 right-0 w-[120px] h-[120px] bg-brand-purple/5 rounded-full blur-2xl pointer-events-none group-hover:bg-brand-purple/10 transition-all" />
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-white group-hover:text-brand-purple transition-colors">Smart Follow-up Suggestions</h3>
                <p className="text-xs font-semibold text-accent-grey leading-relaxed">
                  Generate personalized, context-aware follow-up messages using AI models to keep connections active.
                </p>
              </div>
              <InteractionsMockup className="h-[200px] overflow-hidden" />
            </div>
          </ScrollReveal>

          {/* Card 3: Smart Contact Management */}
          <ScrollReveal delay={0.3}>
            <div className="group relative rounded-3xl border border-white/10 bg-charcoal/30 p-6 md:p-8 flex flex-col gap-6 hover:border-brand-purple/20 transition-all duration-300 overflow-hidden shadow-xl">
              <div className="absolute top-0 right-0 w-[120px] h-[120px] bg-brand-purple/5 rounded-full blur-2xl pointer-events-none group-hover:bg-brand-purple/10 transition-all" />
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-white group-hover:text-brand-purple transition-colors">Smart Contact Management</h3>
                <p className="text-xs font-semibold text-accent-grey leading-relaxed">
                  Manage contacts with full search, category tagging, powerful filters, CSV import/export, and soft-delete recovery.
                </p>
              </div>
              <TrashMockup className="h-[200px] overflow-hidden" />
            </div>
          </ScrollReveal>

          {/* Card 4: Activity Timeline */}
          <ScrollReveal delay={0.4}>
            <div className="group relative rounded-3xl border border-white/10 bg-charcoal/30 p-6 md:p-8 flex flex-col gap-6 hover:border-brand-purple/20 transition-all duration-300 overflow-hidden shadow-xl">
              <div className="absolute top-0 right-0 w-[120px] h-[120px] bg-brand-purple/5 rounded-full blur-2xl pointer-events-none group-hover:bg-brand-purple/10 transition-all" />
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-white group-hover:text-brand-purple transition-colors">Activity Timeline</h3>
                <p className="text-xs font-semibold text-accent-grey leading-relaxed">
                  Track every conversation milestone, meeting, and soft reactivation action dynamically in one history feed.
                </p>
              </div>
              <ContactDetailsMockup className="h-[200px] overflow-hidden" />
            </div>
          </ScrollReveal>

        </div>
      </section>

      {/* Section 3: See Lianex in Action (Desktop Showcase) */}
      <section id="action-showcase" className="py-24 px-6 sm:px-12 max-w-7xl mx-auto text-center border-t border-white/5">
        <ScrollReveal>
          <span className="text-xs font-bold uppercase tracking-widest text-[#c8bbfd]">Interactive Preview</span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-white tracking-tight">Explore the Workspace</h2>
          <p className="mt-4 text-sm sm:text-base text-accent-grey max-w-xl mx-auto font-medium mb-12">
            Click through the dashboard panels below to see how Lianex organizes your relationship environment.
          </p>
        </ScrollReveal>

        <ScrollReveal>
          {/* Dashboard Tab mock layout */}
          <div className="rounded-3xl border border-white/10 bg-charcoal/40 overflow-hidden shadow-2xl backdrop-blur-md">
            
            {/* Browser Frame Bar */}
            <div className="border-b border-white/10 px-6 py-3 flex items-center justify-between bg-charcoal/60">
              <div className="flex gap-1.5">
                <span className="h-3 w-3 rounded-full bg-red-500/60" />
                <span className="h-3 w-3 rounded-full bg-yellow-500/60" />
                <span className="h-3 w-3 rounded-full bg-green-500/60" />
              </div>
              <div className="text-[10px] font-bold tracking-wider text-accent-grey bg-white/5 border border-white/5 rounded-full px-5 py-1 w-[260px] truncate select-none">
                app.lianex.crm/dashboard
              </div>
              <div className="w-6" />
            </div>

            {/* Content splits */}
            <div className="grid md:grid-cols-12 min-h-[480px]">
              
              {/* Sidebar Tabs */}
              <div className="md:col-span-3 border-r border-white/10 bg-matte-black/40 p-4 space-y-1.5 text-left">
                {[
                  { id: "dashboard", label: "Dashboard", icon: "M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" },
                  { id: "contacts", label: "Contacts & Profiles", icon: "M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" },
                  { id: "interactions", label: "Interactions Feed", icon: "M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155" },
                  { id: "details", label: "Contact Details Modal", icon: "M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" },
                  { id: "settings", label: "Integrations & Settings", icon: "M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveShowcaseTab(tab.id)}
                    className={`w-full group flex items-center gap-3 rounded-xl px-4 py-3 text-xs font-bold transition-all duration-200 cursor-pointer ${
                      activeShowcaseTab === tab.id 
                        ? "bg-brand-purple text-matte-black shadow-md shadow-brand-purple/10" 
                        : "text-accent-grey hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                      <path strokeLinecap="round" strokeLinejoin="round" d={tab.icon} />
                    </svg>
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>

              {/* Showcase Window Display */}
              <div className="md:col-span-9 p-6 bg-matte-black/20 flex items-center justify-center relative min-h-[400px]">
                <AnimatePresence mode="wait">
                  {activeShowcaseTab === "dashboard" && (
                    <motion.div
                      key="showcase-db"
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.97 }}
                      transition={{ duration: 0.3 }}
                      className="w-full"
                    >
                      <FullAppMockup className="w-full" />
                    </motion.div>
                  )}

                  {activeShowcaseTab === "contacts" && (
                    <motion.div
                      key="showcase-ct"
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.97 }}
                      transition={{ duration: 0.3 }}
                      className="w-full max-w-[500px]"
                    >
                      <AddContactMockup className="w-full" />
                    </motion.div>
                  )}

                  {activeShowcaseTab === "interactions" && (
                    <motion.div
                      key="showcase-ia"
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.97 }}
                      transition={{ duration: 0.3 }}
                      className="w-full max-w-[550px]"
                    >
                      <InteractionsMockup className="w-full" />
                    </motion.div>
                  )}

                  {activeShowcaseTab === "details" && (
                    <motion.div
                      key="showcase-det"
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.97 }}
                      transition={{ duration: 0.3 }}
                      className="w-full"
                    >
                      <ContactDetailsMockup className="w-full" />
                    </motion.div>
                  )}

                  {activeShowcaseTab === "settings" && (
                    <motion.div
                      key="showcase-st"
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.97 }}
                      transition={{ duration: 0.3 }}
                      className="w-full max-w-[580px] p-6 rounded-2xl border border-white/10 bg-charcoal/80 text-left space-y-6"
                    >
                      <div className="flex items-center gap-3 border-b border-white/5 pb-4">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5">
                          <svg className="h-4.5 w-4.5" viewBox="0 0 24 24">
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                          </svg>
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-white leading-none">Google Integration</h4>
                          <span className="text-[10px] text-accent-grey font-semibold">Automatic contacts synchronizations</span>
                        </div>
                        <span className="ml-auto inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-950/40 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400">
                          Connected
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-xs">
                        <div className="rounded-xl bg-white/[0.02] border border-white/5 p-3.5">
                          <span className="text-[10px] text-accent-grey uppercase font-bold tracking-wider">Sync Status</span>
                          <p className="mt-1 font-bold text-white">Contacts Synced</p>
                        </div>
                        <div className="rounded-xl bg-white/[0.02] border border-white/5 p-3.5">
                          <span className="text-[10px] text-accent-grey uppercase font-bold tracking-wider">Background sync</span>
                          <p className="mt-1 font-bold text-[#c8bbfd]">Active (Every 24h)</p>
                        </div>
                      </div>
                      <p className="text-[10px] text-accent-grey font-medium text-center">
                        Keep contacts in lockstep automatically using standard Google People API integrations.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

            </div>

          </div>
        </ScrollReveal>
      </section>

      {/* Section 4: How It Works */}
      <section id="how-it-works" className="py-24 px-6 sm:px-12 max-w-7xl mx-auto border-t border-white/5">
        <ScrollReveal className="text-center mb-16">
          <span className="text-xs font-bold uppercase tracking-widest text-[#c8bbfd]">Operations Pipeline</span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-white tracking-tight">How Lianex Works</h2>
          <p className="mt-4 text-sm sm:text-base text-accent-grey max-w-xl mx-auto font-medium">
            Go from disconnected spreadsheets to an automated intelligence system in three steps.
          </p>
        </ScrollReveal>

        <div className="grid md:grid-cols-3 gap-8 relative">
          
          {/* Connector Line for Desktop */}
          <div className="hidden md:block absolute top-[45px] left-[15%] right-[15%] h-0.5 bg-gradient-to-r from-brand-purple/40 via-white/5 to-brand-purple/40 z-0" />

          {/* Step 1 */}
          <ScrollReveal delay={0.1} className="relative z-10 space-y-6">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-brand-purple/20 bg-brand-purple/5 text-[#c8bbfd] font-black text-xl shadow-lg shadow-brand-purple/5 mx-auto md:mx-0">
              1
            </div>
            <div className="space-y-2 text-center md:text-left">
              <h3 className="text-lg font-bold text-white">Import Contacts</h3>
              <p className="text-xs font-semibold text-accent-grey leading-relaxed">
                Import existing professional relationships in seconds. Connect your Google account or upload standard CSV contact exports.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-charcoal/20 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="text-[10px] font-bold text-white uppercase tracking-wider">CSV Upload</span>
                <span className="text-[8px] text-brand-purple uppercase font-bold">Ready</span>
              </div>
              <div className="h-10 rounded-xl border border-dashed border-white/10 bg-white/[0.01] flex items-center justify-center text-[10px] text-accent-grey font-semibold">
                Drag & Drop contacts.csv
              </div>
            </div>
          </ScrollReveal>

          {/* Step 2 */}
          <ScrollReveal delay={0.2} className="relative z-10 space-y-6">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-brand-purple/20 bg-brand-purple/5 text-[#c8bbfd] font-black text-xl shadow-lg shadow-brand-purple/5 mx-auto md:mx-0">
              2
            </div>
            <div className="space-y-2 text-center md:text-left">
              <h3 className="text-lg font-bold text-white">Track Every Interaction</h3>
              <p className="text-xs font-semibold text-accent-grey leading-relaxed">
                Meetings, calls, emails and conversations become structured relationship intelligence. Log entries instantly via standard dialogs.
              </p>
            </div>
            <AddContactMockup className="scale-95" />
          </ScrollReveal>

          {/* Step 3 */}
          <ScrollReveal delay={0.3} className="relative z-10 space-y-6">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-brand-purple/20 bg-brand-purple/5 text-[#c8bbfd] font-black text-xl shadow-lg shadow-brand-purple/5 mx-auto md:mx-0">
              3
            </div>
            <div className="space-y-2 text-center md:text-left">
              <h3 className="text-lg font-bold text-white">AI Understands Relationships</h3>
              <p className="text-xs font-semibold text-accent-grey leading-relaxed">
                Lianex continuously builds relationship context so you always know the best next action, suggesting follow-up messages automatically.
              </p>
            </div>
            <InteractionsMockup className="scale-95" />
          </ScrollReveal>

        </div>
      </section>

      {/* Section 5: Bento Grid */}
      <section className="py-24 px-6 sm:px-12 max-w-7xl mx-auto border-t border-white/5">
        <ScrollReveal className="text-center mb-16">
          <span className="text-xs font-bold uppercase tracking-widest text-[#c8bbfd]">The Workspace Overview</span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-white tracking-tight">Everything in One Workspace</h2>
          <p className="mt-4 text-sm sm:text-base text-accent-grey max-w-xl mx-auto font-medium">
            Lianex wraps a powerful modular platform into a single unified desktop window.
          </p>
        </ScrollReveal>

        <div className="grid md:grid-cols-12 gap-6">
          
          {/* Dashboard (6 columns) */}
          <ScrollReveal delay={0.1} className="md:col-span-6">
            <div className="group relative rounded-3xl border border-white/10 bg-charcoal/40 p-6 md:p-8 flex flex-col gap-4 hover:border-brand-purple/20 hover:shadow-[0_0_25px_rgba(200,187,253,0.05)] transition-all duration-300 overflow-hidden">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white group-hover:text-[#c8bbfd] transition-colors">Executive Dashboard</h3>
                <p className="text-xs text-accent-grey font-medium">A high-level cockpit summarizing total contacts, actions needed, and health trends.</p>
              </div>
              <DashboardMockup className="h-[180px] overflow-hidden" />
            </div>
          </ScrollReveal>

          {/* Contacts (6 columns) */}
          <ScrollReveal delay={0.2} className="md:col-span-6">
            <div className="group relative rounded-3xl border border-white/10 bg-charcoal/40 p-6 md:p-8 flex flex-col gap-4 hover:border-brand-purple/20 hover:shadow-[0_0_25px_rgba(200,187,253,0.05)] transition-all duration-300 overflow-hidden">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white group-hover:text-[#c8bbfd] transition-colors">Contacts Directory</h3>
                <p className="text-xs text-accent-grey font-medium">Add, browse, and organize your network utilizing powerful categorization models.</p>
              </div>
              <AddContactMockup className="scale-[0.8] origin-top h-[180px] overflow-hidden" />
            </div>
          </ScrollReveal>

          {/* Interactions (4 columns) */}
          <ScrollReveal delay={0.3} className="md:col-span-4">
            <div className="group relative rounded-3xl border border-white/10 bg-charcoal/40 p-6 md:p-8 flex flex-col gap-4 hover:border-brand-purple/20 hover:shadow-[0_0_25px_rgba(200,187,253,0.05)] transition-all duration-300 overflow-hidden">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white group-hover:text-[#c8bbfd] transition-colors">Interactions Hub</h3>
                <p className="text-xs text-accent-grey font-medium">Log meetings and calls to build a secure interaction registry.</p>
              </div>
              <InteractionsMockup className="scale-[0.8] origin-top h-[140px] overflow-hidden" />
            </div>
          </ScrollReveal>

          {/* Trash (4 columns) */}
          <ScrollReveal delay={0.4} className="md:col-span-4">
            <div className="group relative rounded-3xl border border-white/10 bg-charcoal/40 p-6 md:p-8 flex flex-col gap-4 hover:border-brand-purple/20 hover:shadow-[0_0_25px_rgba(200,187,253,0.05)] transition-all duration-300 overflow-hidden">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white group-hover:text-[#c8bbfd] transition-colors">Soft Delete Recovery</h3>
                <p className="text-xs text-accent-grey font-medium">Safely delete contacts with a 30-day window to restore items instantly.</p>
              </div>
              <TrashMockup className="scale-[0.8] origin-top h-[140px] overflow-hidden" />
            </div>
          </ScrollReveal>

          {/* Settings (4 columns) */}
          <ScrollReveal delay={0.5} className="md:col-span-4">
            <div className="group relative rounded-3xl border border-white/10 bg-charcoal/40 p-6 md:p-8 flex flex-col gap-4 hover:border-brand-purple/20 hover:shadow-[0_0_25px_rgba(200,187,253,0.05)] transition-all duration-300 overflow-hidden justify-between">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white group-hover:text-[#c8bbfd] transition-colors">Google Integration</h3>
                <p className="text-xs text-accent-grey font-medium">Configure profile particulars, sync parameters, and integrations.</p>
              </div>
              <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3 text-xs flex items-center justify-between mt-2">
                <span className="font-bold text-white">Google Integration</span>
                <span className="text-[10px] text-emerald-400 font-extrabold uppercase">Connected</span>
              </div>
            </div>
          </ScrollReveal>

        </div>
      </section>

      {/* Section 6: Built for Modern Professionals */}
      <section className="py-24 px-6 sm:px-12 max-w-7xl mx-auto border-t border-white/5 text-center">
        <ScrollReveal>
          <span className="text-xs font-bold uppercase tracking-widest text-[#c8bbfd]">Audience Alignment</span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-white tracking-tight">Built for Modern Professionals</h2>
          <p className="mt-4 text-sm sm:text-base text-accent-grey max-w-xl mx-auto font-medium">
            Lianex aligns relationship management workflows for network-driven professions.
          </p>
        </ScrollReveal>

        <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-5 gap-6 text-left">
          {[
            { title: "Founders", desc: "Track investor updates, advisor check-ins, and key hire candidates systematically." },
            { title: "Recruiters", desc: "Build secure databases of elite talent, track touchpoints, and reactivate dormant leads." },
            { title: "Investors", desc: "Manage founders pipelines, log pitch interactions, and sync co-investor touchpoints." },
            { title: "Sales Teams", desc: "Log prospect chats, generate summary notes, and coordinate follow-up alerts." },
            { title: "Business Dev", desc: "Keep strategic partner pipelines organized and maintain long-term communication health." }
          ].map((prof, i) => (
            <ScrollReveal key={prof.title} delay={i * 0.08}>
              <div className="group rounded-2xl border border-white/5 bg-charcoal/20 p-6 flex flex-col justify-between h-full hover:border-brand-purple/20 hover:bg-charcoal/30 transition-all duration-200">
                <div className="space-y-3">
                  <h3 className="font-bold text-white text-base group-hover:text-[#c8bbfd] transition-colors">{prof.title}</h3>
                  <p className="text-xs text-accent-grey leading-relaxed font-semibold">{prof.desc}</p>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Section 7: Intelligent Features */}
      <section className="py-24 px-6 sm:px-12 max-w-7xl mx-auto border-t border-white/5 text-center">
        <ScrollReveal>
          <span className="text-xs font-bold uppercase tracking-widest text-[#c8bbfd]">Detailed Capabilities</span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-white tracking-tight">Platform Core Features</h2>
        </ScrollReveal>

        <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
          {[
            { title: "Relationship Scoring", desc: "AI-calculated status score reflecting communication frequency and freshness." },
            { title: "Google Contacts Sync", desc: "Dual-sync with Google People API to keep phone and workspace contacts synchronized." },
            { title: "AI Summaries", desc: "Automatic extraction of critical meeting topics using Google Gemini models." },
            { title: "AI Follow-up Suggestions", desc: "Draft customized follow-up emails based on preceding interaction context." },
            { title: "CSV Import / Export", desc: "Zero lock-in. Migrate spreadsheets in or export data to standard CSVs." },
            { title: "Soft Delete Recovery", desc: "Safeguard against accidents. Keep deleted contacts restorable for 30 days." },
            { title: "Weekly Reports", desc: "Receive email updates tracking relationship scores, touchpoints, and alerts." },
            { title: "Celery Automation", desc: "Robust background queue system handling imports and summaries async." }
          ].map((feat, i) => (
            <ScrollReveal key={feat.title} delay={i * 0.05}>
              <div className="rounded-2xl border border-white/5 bg-charcoal/30 p-5 space-y-2 hover:border-brand-purple/10 transition-colors">
                <div className="h-8 w-8 rounded-lg bg-brand-purple/5 flex items-center justify-center text-[#c8bbfd]">
                  <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="font-bold text-white text-sm">{feat.title}</h3>
                <p className="text-xs text-accent-grey leading-relaxed font-medium">{feat.desc}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Section 8: Statistics */}
      <section className="py-20 bg-charcoal/20 border-y border-white/5 text-center">
        <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-12 px-6">
          {[
            { value: "10K+", label: "Relationships Managed" },
            { value: "500K+", label: "Interactions Logged" },
            { value: "98%", label: "AI Accuracy" },
            { value: "24/7", label: "Background Automation" }
          ].map((stat, i) => (
            <div key={stat.label} className="space-y-2 select-none">
              <p className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
                <AnimatedCounter value={stat.value} />
              </p>
              <p className="text-xs font-bold uppercase tracking-wider text-accent-grey">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 px-6 sm:px-12 max-w-5xl mx-auto text-center">
        <ScrollReveal className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-charcoal/90 via-charcoal/80 to-[#141418] p-10 md:p-16 shadow-2xl flex flex-col items-center gap-8">
          
          {/* Ambient soft purple glow */}
          <div className="pointer-events-none absolute inset-0 bg-radial-gradient from-brand-purple/10 via-transparent to-transparent opacity-60" />
          
          <div className="relative z-10 space-y-4 max-w-2xl">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-tight">
              Start Building Better Professional Relationships Today.
            </h2>
            <p className="text-sm text-accent-grey font-medium leading-relaxed">
              Join founders, investors, and BD leads utilizing Lianex to keep their network active, summarized, and responsive.
            </p>
          </div>

          <div className="relative z-10 flex items-center gap-4">
            <Link to="/register" className="inline-flex items-center justify-center rounded-full bg-brand-purple hover:bg-brand-purple-hover text-matte-black font-bold text-sm px-8 py-3.5 shadow-xl shadow-brand-purple/20 transition-all duration-200 active:scale-[0.97]">
              Get Started
            </Link>
            <Link to="/login" className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 hover:bg-white/10 text-white font-bold text-sm px-7 py-3.5 backdrop-blur-md transition-all duration-200 active:scale-[0.97]">
              Login
            </Link>
          </div>
        </ScrollReveal>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-matte-black/60 py-16 px-6 sm:px-12">
        <div className="max-w-7xl mx-auto grid md:grid-cols-12 gap-12">
          
          {/* Column 1: Brand */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5">
                <svg className="h-4.5 w-4.5 text-[#c8bbfd]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
                </svg>
              </div>
              <span className="text-lg font-bold text-white tracking-tight">Lianex</span>
            </div>
            <p className="text-xs text-accent-grey leading-relaxed font-semibold max-w-sm">
              Lianex is a premium, open-architecture AI-powered Relationship Intelligence CRM designed for builders, investors, and modern professionals.
            </p>
          </div>

          {/* Column 2: Links */}
          <div className="md:col-span-3 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Product</h4>
            <ul className="space-y-2 text-xs font-semibold text-accent-grey">
              <li><button onClick={() => scrollToSection("why-lianex")} className="hover:text-white transition-colors cursor-pointer">Features</button></li>
              <li><button onClick={() => scrollToSection("how-it-works")} className="hover:text-white transition-colors cursor-pointer">How It Works</button></li>
              <li><Link to="/login" className="hover:text-white transition-colors">Login</Link></li>
              <li><a href="https://github.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">GitHub</a></li>
            </ul>
          </div>

          {/* Column 3: Stack info */}
          <div className="md:col-span-4 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Core Technology Stack</h4>
            <div className="flex flex-wrap gap-2">
              {["Django", "DRF", "React", "Redis", "Celery", "Docker", "Google Gemini", "Google People API"].map((tech) => (
                <span key={tech} className="inline-block rounded-md border border-white/5 bg-white/[0.02] px-2.5 py-1 text-[10px] text-accent-grey font-bold">
                  {tech}
                </span>
              ))}
            </div>
          </div>

        </div>

        <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-accent-grey/50">
          <span>&copy; 2026 Lianex. All rights reserved.</span>
          <span className="flex gap-4">
            <span>Enterprise-Grade Security</span>
            <span>Zero Data Lock-in</span>
          </span>
        </div>
      </footer>

    </div>
  );
}

export default Landing;
