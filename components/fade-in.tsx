"use client"

import { MotionConfig, motion } from "motion/react"

// Fades content in the first time it is on screen.
// "user" turns the movement off for people who prefer less motion.
export function FadeIn({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className={className}
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  )
}
