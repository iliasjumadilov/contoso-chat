"use client";
import { motion } from "framer-motion";

interface GoalProgressRingProps {
  percent: number;
  color: string;
  size?: number;
  strokeWidth?: number;
}

export function GoalProgressRing({
  percent,
  color,
  size = 48,
  strokeWidth = 4,
}: GoalProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="rgba(255,255,255,0.08)"
        strokeWidth={strokeWidth}
      />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: circumference * (1 - percent / 100) }}
        transition={{ duration: 1.2, ease: "easeOut", delay: 0.1 }}
      />
    </svg>
  );
}
