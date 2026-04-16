import { GoalColor } from "@/types";

export interface ColorTokens {
  dot: string;
  gradient: string;
  border: string;
  ring: string;
  text: string;
  badge: string;
  bg: string;
  blockGradient: string;
}

export const GOAL_COLOR_MAP: Record<GoalColor, ColorTokens> = {
  violet: {
    dot: "#8B5CF6",
    gradient: "from-violet-500/20 via-violet-400/5 to-transparent",
    border: "border-violet-500",
    ring: "#8B5CF6",
    text: "text-violet-400",
    badge: "bg-violet-500/20 text-violet-300",
    bg: "bg-violet-500/10",
    blockGradient: "from-violet-600 to-violet-800",
  },
  emerald: {
    dot: "#10B981",
    gradient: "from-emerald-500/20 via-emerald-400/5 to-transparent",
    border: "border-emerald-500",
    ring: "#10B981",
    text: "text-emerald-400",
    badge: "bg-emerald-500/20 text-emerald-300",
    bg: "bg-emerald-500/10",
    blockGradient: "from-emerald-600 to-emerald-800",
  },
  amber: {
    dot: "#F59E0B",
    gradient: "from-amber-500/20 via-amber-400/5 to-transparent",
    border: "border-amber-500",
    ring: "#F59E0B",
    text: "text-amber-400",
    badge: "bg-amber-500/20 text-amber-300",
    bg: "bg-amber-500/10",
    blockGradient: "from-amber-600 to-amber-800",
  },
  rose: {
    dot: "#F43F5E",
    gradient: "from-rose-500/20 via-rose-400/5 to-transparent",
    border: "border-rose-500",
    ring: "#F43F5E",
    text: "text-rose-400",
    badge: "bg-rose-500/20 text-rose-300",
    bg: "bg-rose-500/10",
    blockGradient: "from-rose-600 to-rose-800",
  },
  sky: {
    dot: "#0EA5E9",
    gradient: "from-sky-500/20 via-sky-400/5 to-transparent",
    border: "border-sky-500",
    ring: "#0EA5E9",
    text: "text-sky-400",
    badge: "bg-sky-500/20 text-sky-300",
    bg: "bg-sky-500/10",
    blockGradient: "from-sky-600 to-sky-800",
  },
  orange: {
    dot: "#F97316",
    gradient: "from-orange-500/20 via-orange-400/5 to-transparent",
    border: "border-orange-500",
    ring: "#F97316",
    text: "text-orange-400",
    badge: "bg-orange-500/20 text-orange-300",
    bg: "bg-orange-500/10",
    blockGradient: "from-orange-600 to-orange-800",
  },
  teal: {
    dot: "#14B8A6",
    gradient: "from-teal-500/20 via-teal-400/5 to-transparent",
    border: "border-teal-500",
    ring: "#14B8A6",
    text: "text-teal-400",
    badge: "bg-teal-500/20 text-teal-300",
    bg: "bg-teal-500/10",
    blockGradient: "from-teal-600 to-teal-800",
  },
};

export const GOAL_COLORS: GoalColor[] = [
  "violet", "emerald", "amber", "rose", "sky", "orange", "teal",
];

export function cn(...classes: (string | undefined | false)[]) {
  return classes.filter(Boolean).join(" ");
}
