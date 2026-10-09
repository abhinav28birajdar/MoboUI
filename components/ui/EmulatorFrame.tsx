import React from 'react'
import { cn } from '@/lib/utils'

interface EmulatorFrameProps extends React.HTMLAttributes<HTMLDivElement> {
  device?: 'iphone' | 'android'
  theme?: 'dark' | 'light'
}

export function EmulatorFrame({ children, device = 'iphone', theme = 'dark', className, ...props }: EmulatorFrameProps) {
  const isIphone = device === 'iphone'
  
  return (
    <div
      className={cn(
        "relative mx-auto border-zinc-300 dark:border-zinc-800 bg-zinc-950 shadow-subtle-xl overflow-hidden transition-all duration-300",
        isIphone 
          ? "w-[300px] sm:w-[320px] h-[620px] sm:h-[640px] rounded-[48px] border-[10px] ring-1 ring-black/10 dark:ring-white/10" 
          : "w-[300px] sm:w-[320px] h-[620px] sm:h-[640px] rounded-[32px] border-[8px] ring-1 ring-black/10 dark:ring-white/10",
        className
      )}
      {...props}
    >
      {/* Top Notch / Dynamic Island */}
      <div className="absolute top-0 inset-x-0 h-7 flex justify-center items-start pt-2 z-30 pointer-events-none">
        {isIphone ? (
          <div className="w-24 h-5 bg-black rounded-full flex items-center justify-between px-2.5">
            <div className="w-2.5 h-2.5 rounded-full bg-zinc-900 border border-zinc-800" />
            <div className="w-2 h-2 rounded-full bg-zinc-900 border border-zinc-800" />
          </div>
        ) : (
          <div className="w-3.5 h-3.5 bg-black rounded-full border border-zinc-800" />
        )}
      </div>

      {/* Side buttons illusion */}
      <div className="absolute -left-[12px] top-24 w-[3px] h-10 bg-zinc-400 dark:bg-zinc-700 rounded-l" />
      <div className="absolute -left-[12px] top-38 w-[3px] h-10 bg-zinc-400 dark:bg-zinc-700 rounded-l" />
      <div className="absolute -right-[12px] top-28 w-[3px] h-14 bg-zinc-400 dark:bg-zinc-700 rounded-r" />

      {/* Bottom home indicator for iPhone */}
      {isIphone && (
        <div className="absolute bottom-2 inset-x-0 flex justify-center z-30 pointer-events-none">
          <div className="w-32 h-1 bg-zinc-400 dark:bg-zinc-600 rounded-full" />
        </div>
      )}
      
      {/* Screen Area */}
      <div className={cn("absolute inset-0 z-10 overflow-hidden flex flex-col", theme === 'dark' ? 'bg-[#0c0c0e] text-white' : 'bg-slate-50 text-zinc-900')}>
        {children}
      </div>
    </div>
  )
}
