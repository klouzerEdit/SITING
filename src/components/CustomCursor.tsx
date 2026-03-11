import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

export function CustomCursor() {
  const shouldReduceMotion = useReducedMotion()
  const [isTouch] = useState(
    () => 'ontouchstart' in window || navigator.maxTouchPoints > 0,
  )
  const enabled = !isTouch && !shouldReduceMotion
  const [position, setPosition] = useState({ x: 0, y: 0 })

  useEffect(() => {
    if (!enabled) {
      return
    }

    document.body.classList.add('cursor-none-desktop')

    return () => {
      document.body.classList.remove('cursor-none-desktop')
    }
  }, [enabled])

  useEffect(() => {
    if (!enabled) {
      return
    }

    const move = (event: MouseEvent) => {
      setPosition({ x: event.clientX, y: event.clientY })
    }

    window.addEventListener('mousemove', move)
    return () => {
      window.removeEventListener('mousemove', move)
    }
  }, [enabled])

  if (!enabled) {
    return null
  }

  return (
    <motion.div
      className="pointer-events-none fixed z-[9999] h-[6px] w-[6px] rounded-full bg-white mix-blend-difference"
      animate={{ x: position.x - 3, y: position.y - 3 }}
      transition={{ duration: 0 }}
      style={{ willChange: 'transform' }}
    />
  )
}
