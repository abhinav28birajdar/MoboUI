'use client'

import React, { useState } from 'react'
import { Loader2, AlertTriangle, Smartphone, ExternalLink, Play, Sparkles } from 'lucide-react'
import { EmulatorFrame } from '../ui/EmulatorFrame'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { ComponentVisualPreview } from '../ui/ComponentVisualPreview'
import { ComponentDefinition } from '@/types'

interface LiveEmulatorProps {
  url?: string;
  status: 'starting' | 'running' | 'error' | 'stopped';
  device?: 'iphone' | 'android';
  activeComponent?: ComponentDefinition;
  framework?: string;
}

export function LiveEmulator({ 
  url, 
  status, 
  device = 'iphone', 
  activeComponent,
  framework = 'expo' 
}: LiveEmulatorProps) {
  const [deviceTheme, setDeviceTheme] = useState<'dark' | 'light'>('dark')

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-4">
      {status === 'starting' && (
        <div className="text-zinc-500 dark:text-zinc-400 flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-accent" />
          <p className="text-xs font-medium">Provisioning preview container...</p>
        </div>
      )}
      
      {status === 'running' && url ? (
        <EmulatorFrame device={device} theme={deviceTheme}>
          <iframe 
            src={url} 
            className="w-full h-full border-none bg-white"
            title="Live Preview"
            sandbox="allow-scripts allow-same-origin allow-forms"
          />
        </EmulatorFrame>
      ) : null}

      {(status === 'stopped' || status === 'error' || (!url && status !== 'starting')) && (
        <div className="flex flex-col items-center">
          <EmulatorFrame device={device} theme={deviceTheme}>
            {/* Native status header */}
            <div className="pt-8 px-6 pb-2 flex items-center justify-between text-xs opacity-70">
              <span className="font-semibold text-[11px]">9:41</span>
              <div className="flex items-center gap-1">
                <Badge variant="new" className="text-[9px] py-0 capitalize">{framework}</Badge>
              </div>
            </div>

            {/* In-device interactive preview */}
            <div className="p-5 flex-1 flex flex-col justify-between overflow-y-auto">
              <div>
                <div className="mb-4 text-center">
                  <h4 className="text-xs font-bold">{activeComponent?.name || 'Component'}</h4>
                  <p className="text-[10px] text-zinc-400 capitalize">{activeComponent?.category || 'Preview'}</p>
                </div>

                {activeComponent && (
                  <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 shadow-subtle-sm flex items-center justify-center min-h-[160px]">
                    <ComponentVisualPreview component={activeComponent} />
                  </div>
                )}
              </div>

              {/* Status footer pill */}
              <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800/80 text-center">
                <p className="text-[10px] text-zinc-500">
                  {status === 'error' ? 'Running in interactive fallback mode' : 'Interactive Client Preview'}
                </p>
              </div>
            </div>
          </EmulatorFrame>
        </div>
      )}
    </div>
  )
}
