import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useGoogleLogin } from "@react-oauth/google";

import api from "../services/api";
import { AuthContext } from "../context/AuthContext";

const features = [
  {
    title: "AI-powered relationship insights",
    description:
      "Surface high-value connections and engagement opportunities automatically.",
    icon: (
      <svg
        className="h-5 w-5 text-brand-purple"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
        />
      </svg>
    ),
  },
  {
    title: "Smart follow-up reminders",
    description:
      "Never let an important relationship go dormant. Get nudges before it's too late.",
    icon: (
      <svg
        className="h-5 w-5 text-brand-purple"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"
        />
      </svg>
    ),
  },
  {
    title: "Google Contacts sync",
    description:
      "Import and sync your entire professional network in seconds.",
    icon: (
      <svg
        className="h-5 w-5 text-brand-purple"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
        />
      </svg>
    ),
  },
];

// Password strength checker
const checkPasswordStrength = (pwd) => {
  if (!pwd) return null;
  if (pwd.length < 6) return "weak";
  if (pwd.length < 10) return "fair";
  if (/[A-Z]/.test(pwd) && /[0-9]/.test(pwd) && pwd.length >= 10) return "strong";
  return "fair";
};

const STRENGTH_META = {
  weak:   { label: "Weak",   color: "bg-red-500",    text: "text-red-400" },
  fair:   { label: "Fair",   color: "bg-amber-500",  text: "text-amber-400" },
  strong: { label: "Strong", color: "bg-emerald-500", text: "text-emerald-400" },
};

function Register() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const strength = checkPasswordStrength(password);
  const strengthMeta = strength ? STRENGTH_META[strength] : null;

  // Inline field validation
  const validate = () => {
    const errors = {};
    if (!fullName.trim()) errors.fullName = "Full name is required.";
    if (!email.trim()) errors.email = "Email address is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      errors.email = "Please enter a valid email address.";
    if (!password) errors.password = "Password is required.";
    else if (password.length < 6) errors.password = "Password must be at least 6 characters.";
    if (!confirmPassword) errors.confirmPassword = "Please confirm your password.";
    else if (password !== confirmPassword)
      errors.confirmPassword = "Passwords do not match.";
    return errors;
  };

  // Standard Registration
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    setLoading(true);

    try {
      const response = await api.post("auth/register/", {
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
      });

      // Auto-login after successful registration — pass name+email atomically
      const registeredName = response.data.full_name || fullName.trim();
      const registeredEmail = response.data.email || email.trim().toLowerCase();
      login(response.data.access, response.data.refresh, registeredName, registeredEmail);

      // Initialize Google state for this new user's own email
      localStorage.setItem(
        "google_integration_state",
        JSON.stringify({
          isConnected: true,
          googleEmail: registeredEmail,
          lastSynced: "-",
        })
      );

      navigate("/dashboard");
    } catch (error) {
      console.error("Registration failed:", error);
      if (error.response?.data?.email) {
        const emailErr = error.response.data.email;
        setFieldErrors({ email: Array.isArray(emailErr) ? emailErr[0] : emailErr });
      } else if (error.response?.data?.detail) {
        setErrorMessage(error.response.data.detail);
      } else {
        setErrorMessage("Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Google Registration (same OAuth flow as Login)
  const triggerGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setErrorMessage("");
      setGoogleLoading(true);

      try {
        let googleEmail = "admin.google@relationshipcrm.com";
        let googleName = "Google User";
        try {
          const userInfoRes = await axios.get(
            "https://www.googleapis.com/oauth2/v3/userinfo",
            {
              headers: {
                Authorization: `Bearer ${tokenResponse.access_token}`,
              },
            }
          );
          if (userInfoRes.data?.email) googleEmail = userInfoRes.data.email;
          if (userInfoRes.data?.name) googleName = userInfoRes.data.name;
        } catch (e) {
          console.log("Unable to fetch Google userinfo:", e);
        }

        // POST to backend — creates user if not exists (handled by GoogleAuthService)
        const response = await api.post("auth/google/", {
          id_token: tokenResponse.id_token || tokenResponse.access_token,
          access_token: tokenResponse.access_token,
        });

        login(response.data.access, response.data.refresh, googleName, googleEmail);

        // Persist Google Integration state for Settings page
        localStorage.setItem(
          "google_integration_state",
          JSON.stringify({
            isConnected: true,
            googleEmail,
            lastSynced: "-",
          })
        );

        navigate("/dashboard");
      } catch (error) {
        console.error("Google registration failed:", error);
        if (error.response?.status === 401) {
          setErrorMessage("Google authentication failed. Please try again.");
        } else {
          setErrorMessage("Unable to connect to Google. Please try again.");
        }
      } finally {
        setGoogleLoading(false);
      }
    },
    onError: (errorResponse) => {
      console.error("Google OAuth error:", errorResponse);
      setErrorMessage("Google Sign In was cancelled or encountered an error.");
      setGoogleLoading(false);
    },
    scope: "openid email profile https://www.googleapis.com/auth/contacts.readonly",
  });

  const handleGoogleClick = () => {
    setErrorMessage("");
    setFieldErrors({});
    setGoogleLoading(true);
    triggerGoogleLogin();
  };

  return (
    <div className="relative min-h-screen bg-matte-black bg-grid-blocks">
      {/* Background Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-[500px] w-[500px] rounded-full bg-brand-purple/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 h-[450px] w-[450px] rounded-full bg-brand-purple/10 blur-3xl"
      />

      <div className="relative mx-auto grid min-h-screen max-w-7xl lg:grid-cols-2">
        {/* Left Column: Feature Highlights */}
        <section className="hidden flex-col justify-center px-12 py-16 lg:flex xl:px-20">
          <h1 className="max-w-lg text-4xl leading-tight font-bold tracking-tight text-white xl:text-5xl">
            Start building{" "}
            <span className="text-gradient-purple">
              stronger relationships.
            </span>
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-accent-grey font-medium">
            Join thousands of executives and professionals who use Relationship
            Intelligence CRM to manage contacts, track engagement, and unlock
            their full network potential.
          </p>

          <ul className="mt-12 space-y-8">
            {features.map((feature) => (
              <li key={feature.title} className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-charcoal/80 shadow-md backdrop-blur-md">
                  {feature.icon}
                </div>
                <div>
                  <p className="font-semibold text-white">{feature.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-accent-grey font-medium">
                    {feature.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <p className="mt-16 text-xs font-semibold uppercase tracking-wider text-accent-grey/70">
            Enterprise-grade CRM built for relationship intelligence.
          </p>
        </section>

        {/* Right Column: Register Card */}
        <section className="flex items-center justify-center px-6 py-12 sm:px-10">
          <div className="w-full max-w-[420px] rounded-3xl border border-white/10 bg-charcoal/80 p-8 shadow-2xl backdrop-blur-xl sm:p-10">
            {/* Brand Header */}
            <div className="mb-8 text-center">
              <div className="mb-5 flex items-center justify-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 shadow-md">
                  <svg
                    className="h-5 w-5 text-brand-purple"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244"
                    />
                  </svg>
                </div>
                <span className="text-lg font-extrabold text-white tracking-tight">
                  Relationship Intelligence CRM
                </span>
              </div>
              <p className="text-sm font-medium text-accent-grey">
                Create your free account.
              </p>
            </div>

            {/* Global Error Banner */}
            {errorMessage && (
              <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-950/40 p-3.5 text-center text-xs font-semibold text-red-400">
                {errorMessage}
              </div>
            )}

            {/* Registration Form */}
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Full Name */}
              <div>
                <label
                  htmlFor="fullName"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-accent-grey"
                >
                  Full Name
                </label>
                <input
                  id="fullName"
                  type="text"
                  placeholder="Jane Doe"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: "" }));
                  }}
                  className={`w-full rounded-2xl border bg-dark-grey/90 px-5 py-3 text-sm text-white placeholder-accent-grey/50 outline-none transition-all duration-200 focus:ring-1 ${
                    fieldErrors.fullName
                      ? "border-red-500/50 focus:border-red-500/60 focus:ring-red-500/20"
                      : "border-white/10 focus:border-brand-purple/40 focus:ring-brand-purple/20"
                  }`}
                  autoComplete="name"
                />
                {fieldErrors.fullName && (
                  <p className="mt-1.5 text-xs font-semibold text-red-400">{fieldErrors.fullName}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-accent-grey"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="jane@company.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: "" }));
                  }}
                  className={`w-full rounded-2xl border bg-dark-grey/90 px-5 py-3 text-sm text-white placeholder-accent-grey/50 outline-none transition-all duration-200 focus:ring-1 ${
                    fieldErrors.email
                      ? "border-red-500/50 focus:border-red-500/60 focus:ring-red-500/20"
                      : "border-white/10 focus:border-brand-purple/40 focus:ring-brand-purple/20"
                  }`}
                  autoComplete="email"
                />
                {fieldErrors.email && (
                  <p className="mt-1.5 text-xs font-semibold text-red-400">{fieldErrors.email}</p>
                )}
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-accent-grey"
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  placeholder="Min. 6 characters"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: "" }));
                  }}
                  className={`w-full rounded-2xl border bg-dark-grey/90 px-5 py-3 text-sm text-white placeholder-accent-grey/50 outline-none transition-all duration-200 focus:ring-1 ${
                    fieldErrors.password
                      ? "border-red-500/50 focus:border-red-500/60 focus:ring-red-500/20"
                      : "border-white/10 focus:border-brand-purple/40 focus:ring-brand-purple/20"
                  }`}
                  autoComplete="new-password"
                />
                {/* Password Strength Indicator */}
                {password && strengthMeta && (
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex gap-1">
                      {["weak", "fair", "strong"].map((lvl, i) => (
                        <div
                          key={lvl}
                          className={`h-1 w-8 rounded-full transition-all duration-300 ${
                            ["weak", "fair", "strong"].indexOf(strength) >= i
                              ? strengthMeta.color
                              : "bg-white/10"
                          }`}
                        />
                      ))}
                    </div>
                    <span className={`text-xs font-semibold ${strengthMeta.text}`}>
                      {strengthMeta.label}
                    </span>
                  </div>
                )}
                {fieldErrors.password && (
                  <p className="mt-1.5 text-xs font-semibold text-red-400">{fieldErrors.password}</p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-accent-grey"
                >
                  Confirm Password
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (fieldErrors.confirmPassword)
                      setFieldErrors((p) => ({ ...p, confirmPassword: "" }));
                  }}
                  className={`w-full rounded-2xl border bg-dark-grey/90 px-5 py-3 text-sm text-white placeholder-accent-grey/50 outline-none transition-all duration-200 focus:ring-1 ${
                    fieldErrors.confirmPassword
                      ? "border-red-500/50 focus:border-red-500/60 focus:ring-red-500/20"
                      : confirmPassword && password === confirmPassword
                      ? "border-emerald-500/40 focus:border-emerald-500/50 focus:ring-emerald-500/20"
                      : "border-white/10 focus:border-brand-purple/40 focus:ring-brand-purple/20"
                  }`}
                  autoComplete="new-password"
                />
                {fieldErrors.confirmPassword && (
                  <p className="mt-1.5 text-xs font-semibold text-red-400">{fieldErrors.confirmPassword}</p>
                )}
                {/* Match success indicator */}
                {confirmPassword && password === confirmPassword && !fieldErrors.confirmPassword && (
                  <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-emerald-400">
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                    Passwords match
                  </p>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading || googleLoading}
                className="mt-2 w-full rounded-full bg-brand-purple px-5 py-3 text-sm font-bold text-matte-black shadow-lg shadow-brand-purple/20 transition-all duration-200 hover:bg-brand-purple-hover active:scale-[0.98] disabled:opacity-50 cursor-pointer"
              >
                {loading ? "Creating account..." : "Create Account"}
              </button>
            </form>

            {/* Divider */}
            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-xs font-semibold uppercase tracking-widest text-accent-grey/60">or</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            {/* Google Button */}
            <button
              type="button"
              disabled={loading || googleLoading}
              onClick={handleGoogleClick}
              className="flex w-full items-center justify-center gap-3 rounded-full bg-white px-5 py-3 text-sm font-bold text-matte-black shadow-lg transition-all duration-200 hover:bg-white/90 active:scale-[0.98] disabled:opacity-50 cursor-pointer"
              aria-label="Continue with Google"
            >
              {googleLoading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-matte-black border-t-transparent" />
                  Signing up with Google...
                </>
              ) : (
                <>
                  <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  Continue with Google
                </>
              )}
            </button>

            {/* Helper Text */}
            <p className="mt-5 text-center text-xs font-medium text-accent-grey/70 leading-relaxed">
              Start building stronger professional relationships with AI-powered insights.
            </p>

            {/* Sign In Link */}
            <p className="mt-4 text-center text-sm font-medium text-accent-grey">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-bold text-brand-purple transition-colors duration-200 hover:text-brand-purple-hover"
              >
                Sign In
              </Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Register;