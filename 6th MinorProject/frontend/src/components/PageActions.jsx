import { Link } from "react-router-dom";

export default function PageActions({ primaryLabel = "Check Job Readiness" }) {
  return (
    <Link
      to="/job-readiness"
      className="rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-indigo-600"
    >
      {primaryLabel}
    </Link>
  );
}
