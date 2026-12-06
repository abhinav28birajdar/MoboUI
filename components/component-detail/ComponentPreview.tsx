'use client'
import { ComponentVisualPreview, type PreviewControls } from '@/components/ui/ComponentVisualPreview'
import { DeviceEmulator } from '@/components/emulator/DeviceEmulator'
import type { ComponentDefinition } from '@/types'
export function ComponentPreview({ component, controls = {} }: { component: ComponentDefinition; controls?: PreviewControls }) {
  return <DeviceEmulator title={component.name} code={component.code.expo}><ComponentVisualPreview component={component} controls={controls} /></DeviceEmulator>
}
