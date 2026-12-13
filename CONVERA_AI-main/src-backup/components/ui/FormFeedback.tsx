import type { ReactNode } from 'react';
import { AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface FormErrorProps {
  message: string | null;
}

/** Animated inline error banner for auth forms. */
export function FormError({ message }: FormErrorProps) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="flex items-start gap-2 rounded-xl border border-error/30 bg-error/10 px-4 py-3 text-sm text-error-500"
          role="alert"
        >
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface FormSuccessProps {
  icon?: ReactNode;
  title: string;
  message: string;
}

/** Success state card shown after password reset, etc. */
export function FormSuccess({ icon, title, message }: FormSuccessProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="text-center"
    >
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-success/10">
        {icon}
      </div>
      <h3 className="font-display text-lg font-semibold text-base-content">{title}</h3>
      <p className="mt-2 text-sm text-muted-500">{message}</p>
    </motion.div>
  );
}
