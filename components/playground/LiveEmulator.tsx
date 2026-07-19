'use client'

import React from 'react'

interface LiveEmulatorProps {
  url?: string;
  status: 'starting' | 'running' | 'error' | 'stopped';
  device?: 'iphone' | 'android';
}

export function LiveEmulator({ url, status, device = 'iphone' }: LiveEmulatorProps) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-100 dark:bg-zinc-900/50 p-4">
      {status === 'starting' && (
        <div className="text-zinc-500 dark:text-zinc-400 animate-pulse flex flex-col items-center">
          <i className="fi fi-rr-spinner animate-spin text-2xl mb-2"></i>
          <p>Provisioning container...</p>
        </div>
      )}
      
      {status === 'running' && url && (
        <div className={`relative bg-black rounded-[3rem] border-[8px] border-zinc-800 shadow-xl overflow-hidden ${device === 'iphone' ? 'w-[320px] h-[650px]' : 'w-[360px] h-[740px]'}`}>
          {/* Hardware notch simulation */}
          {device === 'iphone' && (
             <div className="absolute top-0 inset-x-0 h-6 bg-black z-10 rounded-b-2xl mx-16"></div>
          )}
          <iframe 
            src={url} 
            className="w-full h-full border-none bg-white"
            title="Live Preview"
            sandbox="allow-scripts allow-same-origin allow-forms"
          />
        </div>
      )}

      {status === 'error' && (
        <div className="text-red-500 flex flex-col items-center text-center max-w-xs">
          <i className="fi fi-rr-triangle-warning text-3xl mb-2"></i>
          <p className="font-medium">Failed to connect to the preview container.</p>
          <p className="text-sm mt-1 text-red-400">Check the console for details.</p>
        </div>
      )}
    </div>
  )
}
