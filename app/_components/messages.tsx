'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';

export function Message({
  message,
  time,
  waiting,
  type,
}: {
  message: string;
  time: string;
  waiting?: boolean;
  type: 'bot' | 'human';
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={
        'mb-3 flex' + (type === 'bot' ? ' flex-row' : ' flex-row-reverse')
      }
    >
      {type === 'bot' && (
        <figure className="rounded-full overflow-hidden border-white border-2 z-20">
          <Image width={60} height={60} alt="King Solomon" src="/solomon.png" />
        </figure>
      )}
      <div className="">
        <div
          className={
            'bg-slate-300 px-5 py-2 rounded-full z-10' +
            (type == 'bot' ? ' -ml-3' : '')
          }
        >
          <p className="text-pretty text-sm break-words whitespace-pre-wrap">
            {message}
          </p>
        </div>
        <div className={'text-xs' + (type == 'human' ? ' text-end' : '')}>
          {time}
        </div>
      </div>
    </motion.div>
  );
}
