import { getExamples } from '@/lib/playground/examples'
import { isDraft, isSafeProjectPath, readDraft, saveDraft } from '@/lib/playground/storage'
import { isRuntimeMessage, validateProjectFiles } from '@/lib/playground/adapters/BasePreviewAdapter'
import { createExpoRuntimeFiles, getExpoDependencies, ExpoPreviewAdapter } from '@/lib/playground/adapters/ExpoPreviewAdapter'
import { FlutterPreviewAdapter } from '@/lib/playground/adapters/FlutterPreviewAdapter'
import { ReactNativeWebPreviewAdapter } from '@/lib/playground/adapters/ReactNativeWebPreviewAdapter'

describe('project persistence and input boundaries', () => {
  beforeEach(() => localStorage.clear())
  test.each(['expo','flutter','react-native'] as const)('%s has interactive and diagnostic starters', framework => {
    const examples=getExamples(framework)
    expect(examples.map(e=>e.id)).toEqual(expect.arrayContaining(['counter','login','showcase','compile-error','runtime-error']))
    examples.forEach(e=>{expect(e.files[e.entry]).toBeTruthy();expect(()=>validateProjectFiles(e.files)).not.toThrow()})
    const e=examples[0], draft={framework,exampleId:e.id,activeFile:e.entry,files:e.files,updatedAt:Date.now()}
    expect(saveDraft(draft)).toBe(true)
    expect(readDraft(framework)).toEqual(draft)
  })
  test.each(['../secret','/tmp/App.tsx','a/../../b','a\\b','a//b','.env','__proto__/x.tsx'])('rejects unsafe path %s', path=>expect(isSafeProjectPath(path)).toBe(false))
  test('rejects corruption and oversized drafts',()=>{
    localStorage.setItem('moboui-playground-v1:expo','{broken')
    expect(readDraft('expo')).toBeNull()
    expect(isDraft({framework:'expo',exampleId:'counter',activeFile:'missing',files:{'App.tsx':'test'},updatedAt:1})).toBe(false)
    expect(()=>validateProjectFiles({'App.tsx':'x'.repeat(513*1024)})).toThrow('512 KiB')
  })
  test('rejects reserved runtime injection paths',()=>expect(()=>validateProjectFiles({'__moboui_entry.tsx':'code'})).toThrow())
})

describe('runtime confirmation',()=>{
  test('accepts only a matching frame, origin, session and revision',()=>{
    const frame=document.createElement('iframe');document.body.appendChild(frame)
    const data={source:'moboui-preview',type:'ready',sessionId:'one',revision:2}
    const make=(changes:MessageEventInit={})=>new MessageEvent('message',{source:frame.contentWindow,origin:'https://preview.test',data,...changes})
    expect(isRuntimeMessage(make(),frame,'https://preview.test/app','one',2)).toBe(true)
    for(const event of [make({origin:'https://attacker.test'}),make({source:window}),make({data:{...data,revision:1}}),make({data:{...data,sessionId:'another'}})])expect(isRuntimeMessage(event,frame,'https://preview.test/app','one',2)).toBe(false)
    frame.remove()
  })
  test('Expo wrapper preserves user files and confirms mounted application',()=>{
    const files=createExpoRuntimeFiles({'App.tsx':'export default function App(){return null}','components/Button.tsx':'export const Button=()=>null'},'session',3,'https://moboui.test')
    expect(files['components/Button.tsx'].contents).toContain('Button')
    expect(files['__moboui_user_app.tsx'].contents).toContain('export default')
    expect(files['App.js'].contents).toContain('<UserApp /><RuntimeReady />')
    expect(files['App.js'].contents).toContain('https://moboui.test')
  })
  test('dependencies accept versions and reject remote execution declarations',()=>{
    expect(getExpoDependencies({'package.json':JSON.stringify({dependencies:{lodash:'4.17.21',react:'19.0.0'}})})).toEqual({lodash:{version:'4.17.21'}})
    expect(()=>getExpoDependencies({'package.json':JSON.stringify({dependencies:{custom:'https://bad.test/package.tgz'}})})).toThrow('Unsupported dependency')
  })
  test.each([ExpoPreviewAdapter,FlutterPreviewAdapter,ReactNativeWebPreviewAdapter])('adapter initialization is idle and native APIs are unsupported',async Adapter=>{
    const adapter=new Adapter()
    await adapter.initialize(getExamples(adapter.framework)[0].files)
    expect(adapter.getStatus()).toBe('idle')
    expect(adapter.supports('web').supported).toBe(true)
    expect(adapter.supports('native-ios').supported).toBe(false)
    expect(adapter.supports('native-modules').supported).toBe(false)
    await adapter.dispose()
  })
})
