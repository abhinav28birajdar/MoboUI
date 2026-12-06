import type { FeatureSupport, PreviewFeature } from '../types'
import { WorkerPreviewAdapter } from './WorkerPreviewAdapter'

export class ReactNativeWebPreviewAdapter extends WorkerPreviewAdapter {
  readonly framework = 'react-native' as const

  override supports(feature: PreviewFeature): FeatureSupport {
    if (feature === 'hot-reload') {
      return { supported: true, reason: 'The Vite worker uses React Fast Refresh. Compatible component edits preserve state; changing component signatures or restarting can reset it.' }
    }
    return super.supports(feature)
  }
}
