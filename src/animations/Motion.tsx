import { ReactNode } from 'react'
import { motion } from 'framer-motion'

// Work around type incompatibilities between our React/TS versions and framer-motion v4
const MDiv: any = motion.div

type Props = { children: ReactNode }

export function FadeIn({ children }: Props) {
  return (
    <MDiv initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      {children}
    </MDiv>
  )
}

export function SlideUp({ children }: Props) {
  return (
    <MDiv initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.3 }}>
      {children}
    </MDiv>
  )
}

export function ScaleOnHover({ children }: Props) {
  return (
    <MDiv whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
      {children}
    </MDiv>
  )
}
