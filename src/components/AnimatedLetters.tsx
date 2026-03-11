import { motion, useReducedMotion } from 'framer-motion'

type AnimatedLettersProps = {
  text: string
  className?: string
  letterClassName?: string
  triggerOnView?: boolean
  noWrap?: boolean
}

export function AnimatedLetters({
  text,
  className,
  letterClassName,
  triggerOnView = false,
  noWrap = false,
}: AnimatedLettersProps) {
  const shouldReduceMotion = useReducedMotion()

  if (shouldReduceMotion) {
    return (
      <span className={`${className ?? ''} ${letterClassName ?? ''} ${noWrap ? 'whitespace-nowrap' : ''}`}>
        {text}
      </span>
    )
  }

  const words = text.split(' ')
  let charIndex = 0

  return (
    <span className={`${className ?? ''} ${noWrap ? 'whitespace-nowrap' : ''}`} aria-label={text}>
      {words.map((word, wordIdx) => (
        <span
          key={`${word}-${wordIdx}`}
          className={`inline-block whitespace-nowrap ${wordIdx < words.length - 1 ? 'mr-[0.3em]' : ''}`}
        >
          {Array.from(word).map((char, letterIdx) => {
            const delay = charIndex * 0.0375
            charIndex += 1

            return (
              <motion.span
                key={`${char}-${wordIdx}-${letterIdx}`}
                initial={{ opacity: 0, y: 20 }}
                animate={triggerOnView ? undefined : { opacity: 1, y: 0 }}
                whileInView={triggerOnView ? { opacity: 1, y: 0 } : undefined}
                viewport={triggerOnView ? { once: true, amount: 0.2 } : undefined}
                transition={{ duration: 0.75, ease: [0.25, 0.1, 0.25, 1], delay }}
                className={`inline-block ${letterClassName ?? ''}`}
                style={{ willChange: 'transform, opacity' }}
              >
                {char}
              </motion.span>
            )
          })}
        </span>
      ))}
    </span>
  )
}
