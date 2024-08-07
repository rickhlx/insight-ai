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
      className={'mb-2' + (role === 'assistant' ? '' : ' ml-auto w-3/4')}
      ref={ref}
    >
      <div className='flex'>
        {role === 'assistant' && (
          <img
            className='h-10 w-10 self-start rounded-full'
            alt='King Solomon'
            src='/solomon.png'
          />
        )}
        <div
          className={
            'space-y-3 text-pretty px-5 py-2 text-base lg:text-lg' +
            (role == 'assistant'
              ? ' -ml-2'
              : ' ml-auto rounded-xl bg-slate-300')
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
              a(props) {
                const { node, ...rest } = props
                return (
                  <a
                    className='text-orange-600 no-underline hover:underline'
                    {...rest}
                  />
                )
              },
            }}
          >
            {message ? message : '...'}
          </Markdown>
        </div>
      </div>
      <div
        className={'text-xs' + (role == 'assistant' ? ' hidden' : ' text-end')}
      >
        {time}
      </div>
    </motion.div>
  )
})
