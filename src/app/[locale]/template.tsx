'use client';

import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { usePathname } from '@/i18n/routing';

export default function LocaleTemplate({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
