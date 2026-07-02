import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function DashboardCard({ title, path, icon: Icon, accent }) {
  return (
    <motion.div whileHover={{ y: -6 }} whileTap={{ scale: 0.99 }}>
      <Link
        to={path}
        className="glass group block rounded-2xl p-5 transition duration-300 hover:shadow-2xl hover:shadow-primary/10"
      >
        <div className={`mb-5 inline-flex rounded-2xl bg-gradient-to-br ${accent} p-3 text-white shadow-lg`}>
          <Icon size={24} />
        </div>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Open and manage your {title.toLowerCase()} section.
            </p>
          </div>
          <ArrowRight
            size={18}
            className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-primary"
          />
        </div>
      </Link>
    </motion.div>
  );
}
