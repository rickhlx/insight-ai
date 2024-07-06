import Image from 'next/image';

export default function Page() {
  return (
    <div className="flex justify-between flex-col h-screen">
      <div className="flex flex-row w-full py-3 px-5 bg-slate-700 h-22">
        <figure className="mr-5 rounded-full overflow-hidden border-white border-2">
          <Image width={60} height={60} alt="King Solomon" src="/solomon.png" />
        </figure>
        <div className="flex flex-col my-auto">
          <h1 className="uppercase text-white">King Solomon</h1>
          <h2 className="text-slate-400 text-sm">@thewiseking</h2>
        </div>
      </div>
      <div className="h-full flex flex-col py-5 w-2/4 mx-auto">
        <BotMessage message="Hello, my name is King Solomon. How can I help you?" />
        <HumanMessage message="Who are you?" />
      </div>
      <div className="flex flex-row bg-slate-700 p-2 h-24">
        <div>
          <input
            type=""
            name="message"
            id="message"
            className="block w-full h-full border-0 pl-10 text-lg placeholder:text-gray-400 text-white bg-slate-700 hover:border-slate-700"
            placeholder="Your message here..."
          />
        </div>
      </div>
    </div>
  );
}

function BotMessage({ message }: { message: string }) {
  return (
    <div className="flex">
      <figure className="rounded-full overflow-hidden border-white border-2 z-20">
        <Image width={60} height={60} alt="King Solomon" src="/solomon.png" />
      </figure>
      <div className="flex flex-col">
        <div className="bg-slate-300 h-fit px-5 py-2 rounded-full text-sm -mx-3 z-10">
          {message}
        </div>
        <div className="text-xs ml-2 mt-1">6:22 pm</div>
      </div>
    </div>
  );
}

function HumanMessage({ message }: { message: string }) {
  return (
    <div className="flex flex-row-reverse">
      <div className="flex flex-col">
        <div className="bg-slate-300 h-fit px-5 py-2 rounded-full text-sm -mx-3 z-10 ">
          {message}
        </div>
        <div className="text-xs mt-1">6:22 pm</div>
      </div>
    </div>
  );
}
