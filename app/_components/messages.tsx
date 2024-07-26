import { motion } from 'framer-motion'
import { forwardRef, ForwardedRef } from 'react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export const Message = forwardRef(function Message(
  {
    message,
    time,
    role,
  }: {
    message: string | undefined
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
            '-z-10 space-y-3 text-pretty rounded-xl bg-slate-300 px-5 py-2 text-sm' +
            (role == 'assistant' ? ' -ml-2' : ' ml-auto')
          }
        >
          <Markdown
            remarkPlugins={[remarkGfm]}
            components={{
              ol(props) {
                const { node, ...rest } = props
                return (
                  <ol
                    className='list-inside list-decimal space-y-1'
                    {...rest}
                  />
                )
              },
              ul(props) {
                const { node, ...rest } = props
                return (
                  <ul className='list-inside list-disc space-y-1' {...rest} />
                )
              },
              p(props) {
                const { node, ...rest } = props
                return <p className='whitespace-pre-wrap' {...rest} />
              },
            }}
          >
            {message ? message : '...'}
          </Markdown>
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
