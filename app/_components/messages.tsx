import { motion } from 'framer-motion'
import { forwardRef, ForwardedRef } from 'react'

export const Message = forwardRef(function Message(
  {
    message,
    time,
    role,
  }: {
    message: string
    time: string
    waiting?: boolean
    role: 'assistant' | 'user'
  },
  ref: ForwardedRef<HTMLDivElement>
) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={'mb-2 w-3/4' + (role === 'assistant' ? '' : ' ml-auto')}
      ref={ref}
    >
      <div className='flex'>
        {role === 'assistant' && (
          <img
            className='h-10 w-10 self-end rounded-full'
            alt='King Solomon'
            src='/solomon.png'
          />
        )}
        <div
          className={
            '-z-10 rounded-xl bg-slate-300 px-5 py-2' +
            (role == 'assistant' ? ' -ml-2' : ' ml-auto')
          }
        >
          <p className='whitespace-pre-wrap text-pretty break-words text-sm'>
            {message}
          </p>
        </div>
      </div>
      <div
        className={
          'text-xs' + (role == 'assistant' ? ' ml-10 text-start' : ' text-end')
        }
      >
        {time}
      </div>
    </motion.div>
  )
})
