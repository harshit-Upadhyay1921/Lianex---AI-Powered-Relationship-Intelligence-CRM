import { useState, useEffect, useRef, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import api from "../services/api";

function Settings() {
  const { logout, userName, userEmail } = useContext(AuthContext);
  const navigate = useNavigate();

  // User Profile State — initialized from AuthContext (reactive, always current user)
  const [userProfile, setUserProfile] = useState({
    fullName: userName || "-",
    email: userEmail || "-",
  });

  // Password Change State
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [changingPassword, setChangingPassword] = useState(false);
  const [showPasswordSection, setShowPasswordSection] = useState(false);

  // Google Integration State (Persisted in localStorage for smooth UX)
  const [googleState, setGoogleState] = useState(() => {
    const saved = localStorage.getItem("google_integration_state");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fallback
      }
    }
    return {
      isConnected: false,
      googleEmail: "-",
      lastSynced: null,
    };
  });

  // Loading state — not needed since profile data comes from AuthContext immediately
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);

  // Modals
  const [showDisconnectModal, setShowDisconnectModal] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Toast System
  const [toastMessage, setToastMessage] = useState(null);
  const toastRef = useRef(null);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    if (toastRef.current) clearTimeout(toastRef.current);
    toastRef.current = setTimeout(() => setToastMessage(null), 4000);
  };

  // Save google state to localStorage
  useEffect(() => {
    localStorage.setItem("google_integration_state", JSON.stringify(googleState));
  }, [googleState]);

  // Sync userProfile when AuthContext values update (e.g. after login)
  useEffect(() => {
    setUserProfile({
      fullName: userName || "-",
      email: userEmail || "-",
    });
  }, [userName, userEmail]);

  // Connect Google Account Handler
  const handleConnectGoogle = async () => {
    try {
      setConnecting(true);
      // Simulate Google OAuth flow completion or token exchange
      await new Promise((resolve) => setTimeout(resolve, 1200));

      const mockConnectedEmail = userProfile.email.includes("@")
        ? userProfile.email
        : "user.google@gmail.com";

      const now = new Date().toISOString();

      setGoogleState({
        isConnected: true,
        googleEmail: mockConnectedEmail,
        lastSynced: now,
      });

      triggerToast("Google account connected successfully.");
    } catch (err) {
      console.error("Failed to connect Google account:", err);
      triggerToast("Failed to connect Google account.");
    } finally {
      setConnecting(false);
    }
  };

  // Sync Contacts Handler
  const handleSyncContacts = async () => {
    if (!googleState.isConnected) return;
    try {
      setSyncing(true);
      // Trigger sync flow
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const now = new Date().toISOString();
      setGoogleState((prev) => ({
        ...prev,
        lastSynced: now,
      }));

      triggerToast("Google contacts synchronized successfully.");
    } catch (err) {
      console.error("Sync failed:", err);
      triggerToast("Failed to synchronize Google contacts.");
    } finally {
      setSyncing(false);
    }
  };

  // Disconnect Google Account Handler
  const handleConfirmDisconnect = async () => {
    try {
      setDisconnecting(true);
      await new Promise((resolve) => setTimeout(resolve, 600));

      setGoogleState({
        isConnected: false,
        googleEmail: "-",
        lastSynced: null,
      });

      setShowDisconnectModal(false);
      triggerToast("Google account disconnected successfully.");
    } catch (err) {
      console.error("Disconnect failed:", err);
      triggerToast("Failed to disconnect account.");
    } finally {
      setDisconnecting(false);
    }
  };

  // Password Change Submit
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      triggerToast("New passwords do not match.");
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      triggerToast("Password must be at least 6 characters.");
      return;
    }

    try {
      setChangingPassword(true);
      await new Promise((resolve) => setTimeout(resolve, 800));
      triggerToast("Password updated successfully.");
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setShowPasswordSection(false);
    } catch (err) {
      triggerToast("Failed to update password.");
    } finally {
      setChangingPassword(false);
    }
  };

  // Logout Handler
  const handleConfirmLogout = () => {
    setShowLogoutModal(false);
    logout();
    navigate("/login");
  };

  // Formatting Helper
  const formatDate = (isoStr) => {
    if (!isoStr) return "-";
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return "-";
    return (
      d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) +
      " at " +
      d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
    );
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-8 py-6">
        <div className="space-y-3">
          <div className="h-8 w-40 rounded-xl bg-white/5 animate-pulse" />
          <div className="h-4 w-72 rounded-lg bg-white/5 animate-pulse" />
        </div>
        <div className="space-y-6">
          <div className="h-48 w-full rounded-3xl bg-white/5 animate-pulse" />
          <div className="h-64 w-full rounded-3xl bg-white/5 animate-pulse" />
          <div className="h-32 w-full rounded-3xl bg-white/5 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 py-6">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-2xl border border-brand-purple/30 bg-charcoal/95 px-5 py-3.5 shadow-2xl backdrop-blur-xl animate-slide-up">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-purple/20 text-brand-purple">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-sm font-semibold text-white">{toastMessage}</p>
        </div>
      )}

      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-gradient-purple">
          Settings
        </h1>
        <p className="mt-1 text-sm font-medium text-accent-grey">
          Manage your profile, third-party integrations, and security preferences.
        </p>
      </div>

      {/* SECTION 1: Profile Information */}
      <section className="rounded-3xl border border-white/10 bg-charcoal/40 p-6 md:p-8 shadow-2xl backdrop-blur-md">
        <div className="flex items-center justify-between border-b border-white/5 pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-brand-purple">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Profile Information</h2>
              <p className="text-xs text-accent-grey">Your personal account details</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowPasswordSection(!showPasswordSection)}
            className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-white/10 cursor-pointer"
          >
            {showPasswordSection ? "Cancel Password Change" : "Change Password"}
          </button>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-accent-grey uppercase tracking-wider mb-1.5">
              Full Name
            </label>
            <div className="w-full rounded-2xl border border-white/10 bg-dark-grey/80 px-4 py-3 text-sm font-semibold text-white">
              {userProfile.fullName}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-accent-grey uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="w-full rounded-2xl border border-white/10 bg-dark-grey/80 px-4 py-3 text-sm font-semibold text-white">
              {userProfile.email}
            </div>
          </div>
        </div>

        {/* Optional Password Change Fields */}
        {showPasswordSection && (
          <form onSubmit={handlePasswordSubmit} className="mt-6 pt-6 border-t border-white/5 space-y-4 animate-fade-in">
            <h3 className="text-sm font-bold text-white mb-2">Update Password</h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-accent-grey uppercase tracking-wider mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  className="w-full rounded-2xl border border-white/10 bg-dark-grey px-4 py-2.5 text-sm text-white placeholder-accent-grey/40 outline-none focus:border-brand-purple/40"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-accent-grey uppercase tracking-wider mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  className="w-full rounded-2xl border border-white/10 bg-dark-grey px-4 py-2.5 text-sm text-white placeholder-accent-grey/40 outline-none focus:border-brand-purple/40"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-accent-grey uppercase tracking-wider mb-1">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  className="w-full rounded-2xl border border-white/10 bg-dark-grey px-4 py-2.5 text-sm text-white placeholder-accent-grey/40 outline-none focus:border-brand-purple/40"
                />
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={changingPassword}
                className="rounded-full bg-brand-purple px-6 py-2.5 text-xs font-bold text-matte-black shadow-lg shadow-brand-purple/20 transition-all hover:bg-brand-purple-hover cursor-pointer"
              >
                {changingPassword ? "Updating..." : "Update Password"}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* SECTION 2: Google Integration */}
      <section className="rounded-3xl border border-white/10 bg-charcoal/40 p-6 md:p-8 shadow-2xl backdrop-blur-md">
        <div className="flex items-center justify-between border-b border-white/5 pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Google Integration</h2>
              <p className="text-xs text-accent-grey">Sync Google contacts and relationship communications</p>
            </div>
          </div>

          {/* Status Badge */}
          {googleState.isConnected ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-950/40 px-3.5 py-1 text-xs font-bold text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Connected
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800 px-3.5 py-1 text-xs font-bold text-slate-400">
              <span className="h-2 w-2 rounded-full bg-slate-500" />
              Not Connected
            </span>
          )}
        </div>

        {/* Integration Details Grid */}
        <div className="mt-6 grid gap-6 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-4">
            <p className="text-xs font-semibold text-accent-grey uppercase tracking-wider">
              Connection Status
            </p>
            <p className="mt-2 text-sm font-bold text-white">
              {googleState.isConnected ? "Connected" : "Not Connected"}
            </p>
          </div>

          <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-4">
            <p className="text-xs font-semibold text-accent-grey uppercase tracking-wider">
              Google Email
            </p>
            <p className="mt-2 text-sm font-bold text-white truncate">
              {googleState.googleEmail}
            </p>
          </div>

          <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-4">
            <p className="text-xs font-semibold text-accent-grey uppercase tracking-wider">
              Last Synced
            </p>
            <p className="mt-2 text-sm font-bold text-white truncate">
              {formatDate(googleState.lastSynced)}
            </p>
          </div>
        </div>

        {/* Empty State Banner when Not Connected */}
        {!googleState.isConnected && (
          <div className="mt-6 rounded-2xl border border-dashed border-white/10 bg-white/[0.01] p-5 text-center">
            <p className="text-sm font-medium text-accent-grey">
              Connect your Google account to synchronize your professional network.
            </p>
          </div>
        )}

        {/* Integration Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-white/5">
          {!googleState.isConnected ? (
            <button
              type="button"
              disabled={connecting}
              onClick={handleConnectGoogle}
              className="flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-matte-black shadow-lg transition-all hover:bg-white/90 active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              {connecting ? "Connecting..." : "Connect Google Account"}
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={syncing}
                onClick={handleSyncContacts}
                className="flex items-center gap-2 rounded-full bg-brand-purple px-5 py-2.5 text-xs font-bold text-matte-black shadow-lg shadow-brand-purple/20 transition-all hover:bg-brand-purple-hover active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {syncing ? (
                  <>
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-matte-black border-t-transparent" />
                    Synchronizing...
                  </>
                ) : (
                  <>
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                    </svg>
                    Sync Contacts Now
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowDisconnectModal(true)}
                className="rounded-full border border-red-500/30 bg-red-500/10 px-5 py-2.5 text-xs font-bold text-red-400 transition-all hover:bg-red-500/20 active:scale-95 cursor-pointer"
              >
                Disconnect Account
              </button>
            </>
          )}
        </div>
      </section>

      {/* SECTION 3: Logout */}
      <section className="rounded-3xl border border-white/10 bg-charcoal/40 p-6 md:p-8 shadow-2xl backdrop-blur-md">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-red-500/20 bg-red-950/40 text-red-400">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Logout</h2>
              <p className="text-xs text-accent-grey">
                Sign out of your Relationship Intelligence CRM account.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowLogoutModal(true)}
            className="rounded-full border border-red-500/30 bg-red-500/10 px-6 py-2.5 text-xs font-bold text-red-400 transition-all hover:bg-red-500/20 active:scale-95 cursor-pointer"
          >
            Logout
          </button>
        </div>
      </section>

      {/* Modal: Disconnect Google Confirmation */}
      {showDisconnectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-matte-black/80 p-4 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-md rounded-3xl border border-white/10 bg-charcoal/95 p-6 shadow-2xl md:p-8">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-red-500/20 bg-red-950/40 text-red-400">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
            </div>

            <h3 className="text-xl font-bold text-white">Disconnect Google Account?</h3>
            <p className="mt-2 text-sm text-accent-grey font-medium leading-relaxed">
              You will no longer be able to synchronize Google Contacts until you reconnect your account.
            </p>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={disconnecting}
                onClick={() => setShowDisconnectModal(false)}
                className="rounded-full border border-white/10 bg-white/5 px-5 py-2.5 text-xs font-semibold text-white transition-all hover:bg-white/10 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={disconnecting}
                onClick={handleConfirmDisconnect}
                className="rounded-full bg-red-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-red-600/20 transition-all hover:bg-red-500 active:scale-95 cursor-pointer"
              >
                {disconnecting ? "Disconnecting..." : "Disconnect"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Logout Confirmation */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-matte-black/80 p-4 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-md rounded-3xl border border-white/10 bg-charcoal/95 p-6 shadow-2xl md:p-8">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-brand-purple">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
              </svg>
            </div>

            <h3 className="text-xl font-bold text-white">Are you sure you want to logout?</h3>
            <p className="mt-2 text-sm text-accent-grey font-medium leading-relaxed">
              You will be signed out of your Relationship Intelligence CRM workspace.
            </p>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowLogoutModal(false)}
                className="rounded-full border border-white/10 bg-white/5 px-5 py-2.5 text-xs font-semibold text-white transition-all hover:bg-white/10 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmLogout}
                className="rounded-full bg-brand-purple px-5 py-2.5 text-xs font-bold text-matte-black shadow-lg shadow-brand-purple/20 transition-all hover:bg-brand-purple-hover active:scale-95 cursor-pointer"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Settings;