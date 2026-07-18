import { AnimatePresence, motion } from "framer-motion";
import { LogOut, Menu, Moon, SunMedium, UserCircle2, X, ChevronRight, Headset } from "lucide-react";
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
    <div className="bg-white border border-slate-200 dark:bg-slate-950 dark:border-slate-800 shadow-sm flex h-full w-full max-w-[300px] flex-col rounded-[32px] p-5">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <div className="flex items-center">
            <span className="text-2xl font-black tracking-tight text-red-600">SLASH</span>
            <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">CODER</span>
          </div>
          <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.22em] text-slate-400">
            Code &bull; Compete &bull; Conquer
          </p>
        </div>
        <button
          type="button"
          className="rounded-2xl p-2 text-slate-500 transition hover:bg-slate-100 lg:hidden"
          onClick={() => setOpen(false)}
        >
          <X size={20} />
        </button>
      </div>

      <div className="mb-6 rounded-[24px] border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-red-500 text-red-600">
            <UserCircle2 size={26} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900 dark:text-white leading-tight">
              {auth?.name || "anna"}
            </p>
            <p className="truncate text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
              {auth?.email || "ananditaindurkhya02@gmail.com"}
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
                `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                  isActive
                    ? "bg-red-600 text-white shadow-none"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-900/50 dark:hover:text-white"
                }`
              }
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-6 space-y-4">
        <div className="rounded-[20px] border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/40 flex items-center justify-between text-xs cursor-pointer hover:border-red-500/30 transition-all">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-red-50 p-2 text-red-600 dark:bg-red-950/20 dark:text-red-400">
              <Headset size={16} />
            </div>
            <div>
              <p className="font-bold text-slate-900 dark:text-white">Need Help?</p>
              <p className="text-[10px] text-slate-500 mt-0.5">Contact our support team</p>
            </div>
          </div>
          <ChevronRight size={14} className="text-slate-400 shrink-0" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen px-4 py-4 md:px-6 md:py-6">
      <div className="mx-auto flex max-w-7xl gap-6">
        <div className="hidden lg:block lg:w-[300px] lg:flex-shrink-0">{sidebar}</div>

        <div className="min-w-0 flex-1">
          <header className="bg-white border border-slate-200 dark:bg-slate-950 dark:border-slate-800 rounded-[28px] p-4 sm:p-5 shadow-sm mb-6">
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
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-red-600">
                    Portfolio Workspace
                  </p>
                  <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white leading-tight">{title}</h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>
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
