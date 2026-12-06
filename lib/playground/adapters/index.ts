import type { PlaygroundFramework, PreviewAdapter, PreviewAdapterOptions } from '../types'
import { ExpoPreviewAdapter } from './ExpoPreviewAdapter'
import { FlutterPreviewAdapter } from './FlutterPreviewAdapter'
import { ReactNativeWebPreviewAdapter } from './ReactNativeWebPreviewAdapter'

export { ExpoPreviewAdapter, FlutterPreviewAdapter, ReactNativeWebPreviewAdapter }

export function createPreviewAdapter(framework: PlaygroundFramework, options: PreviewAdapterOptions = {}): PreviewAdapter {
  switch (framework) {
    case 'expo': return new ExpoPreviewAdapter()
    case 'flutter': return new FlutterPreviewAdapter(options)
    case 'react-native': return new ReactNativeWebPreviewAdapter(options)
  }
}
