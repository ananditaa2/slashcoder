import { motion } from "framer-motion";
import { CircleAlert, LockKeyhole, Mail, ShieldCheck, UserPlus } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useToast } from "../context/ToastContext";
import { storage } from "../services/storage";

export default function LoginPage() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    remember: true,
  });
  const [formMessage, setFormMessage] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  const handleSubmit = async (event) => {
    event.preventDefault();
    const email = form.email.trim().toLowerCase();

    if (mode === "signup") {
      if (form.password.length < 6) {
        setFormMessage({ type: "error", text: "Password must be at least 6 characters long." });
        return;
      }

      if (form.password !== form.confirmPassword) {
        setFormMessage({ type: "error", text: "Password and confirm password must match." });
        return;
      }

      const existingUser = storage.findUserByEmail(email);
      if (existingUser) {
        setFormMessage({ type: "error", text: "An account with this email already exists. Please log in." });
        return;
      }

      const newUser = {
        id: crypto.randomUUID(),
        name: form.name.trim() || "Student User",
        email,
        password: form.password,
        createdAt: new Date().toISOString(),
      };

      storage.saveUser(newUser);
      storage.setAuth({
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        isLoggedIn: true,
      });

      setFormMessage({
        type: "success",
        text: "Account created successfully. Redirecting to dashboard...",
      });
      showToast({
        type: "success",
        title: "Account created",
        message: "Your local account is ready and you are now signed in.",
      });
      navigate(location.state?.from?.pathname || "/");
      return;
    }

    const existingUser = storage.findUserByEmail(email);
    if (!existingUser) {
      setFormMessage({ type: "error", text: "No account found. Please create an account first." });
      return;
    }

    if (existingUser.password !== form.password) {
      setFormMessage({ type: "error", text: "Incorrect password. Please try again." });
      return;
    }

    storage.setAuth({
      id: existingUser.id,
      email: existingUser.email,
      name: existingUser.name,
      isLoggedIn: true,
    });
    setFormMessage(null);
    showToast({
      type: "success",
      title: "Login successful",
      message: `Welcome back, ${existingUser.name}.`,
    });
    navigate(location.state?.from?.pathname || "/");
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="grid w-full max-w-6xl gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass hidden rounded-[32px] p-10 lg:flex lg:flex-col lg:justify-between"
        >
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-primary">
              Career Ready Portfolio
            </p>
            <h1 className="mt-6 max-w-xl text-5xl font-black leading-tight text-slate-900 dark:text-white">
              Turn student achievements into a job-ready profile.
            </h1>
            <p className="mt-5 max-w-lg text-base text-slate-600 dark:text-slate-300">
              Upload your academic documents, link your professional identity, and get an instant readiness score in a polished dashboard.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { icon: ShieldCheck, title: "Secure sign-in" },
              { icon: Mail, title: "Smart profile links" },
              { icon: LockKeyhole, title: "Backend storage" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-3xl bg-white/55 p-4 dark:bg-slate-900/40">
                  <Icon className="text-primary" size={22} />
                  <p className="mt-4 text-sm font-semibold text-slate-900 dark:text-white">
                    {item.title}
                  </p>
                </div>
              );
            })}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass rounded-[32px] p-6 sm:p-8 lg:p-10"
        >
          <div className="mb-8">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-primary">
              {mode === "login" ? "Login" : "Create Account"}
            </p>
            <h2 className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">
              {mode === "login" ? "Welcome back" : "Create your student profile"}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {mode === "login"
                ? "Sign in to continue building your student portfolio."
                : "Create your account first, then use those credentials to enter the dashboard."}
            </p>
          </div>

          <div className="mb-6 grid grid-cols-2 rounded-2xl bg-slate-100/70 p-1 dark:bg-slate-900/50">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setFormMessage(null);
              }}
              className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                mode === "login"
                  ? "bg-primary text-white shadow-lg shadow-primary/20"
                  : "text-slate-600 dark:text-slate-300"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setFormMessage(null);
              }}
              className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                mode === "signup"
                  ? "bg-primary text-white shadow-lg shadow-primary/20"
                  : "text-slate-600 dark:text-slate-300"
              }`}
            >
              Create Account
            </button>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            {mode === "signup" ? (
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Full Name
                </span>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                  className="w-full rounded-2xl border border-slate-200/70 bg-white/70 px-4 py-3 text-slate-900 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15 dark:border-slate-700/70 dark:bg-slate-900/40 dark:text-white"
                  placeholder="Enter your full name"
                />
              </label>
            ) : null}

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
                Email
              </span>
              <input
                type="email"
                required
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                className="w-full rounded-2xl border border-slate-200/70 bg-white/70 px-4 py-3 text-slate-900 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15 dark:border-slate-700/70 dark:bg-slate-900/40 dark:text-white"
                placeholder="student@example.com"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
                Password
              </span>
              <input
                type="password"
                required
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                className="w-full rounded-2xl border border-slate-200/70 bg-white/70 px-4 py-3 text-slate-900 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15 dark:border-slate-700/70 dark:bg-slate-900/40 dark:text-white"
                placeholder="Enter your password"
              />
            </label>

            {mode === "signup" ? (
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Confirm Password
                </span>
                <input
                  type="password"
                  required
                  value={form.confirmPassword}
                  onChange={(event) => setForm((current) => ({ ...current, confirmPassword: event.target.value }))}
                  className="w-full rounded-2xl border border-slate-200/70 bg-white/70 px-4 py-3 text-slate-900 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15 dark:border-slate-700/70 dark:bg-slate-900/40 dark:text-white"
                  placeholder="Confirm your password"
                />
              </label>
            ) : null}

            {formMessage ? (
              <div
                className={`flex items-start gap-3 rounded-2xl px-4 py-3 text-sm ${
                  formMessage.type === "error"
                    ? "bg-rose-500/10 text-rose-600 dark:text-rose-300"
                    : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
                }`}
              >
                <CircleAlert size={18} className="mt-0.5 shrink-0" />
                <span>{formMessage.text}</span>
              </div>
            ) : null}

            <div className="flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between">
              <label className="inline-flex items-center gap-3 text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={form.remember}
                  onChange={(event) => setForm((current) => ({ ...current, remember: event.target.checked }))}
                  className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
                />
                Remember me
              </label>
              {mode === "login" ? (
                <Link to="/login" className="font-medium text-primary hover:text-indigo-400">
                  Forgot password?
                </Link>
              ) : (
                <span className="font-medium text-slate-500 dark:text-slate-400">
                  Use at least 6 characters
                </span>
              )}
            </div>

            <button
              type="submit"
              className="w-full rounded-2xl bg-primary px-5 py-3.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-indigo-600"
            >
              {mode === "login" ? "Login" : "Create Account"}
            </button>

            <button
              type="button"
              className="w-full rounded-2xl border border-slate-200/70 bg-white/70 px-5 py-3.5 text-sm font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:bg-white dark:border-slate-700/70 dark:bg-slate-900/40 dark:text-slate-100"
            >
              Continue with Google
            </button>

            <div className="rounded-2xl border border-dashed border-slate-200/70 px-4 py-4 text-sm text-slate-600 dark:border-slate-700/70 dark:text-slate-300">
              <p className="font-medium text-slate-900 dark:text-white">
                {mode === "login" ? "Need an account first?" : "Already created your account?"}
              </p>
              <button
                type="button"
                onClick={() => {
                  setMode((current) => (current === "login" ? "signup" : "login"));
                  setFormMessage(null);
                }}
                className="mt-2 inline-flex items-center gap-2 font-semibold text-primary hover:text-indigo-400"
              >
                <UserPlus size={16} />
                {mode === "login" ? "Create account now" : "Go to login"}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
