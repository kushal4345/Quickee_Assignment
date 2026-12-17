import type { Variants } from 'framer-motion';

export const cardHoverVariants: Variants = {
  rest: { y: 0, rotate: 0 },
  hover: {
    y: -4,
    rotate: -0.4,
    transition: { type: 'spring', stiffness: 360, damping: 24 },
  },
};

export const sheetSlideVariants: Variants = {
  hidden: { y: '100%' },
  visible: {
    y: 0,
    transition: { type: 'spring', stiffness: 340, damping: 32 },
  },
  exit: {
    y: '100%',
    transition: { duration: 0.2, ease: 'easeIn' },
  },
};

export const ticketTearVariants: Variants = {
  initial: { scale: 0.96, opacity: 0 },
  animate: {
    scale: 1,
    opacity: 1,
    transition: { type: 'spring', stiffness: 320, damping: 24 },
  },
  applied: {
    scale: [1, 1.03, 0.99, 1],
    transition: { duration: 0.35 },
  },
};
