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
      <div className="">
        <div className="">
          <Message />
        </div>
      </div>
      <div className="flex flex-row bg-slate-700 p-2 h-22">
        <div>
          <input
            type=""
            name="message"
            id="message"
            className="block w-full h-full border-0 py-1.5 placeholder:text-gray-400 text-white bg-slate-700 hover:border-slate-700"
            placeholder="Your message here..."
          />
        </div>
      </div>
    </div>
  );
}

function Message() {
  return (
    <div className="">
      <figure className="mr-5 rounded-full overflow-hidden border-white border-2">
        <Image width={60} height={60} alt="King Solomon" src="/solomon.png" />
      </figure>
      Hello
    </div>
  );
}
