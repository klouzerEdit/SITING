import { AnimatePresence, motion } from 'framer-motion'
import { useStore } from '../context/StoreContext'

export function ToastViewport() {
  const { toasts } = useStore()

  return (
    <div className="pointer-events-none fixed bottom-6 right-6 z-[100] flex flex-col gap-2">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="rounded-lg border border-[#171717] bg-[#0A0A0A] px-6 py-4 text-sm text-white shadow-[0_0_40px_rgba(0,0,0,0.5)]"
          >
            {toast.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
