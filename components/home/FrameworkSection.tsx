'use client'

import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Copy, CheckCheck, Code2, Sparkles, Terminal } from 'lucide-react'
import { CopyToClipboard } from 'react-copy-to-clipboard'
import { toast } from 'sonner'

import { Card, CardContent } from '../ui/Card'
import { SectionLabel } from '../ui/SectionLabel'
import { fadeInUp, staggerContainer } from '../ui/motion-variants'

export function FrameworkSection() {
  const [copiedFramework, setCopiedFramework] = useState<string | null>(null)

  const frameworks = [
    {
      id: 'flutter',
      name: 'Flutter',
      tag: 'Material 3 & Cupertino',
      color: '#0284c7',
      features: [
        'Material 3 & Cupertino adaptive widgets',
        'Strict Dart null safety compliance',
        'Predictable widget composition',
        'State-management agnostic (Bloc, Riverpod, Provider)',
      ],
      snippet: `Widget build(BuildContext context) {
  return MoboPrimaryButton(
    label: 'Get Started',
    icon: Icons.arrow_forward_rounded,
    onPressed: () => handlePress(),
  );
}`
    },
    {
      id: 'react-native',
      name: 'React Native',
      tag: 'Bare RN & NativeWind',
      color: '#0284c7',
      features: [
        'Works with bare React Native CLI',
        'Full TypeScript strict typings',
        'Smooth 60fps Reanimated physics',
        'Accessible ARIA and TalkBack roles',
      ],
      snippet: `export const App = () => (
  <MoboButton
    label="Get Started"
    variant="primary"
    icon="arrow-right"
    onPress={handlePress}
  />
);`
    },
    {
      id: 'expo',
      name: 'Expo',
      tag: 'SDK 50+ & Router',
      color: '#09090b',
      features: [
        'Zero native build setup required',
        'First-class Expo Router file routing',
        'EAS Build & Over-The-Air ready',
        'One-click testing in Expo Snack',
      ],
      snippet: `import { MoboButton } from '@/components/ui';

export default function HomeScreen() {
  return <MoboButton label="Get Started" />;
}`
    }
  ]

  const handleCopy = (fwName: string) => {
    setCopiedFramework(fwName)
    toast.success(`Copied ${fwName} snippet!`)
    setTimeout(() => setCopiedFramework(null), 2000)
  }

  return (
    <section className="py-24 bg-zinc-50/50 dark:bg-zinc-950/60 border-b border-zinc-200/80 dark:border-zinc-800/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center mb-16">
          <SectionLabel className="mb-4 inline-block">Cross-Platform</SectionLabel>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-zinc-900 dark:text-white mb-4 tracking-tight">
            Write once, run natively everywhere.
          </h2>
          <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed">
            Every component is purpose-built and idiomatic for your stack. No heavy abstraction layers—pure native primitives.
          </p>
        </div>

        <motion.div 
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          variants={staggerContainer}
        >
          {frameworks.map((fw) => {
            const isCopied = copiedFramework === fw.name
            return (
              <motion.div key={fw.id} variants={fadeInUp}>
                <Card className="h-full flex flex-col overflow-hidden border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/70 shadow-subtle-sm hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
                  {/* Top framework bar indicator */}
                  <div className="h-1 w-full bg-accent" />
                  
                  <CardContent className="p-6 flex-1 flex flex-col">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-zinc-900 dark:text-white">
                          {fw.name}
                        </h3>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                          {fw.tag}
                        </p>
                      </div>
                      <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-900 dark:text-white">
                        <Code2 className="w-4 h-4 text-accent" />
                      </div>
                    </div>

                    {/* Code Snippet Box */}
                    <div className="relative rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-950 p-4 mb-6">
                      <div className="absolute top-2.5 right-2.5">
                        <CopyToClipboard text={fw.snippet} onCopy={() => handleCopy(fw.name)}>
                          <button
                            className="p-1.5 rounded-lg bg-zinc-800/80 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors"
                            aria-label={`Copy ${fw.name} code`}
                            title="Copy snippet"
                          >
                            {isCopied ? (
                              <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </CopyToClipboard>
                      </div>
                      <pre className="text-xs text-zinc-300 font-mono overflow-x-auto leading-relaxed pt-2">
                        <code>{fw.snippet}</code>
                      </pre>
                    </div>

                    {/* Features list */}
                    <ul className="space-y-2.5 mt-auto pt-2">
                      {fw.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5 text-xs text-zinc-600 dark:text-zinc-300 leading-normal">
                          <div className="w-4 h-4 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="w-3 h-3" />
                          </div>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
