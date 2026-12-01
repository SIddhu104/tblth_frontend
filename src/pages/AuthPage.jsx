import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { ArrowRight, ShieldCheck, CheckCircle, XCircle, Loader } from "lucide-react";
import { motion } from "framer-motion";
import Logo from "../components/Logo.jsx";
import { apiRequest, setAccessToken, setCachedUser } from "../services/api.js";
import "../styles/pages/AuthPage.css";
export default function AuthPage({ mode = "login" }) {
  const [form, setForm] = useState({
      name: "",
      email: "",
      mobile: "",
      password: "",
      acceptedTerms: false,
    }),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [error, setError] = useState(""),
    [verifyStatus, setVerifyStatus] = useState("idle"); // idle | loading | success | error
  const [resetCode, setResetCode] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [signupComplete, setSignupComplete] = useState(false);
  const [signupEmail, setSignupEmail] = useState("");
  const [verificationEmailSent, setVerificationEmailSent] = useState(false);
  const navigate = useNavigate(),
    location = useLocation();
  const hasVerified = useRef(false);
  const passwordMinLength = mode === "signup" ? 8 : 12;
  const passwordRules = {
    length: form.password.length >= passwordMinLength,
    uppercase: /[A-Z]/.test(form.password),
    number: /[0-9]/.test(form.password),
    symbol: /[^A-Za-z0-9]/.test(form.password),
  };
  const passwordValid = Object.values(passwordRules).every(Boolean);

  // Auto-verify email when landing on /verify-email?token=...&id=...
  useEffect(() => {
    if (mode !== "verify") return;
    if (hasVerified.current) return;
    hasVerified.current = true;
    const params = new URLSearchParams(location.search);
    const token = params.get("token") || "";
    const id = params.get("id") || "";
    if (!token || !id) {
      setVerifyStatus("error");
      setError("Invalid verification link. The token or user ID is missing.");
      return;
    }
    setVerifyStatus("loading");
    setBusy(true);
    apiRequest("/api/auth/verify-email", {
      method: "POST",
      body: JSON.stringify({ token, id }),
      noRefresh: true,
    })
      .then((d) => {
        setVerifyStatus("success");
        setMessage(d.message || "Email verified successfully. You can now log in.");
        setTimeout(() => navigate("/login"), 3000);
      })
      .catch((e) => {
        setVerifyStatus("error");
        setError(e.message || "Verification failed. The link may be invalid or expired.");
      })
      .finally(() => setBusy(false));
  }, [mode, location.search, navigate]);

  useEffect(() => {
    if (mode !== "reset") return;
    const email = location.state?.email;
    if (email) setForm((current) => ({ ...current, email }));
  }, [mode, location.state?.email]);

  const title = {
    login: "Welcome back.",
    signup: "Start with structure.",
    forgot: "Reset your password.",
    reset: resetToken ? "Create a new password." : "Verify reset code.",
    verify: "Verify your email.",
  }[mode];
  const resendVerification = async () => {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const d = await apiRequest("/api/auth/resend-verification", {
        method: "POST",
        body: JSON.stringify({ email: form.email.trim().toLowerCase() }),
        noRefresh: true,
      });
      setVerificationEmailSent(true);
      setMessage(
        d.message ||
          "If the email exists and is unverified, a new link has been sent.",
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (["login", "signup", "forgot", "reset"].includes(mode) && !/^[A-Z0-9.!#$%&'*+\/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$/i.test(form.email.trim())) {
        throw new Error("Please enter a valid email address.");
      }
      if (mode === "reset" && !resetToken) {
        const response = await apiRequest("/api/auth/verify-reset-code", {
          method: "POST",
          body: JSON.stringify({ email: form.email.trim().toLowerCase(), code: resetCode }),
          noRefresh: true,
        });
        const result = response.data || response;
        if (!result.resetToken) throw new Error("The server did not start a password reset session.");
        setResetToken(result.resetToken);
        setMessage(result.message || "Code verified. You can now choose a new password.");
        return;
      }

      if ((mode === "signup" || (mode === "reset" && resetToken)) && !passwordValid) {
        throw new Error(`Password must be at least ${passwordMinLength} characters and include one uppercase letter, one number, and one symbol.`);
      }

      if (mode === "reset" && form.password !== confirmPassword) {
        throw new Error("The new passwords do not match.");
      }

      const endpoint = {
        login: "/api/auth/login",
        signup: "/api/auth/signup",
        forgot: "/api/auth/forgot-password",
        reset: "/api/auth/reset-password",
        verify: "/api/auth/verify-email",
      }[mode];
      const params = new URLSearchParams(location.search);
      let body;
      if (mode === "signup")
        body = {
          fullName: form.name,
          email: form.email.trim().toLowerCase(),
          mobile: form.mobile || undefined,
          password: form.password,
          confirmPassword: form.password,
        };
      else if (mode === "verify")
        body = { token: params.get("token") || "", id: params.get("id") || "" };
      else if (mode === "reset")
        body = { resetToken, newPassword: form.password };
      else if (mode === "forgot")
        body = { email: form.email };
      else body = { email: form.email.trim().toLowerCase(), password: form.password };
      const d = await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify(body),
        noRefresh: true,
      });
      if (mode === "login") {
        setAccessToken(d.data.accessToken);
        setCachedUser(d.data.user);
        const requestedPath = location.state?.from;
        const isStudent = d.data.user.role === "student";
        const isSafeRequestedPath =
          typeof requestedPath === "string" &&
          requestedPath.startsWith("/") &&
          !requestedPath.startsWith("//") &&
          (!isStudent || !requestedPath.startsWith("/admin"));
        const safeRequestedPath =
          isSafeRequestedPath;
        navigate(
          safeRequestedPath
            ? requestedPath
            : isStudent
              ? "/dashboard"
              : "/admin",
          { replace: true },
        );
        return;
      }
      if (mode === "signup") {
        setSignupEmail(d.data?.email || form.email.trim().toLowerCase());
        setVerificationEmailSent(Boolean(d.data?.verificationEmailSent));
        setMessage(d.message || "Account created. Check your email to verify your account.");
        setSignupComplete(true);
        return;
      }
      if (mode === "forgot") {
        navigate("/reset-password", {
          replace: true,
          state: { email: form.email.trim().toLowerCase(), message: d.message },
        });
        return;
      }
      setMessage(d.message || "Request complete.");
      if (mode === "reset") navigate("/login", { state: { message: d.message } });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="auth-page">
      <div className="auth-art">
        <div className="auth-art-grid" />
        <Logo />
        <div className="auth-art-copy">
          <span className="eyebrow">
            <i /> TRADE WITH A PROCESS
          </span>
          <h1>
            Clarity is a<br />
            <em>competitive edge.</em>
          </h1>
          <p>
            Learn market structure, build your trading routine and keep risk in
            focus.
          </p>
          <div className="auth-art-bottom">
            <span>
              <ShieldCheck size={15} /> EDUCATION FIRST
            </span>
            <span>TRADE BE LIKE TROJAN HORSE</span>
          </div>
        </div>
      </div>
      <main className="auth-form-side">
        <Link className="auth-back" to="/">
          ← Back to website
        </Link>
        <motion.div
          className="auth-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="eyebrow">
            <i /> YOUR ACADEMY ACCOUNT
          </div>
          <h2>{title}</h2>
          <p>
            {mode === "signup"
              ? "Create an account to explore the academy and access your learning journey."
              : mode === "verify"
                ? "We are verifying your email address…"
                : mode === "forgot"
                  ? "We’ll send a six-digit verification code to your email."
                  : mode === "reset"
                    ? resetToken
                      ? "Your code is verified. Choose a new password."
                      : "Enter the six-digit code sent to your email before choosing a new password."
                    : "Sign in to continue your learning journey."}
          </p>

          {/* ── Verify-email auto-flow UI ── */}
          {mode === "verify" && (
            <div className="verify-status-block">
              {verifyStatus === "loading" && (
                <div className="verify-state verify-loading">
                  <Loader size={40} className="spin-icon" />
                  <p>Verifying your email, please wait…</p>
                </div>
              )}
              {verifyStatus === "success" && (
                <div className="verify-state verify-success">
                  <CheckCircle size={48} />
                  <h3>Email Verified!</h3>
                  <p>{message}</p>
                  <p className="verify-redirect-note">Redirecting you to login in 3 seconds…</p>
                  <Link to="/login" className="btn btn-gold" style={{ marginTop: "1rem", display: "inline-flex", alignItems: "center", gap: ".4rem" }}>
                    Go to Login <ArrowRight size={16} />
                  </Link>
                </div>
              )}
              {verifyStatus === "error" && (
                <div className="verify-state verify-error">
                  <XCircle size={48} />
                  <h3>Verification Failed</h3>
                  <p>{error}</p>
                  <p className="verify-redirect-note">The link may have expired or already been used.</p>
                  <Link to="/login" className="btn btn-gold" style={{ marginTop: "1rem", display: "inline-flex", alignItems: "center", gap: ".4rem" }}>
                    Back to Login <ArrowRight size={16} />
                  </Link>
                </div>
              )}
              {verifyStatus === "idle" && (
                <div className="verify-state verify-loading">
                  <Loader size={40} className="spin-icon" />
                  <p>Preparing verification…</p>
                </div>
              )}
            </div>
          )}

          {mode !== "verify" && !(mode === "signup" && signupComplete) && <form onSubmit={submit}>
            {mode === "signup" && (
              <>
                <label>
                  Full name
                  <input
                    required
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your full name"
                  />
                </label>
                <label>
                  Mobile number <small>OPTIONAL</small>
                  <input
                    autoComplete="tel"
                    inputMode="numeric"
                    value={form.mobile}
                    onChange={(e) =>
                      setForm({ ...form, mobile: e.target.value })
                    }
                    placeholder="10–15 digits, numbers only"
                  />
                </label>
              </>
            )}
            {["login", "signup", "forgot"].includes(mode) ||
              (mode === "reset" && !resetToken) ? (
              <label>
                Email address
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                />
              </label>
            ) : null}
            {mode === "reset" && !resetToken && (
              <label>
                Six-digit verification code
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="Enter code"
                />
                <small>The code expires in 2 minutes.</small>
              </label>
            )}
            {["login", "signup"].includes(mode) || (mode === "reset" && resetToken) ? (
              <label>
                {mode === "reset" ? "New password" : "Password"}
                <input
                  type="password"
                  required
                  minLength={mode === "login" ? 1 : passwordMinLength}
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  placeholder={
                    mode === "login"
                      ? "Enter your password"
                      : `${passwordMinLength}+ characters, uppercase, number, symbol`
                  }
                />
              </label>
            ) : null}
            {(mode === "signup" || (mode === "reset" && resetToken)) && (
              <div className="password-rules" aria-live="polite" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"6px 12px",marginTop:"-10px",fontSize:"12px"}}>
                {[[ 'length', `At least ${passwordMinLength} characters` ],['uppercase','One uppercase letter'],['number','One number'],['symbol','One symbol']].map(([key,label]) => (
                  <span key={key} style={{color:passwordRules[key]?'#22c55e':'#9ca3af'}}>{passwordRules[key]?'✓':'○'} {label}</span>
                ))}
              </div>
            )}
            {mode === "reset" && resetToken && (
              <label>
                Confirm new password
                <input
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your new password"
                />
              </label>
            )}
            {mode === "signup" && (
              <label className="check-line">
                <input
                  type="checkbox"
                  required
                  checked={form.acceptedTerms}
                  onChange={(e) =>
                    setForm({ ...form, acceptedTerms: e.target.checked })
                  }
                />{" "}
                I accept the <Link to="/terms">Terms</Link> and{" "}
                <Link to="/privacy-policy">Privacy Policy</Link>.
              </label>
            )}
            {error && <div className="form-error">{error}</div>}
            {(message || (["login", "reset"].includes(mode) && location.state?.message)) && (
              <div className="form-success">
                {message || location.state.message}
              </div>
            )}
            <button className="btn btn-gold auth-submit" disabled={busy}>
              {busy
                ? "Please wait…"
                : {
                    login: "Sign in",
                    signup: "Create account",
                  forgot: "Send six-digit code",
                  reset: resetToken ? "Update password" : "Verify code",
                    verify: "Verify email",
                  }[mode]}{" "}
              <ArrowRight size={16} />
            </button>
          </form>}
          {mode === "signup" && signupComplete && (
            <div className="verify-state verify-success" role="status">
              <CheckCircle size={42} />
              <h3>Registration complete</h3>
              <p>{message}</p>
              {verificationEmailSent && <p>Check the inbox (and spam folder) for <strong>{signupEmail}</strong>.</p>}
              {error && <div className="form-error">{error}</div>}
              <button
                type="button"
                className="btn btn-gold"
                disabled={busy}
                onClick={resendVerification}
              >
                {busy ? "Sending…" : "Resend verification email"}
              </button>
              <Link to="/login" state={{ message, from: location.state?.from }} className="text-link">
                Go to login
              </Link>
            </div>
          )}
          {!(mode === "signup" && signupComplete) && <div className="auth-switch">
            {mode === "login" ? (
              <>
                New to the academy? <Link to="/signup" state={location.state}>Create account</Link>
                <br />
                <Link to="/forgot-password">Forgot password?</Link>
              </>
            ) : mode === "signup" ? (
              <>
                Already have an account? <Link to="/login" state={location.state}>Sign in</Link>
              </>
            ) : mode === "reset" ? (
              <>
                Need another code? <Link to="/forgot-password">Request a new one</Link>
                <br />
                Remembered your password? <Link to="/login">Sign in</Link>
              </>
            ) : (
              <>
                Remembered your password? <Link to="/login">Sign in</Link>
              </>
            )}
          </div>}
          <div className="auth-risk">
            Trading involves risk. No course guarantees profits.
          </div>
        </motion.div>
      </main>
    </div>
  );
}
