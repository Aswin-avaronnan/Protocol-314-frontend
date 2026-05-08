'use client'

interface TerminalProps {
  output: string
  mounted: boolean
}

export default function Terminal({ output, mounted }: TerminalProps) {
  return (
    <div className="lg:col-span-2 flex flex-col gap-2 h-full">
      <div className="bg-zinc-900 border-x border-t border-green-900 px-3 py-1 text-[10px] text-green-600 font-bold">
        &gt; ORACLE_RESPONSE_FEED
      </div>
      <div className="w-full flex-grow bg-black border border-green-900 p-6 overflow-y-auto shadow-inner relative min-h-[200px]">
        {/* CRT scan-line overlay */}
        <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]" />
        <div className="text-sm md:text-base leading-relaxed relative z-10">
          <span className="text-green-800 italic mr-2">
            [{mounted ? new Date().toLocaleTimeString() : '00:00:00'}]
          </span>
          {output}
        </div>
      </div>
    </div>
  )
}
