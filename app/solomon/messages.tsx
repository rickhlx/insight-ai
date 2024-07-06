'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';

export function BotMessage({
  message,
  waiting,
}: {
  message: string;
  waiting?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex"
    >
      <figure className="rounded-full overflow-hidden border-white border-2 z-20">
        <Image width={60} height={60} alt="King Solomon" src="/solomon.png" />
      </figure>
      <div className="flex flex-col">
        <div className="bg-slate-300 h-fit px-5 py-2 rounded-full text-sm -mx-3 z-10">
          {message}
        </div>
        <div className="text-xs ml-2 mt-1">6:22 pm</div>
      </div>
    </motion.div>
  );
}

export function HumanMessage({ message }: { message: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-row-reverse"
    >
      <div className="flex flex-col">
        <div className="bg-slate-300 h-fit px-5 py-2 rounded-full text-sm -mx-3 z-10 ">
          {message}
        </div>
        <div className="text-xs mt-1">6:22 pm</div>
      </div>
    </motion.div>
  );
}
