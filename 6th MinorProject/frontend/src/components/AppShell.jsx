import { AnimatePresence, motion } from "framer-motion";
import { LogOut, Menu, Moon, SunMedium, UserCircle2, X } from "lucide-react";
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuthUser } from "../hooks/useAuthUser";
import { storage } from "../services/storage";
import { useTheme } from "../context/ThemeContext";
import { primaryNavItems } from "../utils/navigation";

export default function AppShell({ title, description, children, actions }) {
  const [open, setOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const auth = useAuthUser();

  const handleLogout = () => {
    storage.clearAuth();
    navigate("/login");
  };

  const sidebar = (
    <div className="glass flex h-full w-full max-w-[300px] flex-col rounded-[32px] p-5">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            Student Portfolio
          </p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            Career Launchpad
          </h1>
        </div>
        <button
          type="button"
          className="rounded-2xl p-2 text-slate-500 transition hover:bg-white/10 lg:hidden"
          onClick={() => setOpen(false)}
        >
          <X size={20} />
        </button>
      </div>

      <div className="mb-6 rounded-[24px] bg-gradient-to-br from-primary/20 to-secondary/15 p-4">
        <div className="flex items-center gap-3">
          <UserCircle2 className="text-primary dark:text-indigo-300" size={44} />
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {auth?.name || auth?.email || "student@portfolio.app"}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {auth?.email || "Active learner profile"}
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-2">
        {primaryNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-primary text-white shadow-lg shadow-primary/25"
                    : "text-slate-600 hover:bg-white/60 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
                }`
              }
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-6 flex gap-2">
        <button
          type="button"
          onClick={toggleTheme}
          className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-slate-200/50 bg-white/60 px-4 py-3 text-sm font-medium text-slate-700 transition hover:-translate-y-0.5 hover:bg-white dark:border-slate-700/60 dark:bg-slate-900/40 dark:text-slate-200"
        >
          {theme === "dark" ? <SunMedium size={16} /> : <Moon size={16} />}
          {theme === "dark" ? "Light" : "Dark"}
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center justify-center rounded-2xl border border-rose-200/60 bg-rose-500/10 px-4 py-3 text-rose-600 transition hover:-translate-y-0.5 hover:bg-rose-500/15 dark:border-rose-500/20 dark:text-rose-300"
        >
          <LogOut size={16} />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen px-4 py-4 md:px-6 md:py-6">
      <div className="mx-auto flex max-w-7xl gap-6">
        <div className="hidden lg:block lg:w-[300px] lg:flex-shrink-0">{sidebar}</div>

        <div className="min-w-0 flex-1">
          <header className="glass mb-6 rounded-[28px] p-4 sm:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  className="rounded-2xl border border-slate-200/60 bg-white/50 p-3 text-slate-700 lg:hidden dark:border-slate-700/60 dark:bg-slate-900/40 dark:text-slate-200"
                  onClick={() => setOpen(true)}
                >
                  <Menu size={18} />
                </button>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">
                    Portfolio Workspace
                  </p>
                  <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{title}</h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{description}</p>
                </div>
              </div>
              {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
            </div>
          </header>

          <main>{children}</main>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-slate-950/45 p-4 lg:hidden"
          >
            <motion.div
              initial={{ x: -24, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -24, opacity: 0 }}
              className="h-full"
            >
              {sidebar}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
