import type { FeatureSupport, PreviewFeature } from '../types'
import { WorkerPreviewAdapter } from './WorkerPreviewAdapter'

export class FlutterPreviewAdapter extends WorkerPreviewAdapter {
  readonly framework = 'flutter' as const

  async format(path: string, contents: string): Promise<string> {
    await this.ensureSession()
    const result = await this.request<{ files: Record<string, string> }>('/v1/format', 'POST', {
      files: { ...this.files, [path]: contents },
    })
    if (typeof result.files[path] !== 'string') throw new Error('Worker returned no formatted source.')
    return result.files[path]
  }

  override supports(feature: PreviewFeature): FeatureSupport {
    if (feature === 'format') return { supported: true, reason: 'Dart formatting runs in the restricted Flutter worker.' }
    if (feature === 'hot-reload') {
      return { supported: false, reason: 'Isolated Flutter Web builds rebuild and refresh. Stateful native hot reload needs a persistent local Flutter session.' }
    }
    return super.supports(feature)
  }
}
