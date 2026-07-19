import { BlogPost } from '@/types'

export const blogPosts: BlogPost[] = [
  {
    slug: 'building-a-design-system-for-flutter-in-2025',
    title: 'Building a Design System for Flutter in 2025',
    excerpt: 'Learn how to architect a scalable and maintainable design system for your Flutter applications that grows with your team.',
    coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&q=80',
    author: {
      name: 'Abhinav Birajdar',
      role: 'Creator',
      avatar: 'https://ui-avatars.com/api/?name=Abhinav+Birajdar&background=6366f1&color=fff',
    },
    publishedAt: '2025-01-15T10:00:00Z',
    updatedAt: '2025-01-20T10:00:00Z',
    readingTime: 8,
    views: 4200,
    likes: 312,
    tags: ['Flutter', 'Design'],
    featured: true,
    series: 'Flutter Mastery',
    content: `## Introduction

Every successful application eventually reaches a point where copying widgets between screens becomes unsustainable. Developers start modifying buttons individually, designers introduce inconsistent spacing, and maintaining themes becomes increasingly difficult.

A design system provides a **single source of truth** for your application's visual language. Instead of rebuilding components repeatedly, teams create reusable building blocks that can be shared across multiple projects.

By 2025, Flutter has evolved significantly, making it easier than ever to create powerful, maintainable design systems.

---

## Why You Need a Design System

A design system isn't just a UI kit—it's an investment in your team's velocity and your product's quality.

* ✅ Consistent UI across every screen
* ✅ Faster feature development
* ✅ Easier onboarding for new developers
* ✅ Better collaboration between designers and developers
* ✅ Centralized theming — change once, update everywhere
* ✅ Improved accessibility out of the box
* ✅ Reduced code duplication and technical debt
* ✅ Easier maintenance over time

---

## Project Structure

A scalable folder structure is the foundation of a great design system. Here's a battle-tested approach:

\`\`\`text
lib/
 ├── core/
 │   ├── theme/          # ThemeData, ColorScheme, ThemeExtensions
 │   ├── tokens/         # Design tokens (colors, spacing, radii)
 │   └── typography/     # TextTheme, font styles
 │
 ├── components/
 │   ├── buttons/        # Primary, Secondary, Outlined, Icon
 │   ├── cards/          # Standard, Elevated, Outlined
 │   ├── inputs/         # TextField, SearchBar, Dropdown
 │   ├── dialogs/        # Alert, Confirm, Custom
 │   └── navigation/     # BottomNav, AppBar, Drawer
 │
 ├── layouts/            # Responsive wrappers, scaffolds
 ├── screens/            # Feature screens
 └── utils/              # Extensions, helpers
\`\`\`

> **Pro Tip:** Keep components stateless wherever possible. Stateless widgets are easier to test, preview, and document.

---

## Design Tokens

Design tokens are the DNA of your design system. They are the smallest units of your design decisions — stored as constants and referenced everywhere.

**Colors**

| Token | Value | Usage |
| :--- | :--- | :--- |
| Primary | \`#2563EB\` | CTAs, links, focus states |
| Secondary | \`#7C3AED\` | Accents, badges |
| Success | \`#22C55E\` | Confirmations, positive states |
| Error | \`#EF4444\` | Errors, destructive actions |
| Warning | \`#F59E0B\` | Alerts, caution messages |
| Surface | \`#F8FAFC\` | Card backgrounds |
| Background | \`#FFFFFF\` | Page backgrounds |
| On-Primary | \`#FFFFFF\` | Text on primary color |

**Spacing Scale**

\`\`\`dart
abstract class AppSpacing {
  static const double xs = 4.0;
  static const double sm = 8.0;
  static const double md = 16.0;
  static const double lg = 24.0;
  static const double xl = 32.0;
  static const double xxl = 48.0;
  static const double xxxl = 64.0;
}
\`\`\`

**Border Radius**

\`\`\`dart
abstract class AppRadius {
  static const double sm = 4.0;
  static const double md = 8.0;
  static const double lg = 12.0;
  static const double xl = 16.0;
  static const double full = 999.0;
}
\`\`\`

---

## Typography

A typography system eliminates guesswork. Define once, use everywhere.

**Type Scale**

| Style | Size | Weight | Line Height |
| :--- | :--- | :--- | :--- |
| Display | 40 | 700 | 1.2 |
| Heading 1 | 32 | 700 | 1.25 |
| Heading 2 | 28 | 600 | 1.3 |
| Heading 3 | 24 | 600 | 1.35 |
| Title | 20 | 600 | 1.4 |
| Body Large | 18 | 400 | 1.6 |
| Body | 16 | 400 | 1.6 |
| Caption | 14 | 400 | 1.5 |
| Small | 12 | 400 | 1.4 |
| Overline | 11 | 500 | 1.4 |

\`\`\`dart
abstract class AppTypography {
  static const String fontFamily = 'Inter';

  static TextStyle get displayLarge => const TextStyle(
    fontFamily: fontFamily,
    fontSize: 40,
    fontWeight: FontWeight.w700,
    height: 1.2,
    letterSpacing: -0.5,
  );

  static TextStyle get bodyMedium => const TextStyle(
    fontFamily: fontFamily,
    fontSize: 16,
    fontWeight: FontWeight.w400,
    height: 1.6,
  );
}
\`\`\`

---

## Reusable Components

Your component library is the beating heart of your design system. Every component should be production-ready from day one.

**Component Checklist**

- [ ] Primary Button
- [ ] Secondary Button
- [ ] Outlined Button
- [ ] Text Button
- [ ] Icon Button
- [ ] FAB (Floating Action Button)
- [ ] Text Field (with validation)
- [ ] Search Bar
- [ ] Dropdown / Select
- [ ] Checkbox & Radio
- [ ] Switch / Toggle
- [ ] Cards (Standard, Elevated, Outlined)
- [ ] Avatar (image, initials, placeholder)
- [ ] Badge / Chip
- [ ] Snackbar / Toast
- [ ] Dialog (alert, confirm, custom)
- [ ] Bottom Sheet
- [ ] Navigation Bar
- [ ] Tab Bar
- [ ] Empty State
- [ ] Loading Indicators (spinner, skeleton, shimmer)
- [ ] Divider
- [ ] Tag / Label

**Every component must support:**
- ☀️ Light mode
- 🌙 Dark mode
- 🚫 Disabled state
- ⏳ Loading state
- ❌ Error state
- 📱 Responsive sizing

---

## Theme Management

Never hardcode colors. Flutter's ThemeData and Material 3 make dynamic theming straightforward.

\`\`\`dart
ThemeData buildLightTheme() {
  return ThemeData(
    useMaterial3: true,
    colorScheme: ColorScheme.fromSeed(
      seedColor: const Color(0xFF2563EB),
      brightness: Brightness.light,
    ),
    textTheme: AppTypography.textTheme,
    extensions: [
      AppColorExtension.light,
      AppSpacingExtension.standard,
    ],
  );
}

ThemeData buildDarkTheme() {
  return ThemeData(
    useMaterial3: true,
    colorScheme: ColorScheme.fromSeed(
      seedColor: const Color(0xFF2563EB),
      brightness: Brightness.dark,
    ),
    textTheme: AppTypography.textTheme,
    extensions: [
      AppColorExtension.dark,
      AppSpacingExtension.standard,
    ],
  );
}
\`\`\`

---

## Component Documentation

Well-documented components are the difference between a design system that gets adopted and one that gets ignored.

Every component should document:

1. **Purpose** — What problem does this component solve?
2. **Usage** — When and where to use it (and when *not* to)
3. **Properties** — Full API reference with types and defaults
4. **Variants** — All visual variants with screenshots
5. **States** — Default, hover, active, disabled, loading, error
6. **Accessibility** — ARIA roles, keyboard support, contrast
7. **Examples** — Real code snippets, not just pseudocode
8. **Do's and Don'ts** — Common misuse patterns to avoid

---

## Accessibility

Accessibility is not optional. It's a mark of quality.

**WCAG 2.1 AA Checklist**

* ✔ Minimum touch target: **48×48dp**
* ✔ Color contrast ratio: **4.5:1** for normal text, **3:1** for large
* ✔ Semantic labels on all interactive elements
* ✔ Screen reader support (TalkBack / VoiceOver)
* ✔ Respect system font scaling
* ✔ Never rely on color alone to convey information
* ✔ Provide text alternatives for all images
* ✔ Logical focus order
* ✔ Keyboard navigation support
* ✔ Reduced motion support (\`MediaQuery.reduceMotion\`)

---

## Testing

A design system without tests is a liability, not an asset.

**Widget Tests** — Verify component behavior and props
\`\`\`dart
testWidgets('AppButton shows loading indicator when isLoading is true', (tester) async {
  await tester.pumpWidget(
    MaterialApp(
      home: AppButton(label: 'Submit', isLoading: true, onPressed: () {}),
    ),
  );
  expect(find.byType(CircularProgressIndicator), findsOneWidget);
});
\`\`\`

**Golden Tests** — Catch unintended visual regressions
\`\`\`dart
testWidgets('AppButton golden test', (tester) async {
  await tester.pumpWidget(buildTestApp(const AppButton(label: 'Primary')));
  await expectLater(find.byType(AppButton), matchesGoldenFile('goldens/app_button.png'));
});
\`\`\`

**Integration Tests** — Validate real user flows end-to-end

---

## Performance Considerations

A design system should make your app faster, not slower.

* Use \`const\` constructors everywhere possible
* Prefer \`RepaintBoundary\` for heavy animated components
* Lazy-load images with caching (e.g., \`cached_network_image\`)
* Avoid unnecessary rebuilds with selective \`Consumer\` widgets
* Profile with Flutter DevTools regularly

---

## Publishing Your Design System

Once mature, publish your design system as a private package for team sharing.

\`\`\`yaml
# pubspec.yaml for your design system package
name: myapp_design_system
version: 1.0.0
description: MOBOUI component library for Flutter

environment:
  sdk: '>=3.0.0 <4.0.0'
  flutter: '>=3.10.0'

dependencies:
  flutter:
    sdk: flutter
  google_fonts: ^6.1.0
\`\`\`

---

## Conclusion

A design system isn't just a UI library — it's the foundation of scalable Flutter development. By investing in reusable components, centralized theming, thorough documentation, and accessibility from the start, teams can dramatically improve productivity while delivering consistent, beautiful user experiences.

Whether you're building a startup MVP or an enterprise application, a well-crafted design system will save hundreds of development hours over the product's lifetime. Start small, stay consistent, and grow it iteratively alongside your product.`
  },
  {
    slug: 'react-native-vs-expo',
    title: 'React Native vs Expo: Which Should You Choose in 2025?',
    excerpt: 'A comprehensive, opinionated comparison between bare React Native and Expo — including when each shines and when it fails.',
    coverImage: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=1200&q=80',
    author: {
      name: 'Abhinav Birajdar',
      role: 'Creator',
      avatar: 'https://ui-avatars.com/api/?name=Abhinav+Birajdar&background=6366f1&color=fff',
    },
    publishedAt: '2025-01-10T09:00:00Z',
    updatedAt: '2025-01-12T09:00:00Z',
    readingTime: 6,
    views: 3100,
    likes: 241,
    tags: ['React Native', 'Expo'],
    featured: false,
    content: `## Overview

The question "React Native or Expo?" has been debated endlessly — but in 2025, the answer is clearer than ever. Let's break down both options with real, practical guidance.

---

## What is React Native?

React Native (bare CLI) gives you direct access to native Android and iOS APIs. You write JavaScript/TypeScript that bridges to native code, with full control over every layer of the stack.

**Strengths**
* Full native module access
* Maximum customization of the build pipeline
* Better control over performance optimizations
* Enterprise-grade flexibility
* No managed abstraction layers

**Weaknesses**
* Longer initial setup time
* Requires Xcode and Android Studio knowledge
* Managing native dependencies can be complex
* OTA updates require third-party tooling (e.g., CodePush)

---

## What is Expo?

Expo is a framework and platform built on top of React Native. It provides a managed development environment, cloud build services (EAS Build), OTA updates (EAS Update), and a rich set of pre-built native APIs.

**Strengths**
* Zero-config setup — start coding in minutes
* Built-in OTA updates via EAS Update
* Cloud builds — no Mac required for iOS builds
* Rich SDK: camera, notifications, location, and 50+ more
* Excellent developer experience and documentation
* Expo Router for file-based navigation (like Next.js)

**Weaknesses**
* Some community libraries still require bare workflow / prebuild
* Less direct control over native build configuration
* Managed workflow has a larger initial bundle size

---

## Expo Prebuild: The Middle Ground

In 2025, Expo's **Prebuild** feature largely dissolves the old binary choice. You can use Expo's tooling and SDK while still ejecting to native code when needed.

\`\`\`bash
# Generate native ios/ and android/ directories on demand
npx expo prebuild
\`\`\`

This means you get Expo's DX benefits without sacrificing native flexibility.

---

## Feature Comparison

| Feature | React Native CLI | Expo (Managed) | Expo (Prebuild) |
| :--- | :---: | :---: | :---: |
| Setup time | 30–60 min | 5 min | 10 min |
| OTA updates | ❌ (manual) | ✅ | ✅ |
| Cloud builds | ❌ | ✅ (EAS) | ✅ (EAS) |
| Custom native modules | ✅ | ⚠️ Limited | ✅ |
| File-based routing | ❌ | ✅ (Expo Router) | ✅ (Expo Router) |
| TypeScript first | ✅ | ✅ | ✅ |
| Recommended for beginners | ❌ | ✅ | ✅ |

---

## When to Choose Expo

* You're learning React Native for the first time
* Building an MVP and need to move fast
* Small to medium team without native iOS/Android engineers
* You want CI/CD without owning build infrastructure
* You need OTA updates without app store review delays
* You're building a greenfield project in 2025

---

## When to Choose React Native CLI

* You need to integrate a native SDK with no Expo support
* Enterprise app with an existing native codebase
* You require fine-grained control over the native build system
* Your app has unusual performance requirements at the native layer
* You have dedicated iOS/Android engineers on the team

---

## The Verdict

**For 99% of projects starting in 2025: start with Expo.**

Expo has matured dramatically. EAS Build removes the biggest historical pain point (cloud iOS builds without a Mac). Expo Router brings the ergonomics of Next.js to mobile. And Prebuild means you're never truly locked in.

Reach for React Native CLI only when you have a concrete, specific need that Expo cannot satisfy — not out of habit or assumption.

> "The best tool is the one that ships your product. For most teams in 2025, that tool is Expo."

---

## Getting Started

\`\`\`bash
# Start a new Expo project with TypeScript
npx create-expo-app@latest MyApp --template

# Or use the blank TypeScript template
npx create-expo-app@latest MyApp -t expo-template-blank-typescript
\`\`\`

For React Native CLI:

\`\`\`bash
npx @react-native-community/cli@latest init MyApp --template react-native-template-typescript
\`\`\``
  },
  {
    slug: 'accessible-mobile-ui',
    title: 'Accessible Mobile UI: Implementing WCAG for Native Apps',
    excerpt: 'Accessibility isn\'t a checkbox — it\'s a design principle. A practical guide to building inclusive mobile apps that work for everyone.',
    coverImage: 'https://images.unsplash.com/photo-1573164713988-8665fc963095?w=1200&q=80',
    author: {
      name: 'Abhinav Birajdar',
      role: 'Creator',
      avatar: 'https://ui-avatars.com/api/?name=Abhinav+Birajdar&background=6366f1&color=fff',
    },
    publishedAt: '2025-01-05T14:30:00Z',
    updatedAt: '2025-01-07T14:30:00Z',
    readingTime: 7,
    views: 2800,
    likes: 198,
    tags: ['Accessibility', 'Design'],
    featured: false,
    content: `## Why Accessibility Matters

Accessibility isn't just a legal requirement or a feature for a niche audience. It's a quality signal. Apps built with accessibility in mind are easier to use for *everyone* — including users in bright sunlight, users with temporary injuries, elderly users, and users with permanent disabilities.

In 2025, 1 in 6 people globally live with some form of disability. Building accessible apps isn't optional — it's good engineering.

---

## The Four Pillars: POUR

The Web Content Accessibility Guidelines (WCAG 2.1) are built on four principles, known as **POUR**:

1. **Perceivable** — Information must be presentable in ways all users can perceive
2. **Operable** — UI components must be operable by all users
3. **Understandable** — Content and operation must be understandable
4. **Robust** — Content must be interpreted by a wide variety of assistive technologies

---

## 1. Color Contrast

Color contrast is the most commonly violated accessibility requirement — and one of the easiest to fix.

| Text Type | Minimum Contrast | Enhanced (AAA) |
| :--- | :---: | :---: |
| Normal text (< 18pt) | 4.5:1 | 7:1 |
| Large text (≥ 18pt bold) | 3:1 | 4.5:1 |
| UI components & graphics | 3:1 | — |

**Tools to check contrast:**
* [Colour Contrast Analyser](https://www.tpgi.com/color-contrast-checker/)
* [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/)
* Figma plugins: Contrast, A11y Annotation Kit

---

## 2. Touch Target Sizes

Small touch targets frustrate everyone. WCAG 2.1 AA recommends a minimum of **44×44 CSS pixels**. Google Material Design specifies **48×48dp**.

\`\`\`dart
// Flutter: ensure minimum touch target
SizedBox(
  width: 48,
  height: 48,
  child: IconButton(
    icon: const Icon(Icons.close),
    onPressed: () {},
    tooltip: 'Close dialog',
  ),
)
\`\`\`

\`\`\`jsx
// React Native: use hitSlop to extend touch area without changing visual size
<TouchableOpacity
  hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
  onPress={handleClose}
  accessibilityLabel="Close dialog"
  accessibilityRole="button"
>
  <CloseIcon />
</TouchableOpacity>
\`\`\`

---

## 3. Screen Readers

Screen readers (TalkBack on Android, VoiceOver on iOS) read content aloud and allow touch-free navigation. Your app must make sense when listened to, not just seen.

**React Native — Key Props**
\`\`\`jsx
<View
  accessible={true}
  accessibilityLabel="Profile photo of Abhinav Birajdar"
  accessibilityRole="image"
>
  <Image source={{ uri: profileUrl }} />
</View>
\`\`\`

**Flutter — Key Widgets**
\`\`\`dart
Semantics(
  label: 'Profile photo of Abhinav Birajdar',
  image: true,
  child: Image.network(profileUrl),
)
\`\`\`

**Common Screen Reader Roles**
* \`button\` — tappable actions
* \`link\` — navigates to another screen or URL
* \`image\` — visual content
* \`header\` — section headings
* \`text\` — body content
* \`search\` — search input fields
* \`checkbox\` / \`radio\` / \`switch\` — selection controls

---

## 4. Dynamic Font Sizes

Users set font sizes in system settings for a reason. Your app must respect this.

\`\`\`dart
// Flutter: always use textScaler-aware sizing
Text(
  'Hello World',
  style: Theme.of(context).textTheme.bodyMedium, // scales with system settings
)

// Never do this:
// Text('Hello World', style: TextStyle(fontSize: 16)) // ignores user preference
\`\`\`

\`\`\`jsx
// React Native: allow font scaling (default behavior — don't disable it)
<Text allowFontScaling={true} style={styles.body}>Hello World</Text>
\`\`\`

---

## 5. Focus Order

Keyboard and switch-access users navigate your app by moving focus between elements. The order must be logical — typically left-to-right, top-to-bottom.

**Common Focus Order Mistakes:**
* Modal opens but focus stays behind the modal overlay
* Form jumps to submit button before all fields
* Drawer opens but focus stays on the trigger button
* Focus disappears when an element is removed from the tree

---

## 6. Color Is Not the Only Signal

Never use color as the *sole* means of conveying information.

❌ "Fields highlighted in red are required"
✅ "Required fields are marked with a red asterisk (*) and labeled as 'Required'"

❌ A success/error state communicated only by green/red color
✅ A success/error state with a color, icon, and text label

---

## 7. Motion & Animation

Some users have vestibular disorders that make animations physically uncomfortable or dangerous. Always respect the system's reduced-motion preference.

\`\`\`dart
// Flutter: check for reduced motion
final bool reduceMotion = MediaQuery.of(context).disableAnimations;

AnimationController controller = AnimationController(
  duration: reduceMotion ? Duration.zero : const Duration(milliseconds: 300),
  vsync: this,
);
\`\`\`

\`\`\`jsx
// React Native
import { AccessibilityInfo } from 'react-native';

const [reduceMotion, setReduceMotion] = useState(false);

useEffect(() => {
  AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
}, []);
\`\`\`

---

## Quick Accessibility Audit Checklist

Run through this before every release:

- [ ] All images have descriptive \`accessibilityLabel\` or \`alt\` text
- [ ] Interactive elements have clear accessibility roles
- [ ] Color contrast passes WCAG AA (4.5:1 for body text)
- [ ] Touch targets are at least 44×44dp
- [ ] Font sizes scale correctly with system settings
- [ ] Screen reader announces logical focus order
- [ ] No information conveyed by color alone
- [ ] Reduced motion preference is respected
- [ ] Error messages include both icon and descriptive text
- [ ] Loading states are announced to screen readers

---

## Conclusion

Building accessible mobile apps isn't harder — it just requires intentional decisions made early. When you design with accessibility in mind from the start, you end up with cleaner code, better UX for everyone, and an app that stands apart from the majority that ignore these standards.

Start with the basics: contrast, labels, touch targets, and font scaling. Then build from there.`
  },
  {
    slug: 'moboui-v2-whats-new',
    title: 'MOBOUI v2.0 — What\'s New and What\'s Next',
    excerpt: 'A deep dive into everything new in MOBOUI v2.0: 120+ components, Flutter support, the new playground, and a look at what\'s coming.',
    coverImage: 'https://images.unsplash.com/photo-1561736778-92e52a7769ef?w=1200&q=80',
    author: {
      name: 'Abhinav Birajdar',
      role: 'Creator',
      avatar: 'https://ui-avatars.com/api/?name=Abhinav+Birajdar&background=6366f1&color=fff',
    },
    publishedAt: '2025-01-01T12:00:00Z',
    updatedAt: '2025-01-03T12:00:00Z',
    readingTime: 4,
    views: 5800,
    likes: 487,
    tags: ['Release', 'Community'],
    featured: true,
    content: `## Hello, MOBOUI v2.0

After months of development, community feedback, and hundreds of design iterations, we're thrilled to ship MOBOUI v2.0. This is our biggest release yet — a complete rethinking of what a mobile UI component library should be.

Here's everything that's new.

---

## 🚀 What's New in v2.0

### 120+ Production-Ready Components

We've more than doubled the component count from v1.0. Every component ships with:
* Full light and dark mode support
* Multiple variants and states
* One-click code copy
* Flutter and React Native implementations
* Accessibility metadata

### Multi-Platform Support

MOBOUI now officially supports both **Flutter** and **React Native**. Every component has a platform toggle — switch between implementations instantly in the docs.

### The New Playground

The redesigned Playground lets you configure components visually and see the resulting code update in real time. Change a prop, get the code. No more guessing.

**Playground features:**
* Live prop editor
* Light/dark mode toggle
* Platform switcher (Flutter / React Native)
* Code copy with syntax highlighting
* Export to CodeSandbox or DartPad

### Theme Customization

Generate a complete custom theme from a single seed color — we built a visual Theme Builder directly into the docs. Your generated theme includes tokens for every component.

### Improved Search

Find any component in under 2 keystrokes. The new search indexes component names, tags, descriptions, and even code examples.

### Community Submissions

MOBOUI is now open to community component submissions. If you've built a component you're proud of, submit it via our GitHub repo and it could be featured in the library.

---

## Performance Improvements

v2.0 is significantly faster than v1.0:

| Metric | v1.0 | v2.0 | Improvement |
| :--- | :---: | :---: | :---: |
| Page load (cold) | 3.2s | 0.9s | 72% faster |
| Search response | 280ms | 40ms | 86% faster |
| Component render | 180ms | 35ms | 81% faster |
| Lighthouse score | 71 | 97 | +26 points |

---

## What's Coming in v2.x

We're already building the next wave of features:

**Q1 2025**
- [ ] Figma plugin — sync MOBOUI tokens to your Figma files
- [ ] CLI installer — \`npx moboui add button\` to scaffold components directly into your project

**Q2 2025**
- [ ] AI component generation — describe a component in plain English, get production-ready code
- [ ] Design tokens export — export to CSS variables, Dart constants, or JSON

**Q3 2025**
- [ ] VS Code extension — component preview and autocomplete in your editor
- [ ] Storybook integration — auto-generate stories from MOBOUI components

---

## A Note from the Creator

MOBOUI started as a side project to solve my own problem: there was no high-quality, production-ready component reference for mobile developers. Every web developer had Shadcn, Radix, MUI — mobile developers had... blog posts.

v2.0 is a huge milestone, but it's still just the beginning. Thank you to every developer who shared feedback, opened issues, and submitted components. This is your library as much as it is mine.

Here's to building great mobile products together. 🎉

— Abhinav`
  },
  {
    slug: 'dark-mode-best-practices',
    title: 'Dark Mode Best Practices in React Native',
    excerpt: 'Implementing dark mode correctly in React Native requires more than swapping colors. A practical guide to doing it right.',
    coverImage: 'https://images.unsplash.com/photo-1571171637578-41bc2dd41cd2?w=1200&q=80',
    author: {
      name: 'Abhinav Birajdar',
      role: 'Creator',
      avatar: 'https://ui-avatars.com/api/?name=Abhinav+Birajdar&background=6366f1&color=fff',
    },
    publishedAt: '2024-12-20T08:15:00Z',
    updatedAt: '2024-12-22T08:15:00Z',
    readingTime: 5,
    views: 2400,
    likes: 176,
    tags: ['React Native', 'Design'],
    featured: false,
    content: `## The Problem with "Just Invert the Colors"

Dark mode is not a simple color inversion. Apps that implement it that way look jarring, lose hierarchy, and often introduce accessibility issues. Done well, dark mode is a complete alternate visual language — not just black where white was.

---

## Detecting System Appearance

Always follow the system setting as the default, with an optional user override.

\`\`\`jsx
import { useColorScheme } from 'react-native';

function App() {
  const systemTheme = useColorScheme(); // 'light' | 'dark' | null
  const [userTheme, setUserTheme] = useState(null); // overrides system
  const theme = userTheme ?? systemTheme ?? 'light';

  return (
    <ThemeProvider value={theme === 'dark' ? darkTheme : lightTheme}>
      <Navigation />
    </ThemeProvider>
  );
}
\`\`\`

---

## Building a Proper Color Palette

Light and dark palettes are different designs, not inverses of each other.

**Key principles:**
* Dark mode backgrounds are **dark grey**, not pure black (\`#000000\`) — pure black causes harsh contrast and eye strain on OLED screens. Use \`#121212\` or \`#1C1C1E\`.
* Surface layers use **slightly lighter greys** to create elevation hierarchy without shadows.
* Saturated colors may need to be **desaturated** in dark mode to avoid vibrating against dark backgrounds.
* White text on dark backgrounds should be **slightly off-white** (e.g., \`rgba(255,255,255,0.87)\`), not pure white.

**Example palette:**

\`\`\`typescript
export const colors = {
  light: {
    background: '#FFFFFF',
    surface: '#F8FAFC',
    surfaceElevated: '#F1F5F9',
    border: '#E2E8F0',
    textPrimary: '#0F172A',
    textSecondary: '#64748B',
    textDisabled: '#CBD5E1',
    primary: '#2563EB',
    primaryContainer: '#EFF6FF',
  },
  dark: {
    background: '#121212',
    surface: '#1E1E1E',
    surfaceElevated: '#2A2A2A',
    border: '#333333',
    textPrimary: 'rgba(255,255,255,0.87)',
    textSecondary: 'rgba(255,255,255,0.60)',
    textDisabled: 'rgba(255,255,255,0.38)',
    primary: '#60A5FA', // lighter blue for dark mode
    primaryContainer: '#1E3A5F',
  },
};
\`\`\`

---

## Elevation in Dark Mode

Material Design 3 uses **tonal elevation** in dark mode: surfaces at higher elevations use slightly lighter tones (overlays of white at low opacity) rather than shadows.

\`\`\`javascript
// Tonal elevation values for dark mode
const darkElevation = {
  level0: 'transparent',       // 0% overlay
  level1: 'rgba(255,255,255,0.05)',  // Cards
  level2: 'rgba(255,255,255,0.08)',  // Menus, drawers
  level3: 'rgba(255,255,255,0.11)',  // FAB
  level4: 'rgba(255,255,255,0.12)',  // Bottom sheets
  level5: 'rgba(255,255,255,0.14)',  // Navigation bars
};
\`\`\`

---

## Images and Media in Dark Mode

Images don't automatically adapt to dark mode. Options:

1. **Reduce image brightness slightly** with a dark overlay (\`rgba(0,0,0,0.1)\`)
2. **Provide dark-mode variants** for icon/illustration assets (especially for flat illustrations)
3. **Use adaptive icons** — different assets for light vs dark context

\`\`\`jsx
const { dark } = useTheme();

// Adaptive image based on theme
<Image
  source={dark ? require('./logo-dark.png') : require('./logo-light.png')}
  style={[styles.logo, dark && { opacity: 0.9 }]}
/>
\`\`\`

---

## Testing Dark Mode

Don't rely only on visual inspection. Test systematically:

**Device Testing**
- Toggle system dark mode on both iOS and Android
- Test at all hours (night mode scheduler sometimes differs)
- Test on OLED and LCD screens — they behave differently

**Automated Testing**
\`\`\`jsx
// Render in both themes in your tests
it('renders correctly in dark mode', () => {
  const { toJSON } = render(
    <ThemeProvider value={darkTheme}>
      <MyComponent />
    </ThemeProvider>
  );
  expect(toJSON()).toMatchSnapshot();
});
\`\`\`

---

## Common Dark Mode Mistakes

❌ Pure black (\`#000000\`) background
✅ Dark grey (\`#121212\`) background

❌ Pure white (\`#FFFFFF\`) text on dark background
✅ Off-white (\`rgba(255,255,255,0.87)\`) text

❌ Identical shadows in dark mode
✅ Tonal elevation overlays instead of shadows

❌ Saturated brand colors unchanged in dark mode
✅ Lighter, less saturated variants for dark backgrounds

❌ Converting a light-only app to dark mode as an afterthought
✅ Designing for both themes from day one

---

## Conclusion

Great dark mode is invisible — users don't think about it, they just prefer your app in the evening. Invest in a proper dual palette, test on real devices, and design for both themes from the beginning. The payoff in user satisfaction is well worth the effort.`
  },
  {
    slug: 'animating-with-flutter',
    title: "Mastering Flutter Animations with AnimationController",
    excerpt: 'A hands-on guide to Flutter animations — from basic fades to complex staggered sequences and Hero transitions.',
    coverImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&q=80',
    author: {
      name: 'Abhinav Birajdar',
      role: 'Creator',
      avatar: 'https://ui-avatars.com/api/?name=Abhinav+Birajdar&background=6366f1&color=fff',
    },
    publishedAt: '2024-12-15T11:45:00Z',
    updatedAt: '2024-12-17T11:45:00Z',
    readingTime: 9,
    views: 3600,
    likes: 289,
    tags: ['Flutter', 'Tutorial'],
    featured: false,
    series: 'Flutter Mastery',
    content: `## Why Animations Matter

Animations aren't decoration — they're communication. A well-timed transition tells the user what just happened and what to expect next. Flutter's animation system is one of the most powerful in mobile development; let's make the most of it.

---

## Core Concepts

Before diving into code, understand three fundamental building blocks:

**AnimationController** — The engine. Drives an animation between 0.0 and 1.0 over a duration.

**Tween** — The translator. Maps the 0.0–1.0 value to a useful range (colors, sizes, positions).

**CurvedAnimation** — The personality. Applies an easing curve to the animation progress.

\`\`\`dart
class _MyAnimatedWidgetState extends State<MyAnimatedWidget>
    with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  late Animation<double> _opacity;
  late Animation<Offset> _slide;

  @override
  void initState() {
    super.initState();

    _controller = AnimationController(
      duration: const Duration(milliseconds: 400),
      vsync: this,
    );

    _opacity = Tween<double>(begin: 0.0, end: 1.0).animate(
      CurvedAnimation(parent: _controller, curve: Curves.easeOut),
    );

    _slide = Tween<Offset>(
      begin: const Offset(0, 0.1),
      end: Offset.zero,
    ).animate(
      CurvedAnimation(parent: _controller, curve: Curves.easeOut),
    );
  }

  @override
  void dispose() {
    _controller.dispose(); // Always dispose!
    super.dispose();
  }
}
\`\`\`

---

## Fade Transition

The simplest and most useful animation. Use it for any appearing/disappearing UI.

\`\`\`dart
FadeTransition(
  opacity: _opacity,
  child: SlideTransition(
    position: _slide,
    child: const MyCard(),
  ),
)
\`\`\`

---

## Hero Animations

Hero animations create shared-element transitions between screens. Flutter handles the interpolation automatically — you just tag the widgets.

\`\`\`dart
// Screen A: the source
GestureDetector(
  onTap: () => Navigator.push(context, MaterialPageRoute(
    builder: (_) => const ProductDetailScreen(),
  )),
  child: Hero(
    tag: 'product-image-\${product.id}', // Must be unique and match destination
    child: Image.network(product.imageUrl),
  ),
)

// Screen B: the destination
Hero(
  tag: 'product-image-\${product.id}',
  child: Image.network(product.imageUrl),
)
\`\`\`

**Hero animation rules:**
* The \`tag\` must be identical on both screens
* Only one Hero with a given tag can exist on screen at a time
* Works automatically with \`Navigator.push\` — no extra setup needed

---

## Staggered Animations

Staggered animations offset multiple animations in time, creating a cascading effect that feels polished and intentional.

\`\`\`dart
class StaggeredListAnimation extends StatefulWidget {
  final List<Widget> children;
  const StaggeredListAnimation({required this.children, super.key});

  @override
  State<StaggeredListAnimation> createState() => _StaggeredListAnimationState();
}

class _StaggeredListAnimationState extends State<StaggeredListAnimation>
    with SingleTickerProviderStateMixin {
  late AnimationController _controller;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      duration: Duration(milliseconds: 600 + (widget.children.length * 80)),
      vsync: this,
    )..forward();
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: widget.children.asMap().entries.map((entry) {
        final index = entry.key;
        final child = entry.value;
        final start = index * 0.1;
        final end = (start + 0.6).clamp(0.0, 1.0);

        final animation = Tween<double>(begin: 0.0, end: 1.0).animate(
          CurvedAnimation(
            parent: _controller,
            curve: Interval(start, end, curve: Curves.easeOut),
          ),
        );

        return FadeTransition(
          opacity: animation,
          child: SlideTransition(
            position: Tween<Offset>(
              begin: const Offset(0, 0.15),
              end: Offset.zero,
            ).animate(animation),
            child: child,
          ),
        );
      }).toList(),
    );
  }
}
\`\`\`

---

## Implicit Animations: AnimatedContainer

For simple property changes, Flutter's implicit animations require almost no code.

\`\`\`dart
bool _isExpanded = false;

AnimatedContainer(
  duration: const Duration(milliseconds: 300),
  curve: Curves.easeInOut,
  height: _isExpanded ? 200 : 80,
  padding: EdgeInsets.all(_isExpanded ? 24 : 12),
  decoration: BoxDecoration(
    color: _isExpanded
        ? Theme.of(context).colorScheme.primaryContainer
        : Theme.of(context).colorScheme.surface,
    borderRadius: BorderRadius.circular(_isExpanded ? 16 : 8),
  ),
  child: const MyContent(),
)
\`\`\`

Other useful implicit animation widgets:
* \`AnimatedOpacity\`
* \`AnimatedPadding\`
* \`AnimatedPositioned\`
* \`AnimatedAlign\`
* \`AnimatedDefaultTextStyle\`
* \`AnimatedCrossFade\`

---

## Curves Reference

Flutter's built-in curves cover almost every use case:

| Curve | Best For |
| :--- | :--- |
| \`Curves.easeOut\` | Most UI transitions (feels natural) |
| \`Curves.easeInOut\` | Expanding/collapsing elements |
| \`Curves.elasticOut\` | Playful "bounce in" effects |
| \`Curves.bounceOut\` | Game-like feedback |
| \`Curves.linear\` | Loading spinners, progress bars |
| \`Curves.fastOutSlowIn\` | Material Design motion |
| \`Curves.decelerate\` | Items flying into position |

---

## Performance Tips

* Use \`RepaintBoundary\` to isolate animated widgets from static content
* Prefer \`Transform\` and \`Opacity\` over properties that trigger layout (width, height, padding)
* Use \`flutter analyze --performance\` and DevTools' Frame chart to spot jank
* Animations that trigger layout recalculations (e.g., changing padding in AnimatedContainer) are more expensive than transform-only animations
* Target 60fps minimum; 120fps on capable devices

---

## Conclusion

Flutter's animation APIs reward investment. Start with implicit animations (\`AnimatedContainer\`, \`AnimatedOpacity\`) for most cases — they're fast to write and look great. Reach for \`AnimationController\` when you need precise timing, staggering, or composing multiple animations together. And use \`Hero\` for free, beautiful shared-element transitions between screens.`
  },
  {
    slug: 'building-a-bottom-sheet',
    title: 'Building a Custom Bottom Sheet from Scratch in React Native',
    excerpt: 'A step-by-step guide to building a gesture-driven, snap-point bottom sheet — the same pattern used by Google Maps, Uber, and Apple Music.',
    coverImage: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=1200&q=80',
    author: {
      name: 'Abhinav Birajdar',
      role: 'Creator',
      avatar: 'https://ui-avatars.com/api/?name=Abhinav+Birajdar&background=6366f1&color=fff',
    },
    publishedAt: '2024-12-10T16:20:00Z',
    updatedAt: '2024-12-12T16:20:00Z',
    readingTime: 6,
    views: 4100,
    likes: 334,
    tags: ['Tutorial', 'React Native'],
    featured: false,
    content: `## What We're Building

A snap-point bottom sheet — the kind you see in Google Maps (collapsed, half-open, full-screen), Uber (ride details), and Apple Music (now playing). It:

* Snaps to predefined positions
* Responds to drag gestures
* Springs to the nearest snap point on release
* Handles keyboard avoidance automatically
* Renders a backdrop with configurable opacity

---

## Dependencies

\`\`\`bash
# Using Reanimated 3 and Gesture Handler (both required)
npx expo install react-native-reanimated react-native-gesture-handler
\`\`\`

Or using the popular \`@gorhom/bottom-sheet\` library (recommended for production):

\`\`\`bash
npx expo install @gorhom/bottom-sheet
\`\`\`

---

## Building from Scratch

Let's build a simplified but functional version to understand the internals.

\`\`\`jsx
import { useCallback, useRef } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const SNAP_POINTS = {
  COLLAPSED: SCREEN_HEIGHT * 0.12,  // 12% visible
  HALF: SCREEN_HEIGHT * 0.5,        // 50% visible
  FULL: SCREEN_HEIGHT * 0.92,       // 92% visible
};

const SPRING_CONFIG = {
  damping: 50,
  mass: 0.8,
  stiffness: 400,
};

export function BottomSheet({ children }) {
  const translateY = useSharedValue(SCREEN_HEIGHT - SNAP_POINTS.COLLAPSED);
  const context = useSharedValue({ y: 0 });

  const snapTo = useCallback((snapPoint) => {
    'worklet';
    translateY.value = withSpring(SCREEN_HEIGHT - snapPoint, SPRING_CONFIG);
  }, []);

  const gesture = Gesture.Pan()
    .onStart(() => {
      context.value = { y: translateY.value };
    })
    .onUpdate((event) => {
      // Clamp to prevent dragging above full or below collapsed
      const newY = context.value.y + event.translationY;
      translateY.value = Math.max(
        SCREEN_HEIGHT - SNAP_POINTS.FULL,
        Math.min(newY, SCREEN_HEIGHT - SNAP_POINTS.COLLAPSED)
      );
    })
    .onEnd((event) => {
      // Determine nearest snap point
      const currentVisible = SCREEN_HEIGHT - translateY.value;
      const velocity = event.velocityY;

      if (velocity < -500 || currentVisible > SCREEN_HEIGHT * 0.65) {
        snapTo(SNAP_POINTS.FULL);
      } else if (velocity > 500 || currentVisible < SCREEN_HEIGHT * 0.3) {
        snapTo(SNAP_POINTS.COLLAPSED);
      } else {
        snapTo(SNAP_POINTS.HALF);
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.sheet, animatedStyle]}>
        {/* Drag handle */}
        <View style={styles.handleContainer}>
          <View style={styles.handle} />
        </View>
        {children}
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  sheet: {
    height: SCREEN_HEIGHT,
    width: '100%',
    backgroundColor: 'white',
    position: 'absolute',
    top: 0,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 24,
  },
  handleContainer: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#CBD5E1',
    borderRadius: 2,
  },
});
\`\`\`

---

## Using \`@gorhom/bottom-sheet\` in Production

For a production app, use the battle-tested library which handles edge cases you'd spend weeks finding:

\`\`\`jsx
import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import { useRef, useMemo, useCallback } from 'react';

export function MapScreen() {
  const bottomSheetRef = useRef(null);
  const snapPoints = useMemo(() => ['12%', '50%', '92%'], []);

  const handleSheetChanges = useCallback((index) => {
    console.log('Sheet position:', index);
  }, []);

  return (
    <View style={styles.container}>
      <MapView style={StyleSheet.absoluteFillObject} />

      <BottomSheet
        ref={bottomSheetRef}
        index={1}
        snapPoints={snapPoints}
        onChange={handleSheetChanges}
        enablePanDownToClose={false}
        backgroundStyle={{ backgroundColor: '#FFFFFF' }}
        handleIndicatorStyle={{ backgroundColor: '#CBD5E1' }}
      >
        <BottomSheetView style={styles.contentContainer}>
          <SearchBar />
          <PlacesList />
        </BottomSheetView>
      </BottomSheet>
    </View>
  );
}
\`\`\`

---

## Keyboard Avoidance

The trickiest part of bottom sheets is handling the keyboard. Use \`BottomSheetTextInput\` instead of the standard \`TextInput\`:

\`\`\`jsx
import { BottomSheetTextInput } from '@gorhom/bottom-sheet';

// Inside your bottom sheet content:
<BottomSheetTextInput
  placeholder="Search places..."
  style={styles.searchInput}
  // This automatically adjusts the sheet when the keyboard appears
/>
\`\`\`

---

## Performance Tips

* Use \`useCallback\` and \`useMemo\` to avoid unnecessary re-renders
* Run gesture handling and animations on the UI thread (Reanimated's worklets handle this)
* Use \`keyboardBehavior="interactive"\` on \`BottomSheet\` for smoother keyboard handling
* Avoid rendering heavy content in collapsed state — use lazy loading

---

## Conclusion

A well-implemented bottom sheet elevates the whole experience of your app. The pattern is everywhere because it works: it's discoverable, space-efficient, and feels native on both iOS and Android. Whether you build from scratch (great for learning) or use \`@gorhom/bottom-sheet\` (great for shipping), the key is getting gesture physics and snap behavior right.`
  },
  {
    slug: 'component-driven-development',
    title: 'Component-Driven Development for Mobile Apps',
    excerpt: 'How to build mobile apps that scale — a practical introduction to atomic design, component isolation, and building UI from the bottom up.',
    coverImage: 'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=1200&q=80',
    author: {
      name: 'Abhinav Birajdar',
      role: 'Creator',
      avatar: 'https://ui-avatars.com/api/?name=Abhinav+Birajdar&background=6366f1&color=fff',
    },
    publishedAt: '2024-12-05T09:30:00Z',
    updatedAt: '2024-12-07T09:30:00Z',
    readingTime: 7,
    views: 2200,
    likes: 163,
    tags: ['Architecture', 'Best Practices'],
    featured: false,
    content: `## The Problem with Screen-First Development

Most mobile projects start the same way: a designer hands over screen mockups, and developers build each screen top-to-bottom. It works at first. Then the product grows.

Suddenly, three different screens have three slightly different versions of the same button. Four screens share a card layout that evolved differently in each place. A design change to "the card" means hunting through the entire codebase.

Component-driven development (CDD) solves this by inverting the process: **build components first, screens second.**

---

## Atomic Design for Mobile

Atomic design, popularized by Brad Frost for the web, maps perfectly onto mobile development.

**Atoms** — The smallest indivisible UI elements
* Text, Icon, Avatar, Badge, Divider, Spinner
* Have no dependencies on other components
* Handle only visual presentation

**Molecules** — Combinations of atoms that form a functional unit
* ListItem (Icon + Text + Badge)
* InputField (Label + TextInput + HelperText)
* SearchBar (Icon + TextInput + ClearButton)

**Organisms** — Complex, standalone UI sections
* Header (Avatar + Title + Menu Button)
* ProductCard (Image + Molecule stack + Button)
* CommentList (Header + multiple ListItems)

**Templates** — Page-level layouts without real content
* Define the structure and spacing of screens
* No business logic or real data

**Screens** — Templates filled with real data and behavior
* Connect to state management
* Handle navigation
* Bind to API data

---

## Folder Structure

\`\`\`text
src/
├── components/
│   ├── atoms/
│   │   ├── Text/
│   │   │   ├── Text.tsx
│   │   │   ├── Text.test.tsx
│   │   │   └── index.ts
│   │   ├── Icon/
│   │   ├── Avatar/
│   │   ├── Badge/
│   │   └── Spinner/
│   │
│   ├── molecules/
│   │   ├── ListItem/
│   │   ├── InputField/
│   │   ├── SearchBar/
│   │   └── Card/
│   │
│   ├── organisms/
│   │   ├── Header/
│   │   ├── ProductCard/
│   │   └── CommentList/
│   │
│   └── templates/
│       ├── FeedTemplate/
│       └── DetailTemplate/
│
├── screens/
│   ├── HomeScreen.tsx
│   ├── ProductScreen.tsx
│   └── ProfileScreen.tsx
│
└── features/         # Business logic, state, API calls
    ├── products/
    └── auth/
\`\`\`

---

## Writing a Good Atom

Atoms are the most reused components in your system. Write them to be:

1. **Flexible** — Accept all the props the use cases require
2. **Typed** — Full TypeScript types, no \`any\`
3. **Themed** — Colors from the design system, never hardcoded
4. **Accessible** — Labels, roles, and states set correctly

\`\`\`tsx
// atoms/Badge/Badge.tsx
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info';
type BadgeSize = 'sm' | 'md' | 'lg';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: BadgeSize;
  icon?: React.ReactNode;
}

export function Badge({
  label,
  variant = 'default',
  size = 'md',
  icon,
}: BadgeProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[styles.container, styles[size], { backgroundColor: colors.badge[variant].bg }]}
      accessibilityRole="text"
      accessibilityLabel={label}
    >
      {icon && <View style={styles.icon}>{icon}</View>}
      <Text style={[styles.label, styles[\`label_\${size}\`], { color: colors.badge[variant].text }]}>
        {label}
      </Text>
    </View>
  );
}
\`\`\`

---

## Writing a Good Molecule

Molecules compose atoms. They add behavior but remain context-free (no navigation, no API calls).

\`\`\`tsx
// molecules/ListItem/ListItem.tsx
interface ListItemProps {
  title: string;
  subtitle?: string;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  testID?: string;
}

export function ListItem({
  title,
  subtitle,
  leading,
  trailing,
  onPress,
  disabled = false,
  testID,
}: ListItemProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.container, pressed && styles.pressed, disabled && styles.disabled]}
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityLabel={subtitle ? \`\${title}, \${subtitle}\` : title}
      testID={testID}
    >
      {leading && <View style={styles.leading}>{leading}</View>}
      <View style={styles.content}>
        <Text style={styles.title}>{title}</Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      {trailing && <View style={styles.trailing}>{trailing}</View>}
    </Pressable>
  );
}
\`\`\`

---

## Key Principles

**Keep components stateless** — State belongs in screens and feature modules, not atoms or molecules. A \`Button\` doesn't know why it's loading; a screen does.

**One job per component** — A \`ProductCard\` should display product data. It should not fetch data, handle navigation, or manage cart state.

**Props over config objects** — Flat, explicit props are easier to type, document, and test than complex config objects.

**Export from index files** — Makes imports clean and allows internal refactoring without changing consumers:
\`\`\`typescript
// components/atoms/index.ts
export { Badge } from './Badge';
export { Avatar } from './Avatar';
export { Spinner } from './Spinner';

// Usage anywhere in the app:
import { Badge, Avatar, Spinner } from '@/components/atoms';
\`\`\`

---

## Testing Components in Isolation

The biggest payoff of CDD is testability. Components with no side effects are trivially testable.

\`\`\`tsx
import { render, screen } from '@testing-library/react-native';
import { Badge } from '@/components/atoms';

describe('Badge', () => {
  it('renders the label', () => {
    render(<Badge label="New" />);
    expect(screen.getByText('New')).toBeTruthy();
  });

  it('applies success variant styles', () => {
    render(<Badge label="Active" variant="success" />);
    const badge = screen.getByRole('text');
    expect(badge.props.style).toContainEqual(
      expect.objectContaining({ backgroundColor: expect.any(String) })
    );
  });
});
\`\`\`

---

## Conclusion

Component-driven development is a mindset shift more than a technical one. The payoff compounds over time: a codebase built this way stays clean as it grows, onboards new developers faster, and makes design changes cheap instead of expensive.

Start with your most-used atoms, build molecules from them, and let screens become what they should be — thin layers that connect your component library to your data.`
  },
  {
    slug: 'state-management-in-flutter',
    title: 'State Management in Flutter: Riverpod vs BLoC vs Provider',
    excerpt: 'An honest, practical comparison of the three dominant state management approaches in Flutter — with guidance on when to use each.',
    coverImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80',
    author: {
      name: 'Abhinav Birajdar',
      role: 'Creator',
      avatar: 'https://ui-avatars.com/api/?name=Abhinav+Birajdar&background=6366f1&color=fff',
    },
    publishedAt: '2024-11-28T10:00:00Z',
    updatedAt: '2024-11-30T10:00:00Z',
    readingTime: 10,
    views: 5100,
    likes: 402,
    tags: ['Flutter', 'Architecture'],
    featured: true,
    series: 'Flutter Mastery',
    content: `## The State Management Problem

Every Flutter app beyond "Hello World" needs a way to manage state: user data, API responses, UI state, and the relationships between them. Flutter doesn't prescribe an approach, which is both its strength and its source of endless community debate.

This guide cuts through the noise with an honest assessment of the three dominant options in 2025.

---

## Option 1: Provider

Provider is Flutter's officially recommended solution for simple to medium-complexity state.

**Best for:** Small to medium apps, teams new to Flutter, quick prototypes

**Core concept:** \`ChangeNotifier\` + \`Consumer\` widgets

\`\`\`dart
// Define state
class CartNotifier extends ChangeNotifier {
  final List<Product> _items = [];
  List<Product> get items => List.unmodifiable(_items);
  int get count => _items.length;

  void add(Product product) {
    _items.add(product);
    notifyListeners();
  }

  void remove(Product product) {
    _items.remove(product);
    notifyListeners();
  }
}

// Provide state
ChangeNotifierProvider(
  create: (_) => CartNotifier(),
  child: const MyApp(),
)

// Consume state
Consumer<CartNotifier>(
  builder: (context, cart, _) => Text('Items: \${cart.count}'),
)

// Or with context.watch (simpler)
final count = context.watch<CartNotifier>().count;
\`\`\`

**Pros:** Simple, official, well-documented
**Cons:** Boilerplate grows quickly, difficult to unit test, easy to accidentally rebuild too much of the tree

---

## Option 2: Riverpod

Riverpod is a complete rewrite of Provider — fixing its limitations while keeping its simplicity. In 2025, it's the recommended choice for most new Flutter projects.

**Best for:** Most new projects, teams that value testability and type safety

**Core concept:** Providers declared globally, consumed with hooks or ref

\`\`\`dart
// providers/cart_provider.dart
final cartProvider = StateNotifierProvider<CartNotifier, CartState>((ref) {
  return CartNotifier();
});

class CartState {
  final List<Product> items;
  const CartState({this.items = const []});

  CartState copyWith({List<Product>? items}) =>
      CartState(items: items ?? this.items);

  int get count => items.length;
  double get total => items.fold(0, (sum, item) => sum + item.price);
}

class CartNotifier extends StateNotifier<CartState> {
  CartNotifier() : super(const CartState());

  void add(Product product) {
    state = state.copyWith(items: [...state.items, product]);
  }

  void remove(Product product) {
    state = state.copyWith(
      items: state.items.where((i) => i.id != product.id).toList(),
    );
  }
}
\`\`\`

\`\`\`dart
// In a widget (using ConsumerWidget)
class CartButton extends ConsumerWidget {
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final count = ref.watch(cartProvider.select((s) => s.count));
    // .select() means only rebuilds when count changes, not entire CartState

    return Badge(
      label: count.toString(),
      child: IconButton(
        icon: const Icon(Icons.shopping_cart),
        onPressed: () => context.push('/cart'),
      ),
    );
  }
}
\`\`\`

**Pros:** Type-safe, compile-time errors for missing providers, excellent testing support, auto-dispose, family providers for parameterized state
**Cons:** Steeper initial learning curve, requires code generation for full power (\`riverpod_generator\`)

---

## Option 3: BLoC (Business Logic Component)

BLoC is a pattern built on Dart Streams. It enforces strict separation between UI and business logic — making it ideal for large teams and complex domains.

**Best for:** Enterprise applications, large teams, complex state with many events and states

**Core concept:** Events go in → States come out

\`\`\`dart
// Events
sealed class CartEvent {}
class CartItemAdded extends CartEvent {
  final Product product;
  const CartItemAdded(this.product);
}
class CartItemRemoved extends CartEvent {
  final String productId;
  const CartItemRemoved(this.productId);
}
class CartCleared extends CartEvent {}

// States
sealed class CartState {}
class CartInitial extends CartState {}
class CartLoading extends CartState {}
class CartLoaded extends CartState {
  final List<Product> items;
  const CartLoaded(this.items);
  double get total => items.fold(0, (sum, p) => sum + p.price);
}
class CartError extends CartState {
  final String message;
  const CartError(this.message);
}

// BLoC
class CartBloc extends Bloc<CartEvent, CartState> {
  CartBloc() : super(CartInitial()) {
    on<CartItemAdded>(_onItemAdded);
    on<CartItemRemoved>(_onItemRemoved);
    on<CartCleared>(_onCleared);
  }

  Future<void> _onItemAdded(CartItemAdded event, Emitter<CartState> emit) async {
    if (state is CartLoaded) {
      final currentItems = (state as CartLoaded).items;
      emit(CartLoaded([...currentItems, event.product]));
    }
  }
}
\`\`\`

\`\`\`dart
// In a widget
BlocBuilder<CartBloc, CartState>(
  builder: (context, state) => switch (state) {
    CartInitial() => const SizedBox.shrink(),
    CartLoading() => const LoadingIndicator(),
    CartLoaded(:final items) => CartItemList(items: items),
    CartError(:final message) => ErrorView(message: message),
  },
)
\`\`\`

**Pros:** Explicit state machine, highly testable, great for async flows, scales to large teams, excellent tooling (flutter_bloc DevTools)
**Cons:** Significant boilerplate, overkill for small apps, steeper learning curve

---

## Decision Guide

| Scenario | Recommended |
| :--- | :--- |
| New to Flutter | Provider |
| New greenfield project | Riverpod |
| Large team / enterprise | BLoC |
| Simple local UI state | \`useState\` (flutter_hooks) or \`ValueNotifier\` |
| Prototype / hackathon | Provider or Riverpod |
| Complex async flows | BLoC or Riverpod with AsyncNotifier |
| You value type safety | Riverpod |
| You value explicitness | BLoC |

---

## The Honest Take

**In 2025, Riverpod is the best default for new projects.** It improves on Provider in almost every way, scales to complexity better than Provider, and is less verbose than BLoC for typical use cases.

Use **BLoC** if you're on a large team, need strict separation of concerns, or are working in an organization that has already standardized on it.

Use **Provider** if you're learning Flutter or maintaining an existing Provider-based codebase — it's still a great choice for its intended scope.

---

## Mixing Is Fine

Real apps often use multiple approaches:
* **Riverpod** for global app state (user session, theme, settings)
* **ValueNotifier** / \`useState\` for local, ephemeral UI state
* **BLoC** for specific complex features if the team already knows it well

Don't let perfect be the enemy of shipped.`
  },
  {
    slug: 'navigation-patterns-mobile',
    title: 'Mobile Navigation Patterns That Actually Work',
    excerpt: 'Tab bars, drawers, stacks, modals — when to use each navigation pattern and how to implement them well in Flutter and React Native.',
    coverImage: 'https://images.unsplash.com/photo-1522542550221-31fd19575a2d?w=1200&q=80',
    author: {
      name: 'Abhinav Birajdar',
      role: 'Creator',
      avatar: 'https://ui-avatars.com/api/?name=Abhinav+Birajdar&background=6366f1&color=fff',
    },
    publishedAt: '2024-11-20T09:00:00Z',
    updatedAt: '2024-11-22T09:00:00Z',
    readingTime: 8,
    views: 3300,
    likes: 248,
    tags: ['Design', 'Architecture', 'Best Practices'],
    featured: false,
    content: `## Navigation Is UX

Navigation is the skeleton of your app. Users build a mental model of your app's structure based on how it responds to their taps, swipes, and back-presses. Get navigation wrong and the whole experience feels disorienting, no matter how beautiful the UI.

---

## The Four Fundamental Patterns

### 1. Tab Navigation (Bottom Bar)

**When to use:** Your app has 3–5 top-level destinations of equal importance

**When NOT to use:** More than 5 destinations; destinations with strong hierarchy between them

**Platform guidance:**
* iOS: Tab bar with icons and labels at the bottom (SF Symbols for icons)
* Android: Navigation bar at the bottom (Material 3)

Each tab should maintain its own navigation stack — switching tabs shouldn't lose the user's position within a tab.

\`\`\`jsx
// React Native with Expo Router
// app/(tabs)/_layout.tsx
import { Tabs } from 'expo-router';
import { Home, Search, Bookmark, User } from 'lucide-react-native';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: '#2563EB' }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Home', tabBarIcon: ({ color }) => <Home color={color} size={22} /> }}
      />
      <Tabs.Screen
        name="search"
        options={{ title: 'Search', tabBarIcon: ({ color }) => <Search color={color} size={22} /> }}
      />
      <Tabs.Screen
        name="saved"
        options={{ title: 'Saved', tabBarIcon: ({ color }) => <Bookmark color={color} size={22} /> }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Profile', tabBarIcon: ({ color }) => <User color={color} size={22} /> }}
      />
    </Tabs>
  );
}
\`\`\`

---

### 2. Stack Navigation

**When to use:** Hierarchical content (lists → detail, categories → items)

**Key principle:** Each push takes the user deeper; back always goes up the hierarchy. Never use stack navigation to move between peer destinations — that's what tabs are for.

\`\`\`dart
// Flutter with GoRouter
final _router = GoRouter(
  routes: [
    GoRoute(
      path: '/',
      builder: (_, __) => const HomeScreen(),
      routes: [
        GoRoute(
          path: 'products/:categoryId',
          builder: (context, state) => ProductListScreen(
            categoryId: state.pathParameters['categoryId']!,
          ),
          routes: [
            GoRoute(
              path: ':productId',
              builder: (context, state) => ProductDetailScreen(
                productId: state.pathParameters['productId']!,
              ),
            ),
          ],
        ),
      ],
    ),
  ],
);
\`\`\`

---

### 3. Modal Navigation

**When to use:**
* Actions that interrupt the main flow (confirm, create new, error)
* Forms that require focused attention (checkout, onboarding steps)
* Quick contextual actions (action sheets, share sheets)

**When NOT to use:** Primary navigation destinations; content users need to refer back to frequently

**Platform guidance:**
* iOS: Full-screen modal slides up from bottom; half-sheet for quick actions
* Android: Dialog for quick decisions; full-screen modal for complex flows

\`\`\`jsx
// Expo Router — modal route
// app/create-post.tsx (in _layout.tsx, present as modal)
import { router } from 'expo-router';

function CreatePostModal() {
  return (
    <View style={styles.modal}>
      <View style={styles.header}>
        <Button title="Cancel" onPress={() => router.back()} />
        <Text style={styles.title}>New Post</Text>
        <Button title="Publish" onPress={handlePublish} />
      </View>
      <PostForm />
    </View>
  );
}
\`\`\`

---

### 4. Drawer Navigation

**When to use:** Apps with many secondary destinations (settings, help, legal, etc.) that don't warrant tab bar slots

**When NOT to use:** Primary navigation (makes content hard to discover); on iOS (drawers feel out of place)

**Drawer Navigation Best Practices:**
* Accessible via hamburger icon in the app bar
* Can coexist with bottom tab navigation
* Should contain secondary/auxiliary destinations only
* Include user profile/account info at the top

---

## Deep Linking

Every route in your app should be addressable with a URL. Deep links allow:
* Push notifications that open specific screens
* Sharing specific content between users
* Returning to context after background/foreground

\`\`\`dart
// GoRouter — deep link support built in
GoRoute(
  path: '/products/:id',
  builder: (context, state) => ProductScreen(
    id: state.pathParameters['id']!,
  ),
)

// Opens /products/abc123 from a notification or share link
\`\`\`

---

## Navigation Anti-Patterns

❌ **Nested tab bars** — Two levels of tabs confuse users about where they are

❌ **Back button that navigates forward** — The back button must always go up the stack, never to a new destination

❌ **Modals stacked on modals** — More than two levels of modals deep is a design smell

❌ **State lost on tab switch** — Each tab should preserve its stack

❌ **Inconsistent back behavior** — Android's system back and iOS swipe-back must always behave consistently with your navigation model

❌ **Too many tabs** — More than 5 tabs defeats the discoverability purpose of a tab bar

---

## Choosing the Right Tool

| Structure | Flutter | React Native / Expo |
| :--- | :--- | :--- |
| Tabs | \`NavigationBar\` + \`IndexedStack\` | Expo Router Tabs |
| Stack | GoRouter / Navigator 2.0 | Expo Router Stack |
| Modal | \`showModalBottomSheet\` / \`showDialog\` | Expo Router Modal |
| Drawer | \`Drawer\` widget | Drawer Navigator |
| Deep links | GoRouter (built-in) | Expo Router (built-in) |

---

## Conclusion

Good navigation is invisible — users don't notice it because it always takes them where they expect to go. Choose your pattern based on the content hierarchy, not on what looks cool or what you already know.

The golden rule: if a user can't find where they are or how to get back, the navigation is wrong — no matter how beautiful the transitions.`
  }
]