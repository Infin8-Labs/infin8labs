import { Fragment } from 'react';
import { motion, type Variants } from 'framer-motion';

const container: Variants = {
  hidden: {},
  show: ({ stagger, delay }: { stagger: number; delay: number }) => ({
    transition: { staggerChildren: stagger, delayChildren: delay },
  }),
};

const word: Variants = {
  hidden: { y: '108%' },
  show: { y: '0%', transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } },
};

type Props = {
  text: string;
  /** Reveal on mount instead of when scrolled into view. */
  onMount?: boolean;
  delay?: number;
  stagger?: number;
};

/** Splits a line into words that slide up from behind a mask. */
export default function RevealText({ text, onMount = false, delay = 0, stagger = 0.06 }: Props) {
  const words = text.split(' ');
  const trigger = onMount
    ? { initial: 'hidden', animate: 'show' }
    : { initial: 'hidden', whileInView: 'show', viewport: { once: true, amount: 0.5 } };

  return (
    <motion.span
      className="reveal-line"
      variants={container}
      custom={{ stagger, delay }}
      {...trigger}
    >
      {words.map((w, i) => (
        <Fragment key={`${w}-${i}`}>
          <span className="reveal-word">
            <motion.span variants={word}>{w}</motion.span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </motion.span>
  );
}
