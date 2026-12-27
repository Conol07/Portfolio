"use client";
import { motion, MotionConfig } from "framer-motion";
export default function Reveal({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user"><motion.div initial={{ y: 16 }} animate={{ y: 0 }} transition={{ duration: .5 }}>{children}</motion.div></MotionConfig>;
}
