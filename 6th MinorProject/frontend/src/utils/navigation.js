import {
  Award,
  BookOpenText,
  BriefcaseBusiness,
  FileBadge2,
  FileText,
  Github,
  House,
  Linkedin,
  Link2,
} from "lucide-react";

export const primaryNavItems = [
  { label: "Dashboard", path: "/", icon: House },
  { label: "Academics", path: "/academics", icon: BookOpenText },
  { label: "GitHub", path: "/github", icon: Github },
  { label: "LinkedIn", path: "/linkedin", icon: Linkedin },
  { label: "Resume", path: "/resume", icon: FileText },
  { label: "Certificate", path: "/certificate", icon: Award },
  { label: "Platform", path: "/platform", icon: Link2 },
];

export const dashboardCards = [
  { title: "Academics", path: "/academics", icon: BookOpenText, accent: "from-indigo-500 to-blue-500" },
  { title: "GitHub", path: "/github", icon: Github, accent: "from-slate-700 to-slate-900" },
  { title: "LinkedIn", path: "/linkedin", icon: Linkedin, accent: "from-sky-500 to-cyan-500" },
  { title: "Resume", path: "/resume", icon: FileText, accent: "from-emerald-500 to-green-500" },
  { title: "Certificate", path: "/certificate", icon: Award, accent: "from-amber-500 to-orange-500" },
  { title: "Platform", path: "/platform", icon: FileBadge2, accent: "from-fuchsia-500 to-pink-500" },
];
