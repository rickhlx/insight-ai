import Image from 'next/image'
import { MessagePanel } from './message-panel'

export default function Page() {
  return (
    <div className='flex h-screen flex-col justify-between'>
      <div className='h-22 flex w-full flex-row bg-slate-700 px-5 py-3'>
        <figure className='mr-5 overflow-hidden rounded-full border-2 border-white'>
          <Image width={60} height={60} alt='King Solomon' src='/solomon.png' />
        </figure>
        <div className='my-auto flex flex-col'>
          <h1 className='uppercase text-white'>King Solomon</h1>
          <h2 className='text-sm text-slate-400'>@thewiseking</h2>
        </div>
      </div>
      <MessagePanel />
    </div>
  )
}
