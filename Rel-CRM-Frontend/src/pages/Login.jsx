import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useGoogleLogin } from "@react-oauth/google";

import api from "../services/api";
import { AuthContext } from "../context/AuthContext";

const features = [
  {
    title: "Unified contact intelligence",
    description:
      "Centralize every relationship in one executive-grade workspace.",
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
          d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
        />
      </svg>
    ),
  },
  {
    title: "Relationship insights",
    description:
      "Track engagement patterns and prioritize high-value connections.",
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
          d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"
        />
      </svg>
    ),
  },
  {
    title: "Executive reporting",
    description:
      "Generate clear, actionable reports for leadership and teams.",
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
          d="M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 3m8.5-3l1 3m0 0l.5 1.5m-.5-1.5h-9.5m0 0l-.5 1.5M9 11.25v1.5M12 9v3.75m3-6v6"
        />
      </svg>
    ),
  },
];

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  // Hook for Google OAuth Login with custom button
  const triggerGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setErrorMessage("");
      setGoogleLoading(true);

      try {
        // Fetch authenticated Google user details for profile state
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
          console.log("Unable to fetch google userinfo details:", e);
        }

        // Execute DRF Google authentication endpoint
        const response = await api.post("auth/google/", {
          id_token: tokenResponse.id_token || tokenResponse.access_token,
          access_token: tokenResponse.access_token,
        });

        // Login with DRF tokens, passing profile info atomically
        login(response.data.access, response.data.refresh, googleName, googleEmail);

        // Persist Google Integration state for Settings page
        localStorage.setItem(
          "google_integration_state",
          JSON.stringify({
            isConnected: true,
            googleEmail: googleEmail,
            lastSynced: "-",
          })
        );

        navigate("/dashboard");
      } catch (error) {
        console.error("Google authentication failed:", error);
        if (error.response && error.response.status === 401) {
          setErrorMessage("Google token verification failed. Please try standard sign in.");
        } else {
          setErrorMessage("Unable to connect to Google authentication server. Please try again.");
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

  // Standard Username/Password Login
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setLoading(true);

    try {
      const response = await api.post("token/", {
        username: email.trim().toLowerCase(),
        password,
      });

      // Extract display name from email (part before @)
      const displayName = email.includes("@")
        ? email.split("@")[0]
        : email;

      login(response.data.access, response.data.refresh, displayName, email.trim().toLowerCase());
      navigate("/dashboard");
    } catch (error) {
      console.error(error);
      setErrorMessage("Invalid credentials. Please check your email and password.");
    } finally {
      setLoading(false);
    }
  };

  const handleCustomGoogleClick = () => {
    setErrorMessage("");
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
            Connect. Nurture. <span className="text-gradient-purple">Grow your relationships.</span>
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-accent-grey font-medium">
            Relationship Intelligence CRM helps executives and teams manage
            contacts, track engagement, and make smarter decisions from one
            premium workspace.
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

        {/* Right Column: Login Card */}
        <section className="flex items-center justify-center px-6 py-12 sm:px-10">
          <div className="w-full max-w-[420px] rounded-3xl border border-white/10 bg-charcoal/80 p-8 shadow-2xl backdrop-blur-xl sm:p-10">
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
                Manage relationships intelligently.
              </p>
            </div>

            {/* Error Message Banner */}
            {errorMessage && (
              <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-950/40 p-3.5 text-center text-xs font-semibold text-red-400 animate-fade-in">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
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
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-dark-grey/90 px-5 py-3 text-sm text-white placeholder-accent-grey/50 transition-all duration-200 outline-none focus:border-brand-purple/40 focus:ring-1 focus:ring-brand-purple/20"
                  autoComplete="email"
                  required
                />
              </div>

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
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-dark-grey/90 px-5 py-3 text-sm text-white placeholder-accent-grey/50 transition-all duration-200 outline-none focus:border-brand-purple/40 focus:ring-1 focus:ring-brand-purple/20"
                  autoComplete="current-password"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading || googleLoading}
                className="mt-2 w-full rounded-full bg-brand-purple px-5 py-3 text-sm font-bold text-matte-black shadow-lg shadow-brand-purple/20 transition-all duration-200 hover:bg-brand-purple-hover active:scale-[0.98] disabled:opacity-50 cursor-pointer"
              >
                {loading ? "Signing in..." : "Sign in"}
              </button>
            </form>

            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-xs font-semibold uppercase tracking-widest text-accent-grey/60">or</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            {/* Restored Custom Styled Google Authentication Button */}
            <button
              type="button"
              disabled={loading || googleLoading}
              onClick={handleCustomGoogleClick}
              className="flex w-full items-center justify-center gap-3 rounded-full bg-white px-5 py-3 text-sm font-bold text-matte-black shadow-lg transition-all duration-200 hover:bg-white/90 active:scale-[0.98] disabled:opacity-50 cursor-pointer"
              aria-label="Sign in with Google"
            >
              {googleLoading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-matte-black border-t-transparent" />
                  Signing in with Google...
                </>
              ) : (
                <>
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  Sign in with Google
                </>
              )}
            </button>

            <p className="mt-8 text-center text-sm font-medium text-accent-grey">
              No account yet?{" "}
              <Link
                to="/register"
                className="font-bold text-brand-purple transition-colors duration-200 hover:text-brand-purple-hover"
              >
                Sign up
              </Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Login;
