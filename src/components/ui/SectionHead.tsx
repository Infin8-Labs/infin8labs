import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import RevealText from './RevealText';

type Props = {
  id: string;
  title: string;
  intro?: ReactNode;
};

export default function SectionHead({ id, title, intro }: Props) {
  return (
    <header className="section-head">
      <h2 className="section-title" id={`${id}-title`}>
        <RevealText text={title} />
      </h2>
      {intro ? (
        <motion.p
          className="section-intro"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.9, delay: 0.25 }}
        >
          {intro}
        </motion.p>
      ) : null}
    </header>
  );
}
