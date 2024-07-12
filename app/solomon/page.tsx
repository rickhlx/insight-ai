import { MessagePanel } from './message-panel'

export default function ChatPage() {
  return (
    <main>
      <header className='flex bg-slate-700 px-2 py-4 sm:px-6 lg:px-8'>
        <div className='mx-3 h-20 w-20 overflow-hidden rounded-full border-2'>
          <img className='size-full' alt='King Solomon' src='/solomon.png' />
        </div>
        <div className='my-auto flex flex-col'>
          <h1 className='text-xl font-medium uppercase text-slate-100'>
            King Solomon
          </h1>
          <h2 className='text-sm text-slate-300'>@thewiseking</h2>
        </div>
      </header>
      <MessagePanel />
    </main>
  )
}
