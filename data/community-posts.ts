import { components } from './components'
import type { CommunityPost } from '@/lib/local-data'

/** Fictional editorial samples, explicitly labelled in the interface. */
export const communityAuthors = ['Maya Chen', 'Ishaan Rao', 'Sofia Reyes', 'Noah Kim', 'Amara Okafor', 'Leo Martin', 'Yuki Tanaka', 'Alex Morgan', 'Priya Shah', 'Omar Hassan', 'Elena Rossi', 'Sam Rivera']
const stories: [string, string, CommunityPost['category']][] = [
  ['A quieter primary action', 'Keep the primary action clear, reserve color for meaning, and give the label enough space at larger text sizes.', 'Components'],
  ['Cards that invite exploration', 'A compact composition with a clear hierarchy, a comfortable touch target and room for supporting details.', 'Components'],
  ['Forms that explain themselves', 'Use persistent labels and specific validation feedback to help people recover without losing their work.', 'Screens'],
  ['Motion with a purpose', 'Small state changes make an interaction responsive. Keep the final state understandable with reduced motion.', 'Animations'],
  ['Start with a calm foundation', 'A reusable foundation for a focused mobile application. Adapt spacing and typography before adding visual detail.', 'Templates'],
  ['Contrast before decoration', 'A restrained palette makes important content easier to find. Check text and surface contrast in both modes.', 'Themes'],
  ['Design for one hand', 'Place repeated actions within comfortable reach, use descriptive labels, and leave space between adjacent targets.', 'Tips'],
  ['A friendly empty state', 'Explain why the screen is empty and offer a concrete next action. An ordinary state should not feel like an error.', 'Screens'],
  ['Feedback at the right moment', 'Give immediate feedback when an action starts and announce the result without blocking the next interaction.', 'Components'],
  ['A more useful detail screen', 'Build a detail view around the decision someone is trying to make. Group related information and supporting actions.', 'Screens'],
  ['Transitions that preserve context', 'Connect the before and after states so a change feels continuous. Offer the same information without animation.', 'Animations'],
  ['A small app, a consistent system', 'Compose a starter from shared primitives. Reuse behavior as well as appearance to keep the experience consistent.', 'Templates'],
  ['Surface layers in dark mode', 'Create depth with a small change in luminance and a subtle border. Test the hierarchy in low ambient light.', 'Themes'],
  ['Write better button labels', 'Name the action and its object. A descriptive label stays useful when an icon fails or a screen reader reads it alone.', 'Tips'],
  ['Navigation that stays predictable', 'Keep top-level destinations stable and indicate the active location with more than color. Preserve state between tabs.', 'Components'],
]
export const communityPosts: CommunityPost[] = Array.from({ length: 30 }, (_, index) => {
  const story = stories[index % stories.length], component = components[(index * 3) % components.length]
  const framework = (['expo', 'flutter', 'react-native'] as const)[index % 3]
  return { id: `${component.slug}-${index + 1}`, title: index < 15 ? story[0] : `${component.name}: ${story[0].toLowerCase()}`,
    description: `${story[1]} This sample uses the ${component.name} library pattern.`, category: story[2], framework,
    author: communityAuthors[index % communityAuthors.length], componentSlug: component.slug,
    code: (framework === 'flutter' ? component.code.flutter : framework === 'expo' ? component.code.expo : component.code.reactNative) || '',
    tags: [component.category, framework, index % 2 ? 'interaction' : 'accessibility'], likes: 18 + ((index * 37) % 220),
    views: 120 + index * 79, createdAt: Date.UTC(2026, 10, 22 - Math.floor(index / 2)) }
})
