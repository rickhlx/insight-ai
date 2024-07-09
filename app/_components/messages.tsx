import Image from 'next/image';
import { motion } from 'framer-motion';

export function Message({
  message,
  time,
  role,
}: {
  message: string;
  time: string;
  waiting?: boolean;
  role: 'assistant' | 'user';
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={
        'mb-3 flex' + (role === 'assistant' ? ' flex-row' : ' flex-row-reverse')
      }
    >
      {role === 'assistant' && (
        <figure className="rounded-full overflow-hidden border-white border-2 z-20">
          <Image width={60} height={60} alt="King Solomon" src="/solomon.png" />
        </figure>
      )}
      <div className="">
        <div
          className={
            'bg-slate-300 px-5 py-2 rounded-full z-10' +
            (role == 'assistant' ? ' -ml-3' : '')
          }
        >
          <p className="text-pretty text-sm break-words whitespace-pre-wrap">
            {message}
          </p>
        </div>
        <div className={'text-xs' + (role == 'assistant' ? ' text-end' : '')}>
          {time}
        </div>
      </div>
    </motion.div>
  );
}
