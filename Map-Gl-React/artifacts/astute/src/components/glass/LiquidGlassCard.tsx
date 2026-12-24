import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { motion } from 'framer-motion';

interface LiquidGlassCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  accent?: 'blue' | 'green' | 'gold' | 'neutral';
  interactive?: boolean;
  style?: CSSProperties;
}

const accentGlow = {
  blue: 'rgba(168,188,183,0.22)',
  green: 'rgba(99,207,166,0.10)',
  gold: 'rgba(244,240,232,0.14)',
  neutral: 'rgba(168,188,183,0.10)',
};

export default function LiquidGlassCard({
  children,
  accent = 'neutral',
  interactive = false,
  style,
  ...props
}: LiquidGlassCardProps) {
  return (
    <motion.div
      whileHover={interactive ? { y: -4, scale: 1.012, filter: 'saturate(1.12)' } : undefined}
      whileTap={interactive ? { scale: 0.992 } : undefined}
      transition={{ type: 'spring', stiffness: 260, damping: 24, mass: 0.8 }}
      className="liquid-glass-card"
      style={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 30,
        background: 'linear-gradient(145deg, rgba(65,42,51,0.56), rgba(42,27,33,0.38) 48%, rgba(68,46,54,0.46))',
        border: '1px solid rgba(244,240,232,0.12)',
        boxShadow: `0 34px 110px rgba(0,0,0,0.46), inset 0 1px 0 rgba(255,255,255,0.14), inset 0 -1px 0 rgba(244,240,232,0.065), 0 0 82px ${accentGlow[accent]}`,
        backdropFilter: 'blur(34px) saturate(155%)',
        WebkitBackdropFilter: 'blur(34px) saturate(155%)',
        ...style,
      }}
      {...props}
    >
      <div className="liquid-glass-chromatic" />
      {children}
    </motion.div>
  );
}
