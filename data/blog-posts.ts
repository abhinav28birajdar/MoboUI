import type { BlogPost } from '@/types'

// The article sources live in content/blog/*.mdx. These metadata records also
// expose the source text for search, RSS summaries, and integrity checks.
export const blogPosts: BlogPost[] = [
  {
    "slug": "building-a-design-system-for-flutter-in-2025",
    "title": "Build a Flutter design system around decisions",
    "excerpt": "A practical way to separate tokens, reusable widgets, and product-specific layouts.",
    "tags": [
      "Flutter",
      "Design"
    ],
    "content": "## Start with recurring decisions\n\nA design system earns its place when it makes the next screen easier to build. Start by collecting the repeated choices in two or three real screens: text hierarchy, spacing, surface colors, corner shapes, and what a primary action looks like. Avoid creating a token for every value before you know which decisions need to travel together.\n\nGroup tokens by purpose. A surface color describes where content sits; a text color describes its relationship to that surface. Names such as surfaceRaised and textMuted keep those relationships visible when a palette changes. A token named gray400 makes each caller decide what that gray means.\n\n## Keep components small enough to explain\n\nBuild a button around its label, action, disabled state, and busy state. Keep payment logic, navigation destinations, and network calls in the feature that uses it. That boundary lets the same visual component support a checkout flow and a settings screen without collecting unrelated flags.\n\nPrefer a small, coherent set of variants over dozens of style overrides. When a new request arrives, ask whether it is a reusable design decision or a one-screen composition. A local layout is often the better home for a one-off arrangement.\n\n## Make states part of the review\n\nA component example should include empty content, long text, disabled interaction, and a failing action. Test with increased text size and a narrow viewport before adding decoration. A two-line button label may reveal a layout assumption that no color palette can fix.\n\nWrite down the behavior as well as the appearance: whether focus moves when a dialog opens, whether a pending action can be repeated, and which state is announced after it finishes. These decisions prevent teams from recreating slightly different interactions.\n\n## Grow through real usage\n\nAdopt the tokens in one feature, record the changes required, and improve the component API before migrating the whole app. Keep screenshots and interaction tests alongside examples. Review a token change against several screens, not only the component that motivated it.\n\nMOBOUI’s theme exports are starting points. Treat them as a draft of your product’s design decisions, then validate them in your application and on the devices your audience uses.",
    "author": {
      "name": "MOBOUI editorial",
      "role": "Product notes"
    },
    "publishedAt": "2026-11-22T09:00:00Z",
    "readingTime": 2,
    "featured": true
  },
  {
    "slug": "react-native-vs-expo",
    "title": "React Native, Expo, and Flutter: compare the workflow",
    "excerpt": "Choose a development workflow by testing your hardest requirements early, not by comparing screenshots.",
    "tags": [
      "React Native",
      "Expo",
      "Flutter"
    ],
    "content": "## Compare the work your team will actually do\n\nA framework comparison is useful when it names a concrete requirement: a payment SDK, a background task, a camera workflow, or an existing native application. A generic counter is helpful for learning syntax, but it will not reveal the risk in your product’s most demanding integration.\n\nWrite down three representative tasks. For each, record the package you expect to use, supported platforms, required native configuration, and how you will test it. Build a small proof of concept before committing to a full product architecture.\n\n## Separate React Native from Expo Go\n\nExpo is a framework and toolchain used with React Native. Expo Go is one runtime with a fixed collection of native capabilities. An Expo development build is your own app with development tooling included, which allows your project’s native dependencies to be part of that app. The official [development-build guide](https://docs.expo.dev/develop/development-builds/introduction/) explains that distinction.\n\nA package failing in a browser preview or Expo Go does not, by itself, prove that it cannot be used in an Expo project. Check the package’s native configuration and the execution environment it requires.\n\n## Evaluate Flutter at the same level\n\nCompare the experience of implementing your real interface and integration, rather than assuming that similar screenshots imply identical behavior. Pay attention to text input, accessibility semantics, keyboard handling, navigation restoration, and the native SDKs your application depends on.\n\nInclude maintenance work in the experiment. Have a second developer change a component and update a dependency. A workflow that is fast for its original author may be harder for the team that will maintain it.\n\n## Know what a browser preview proves\n\nA working web preview is evidence that the supported web code compiles and responds to interaction. It does not prove native module compatibility, native performance, or platform-specific behavior. Test those requirements on the intended platform.\n\nUse MOBOUI to explore interface structure and state quickly. Keep a separate native validation step for permissions, device integrations, release builds, and assistive technologies.",
    "author": {
      "name": "MOBOUI editorial",
      "role": "Product notes"
    },
    "publishedAt": "2026-11-21T09:00:00Z",
    "readingTime": 2,
    "featured": false
  },
  {
    "slug": "accessible-mobile-ui",
    "title": "Review mobile accessibility as a complete task",
    "excerpt": "Test labels, focus, text scaling, and feedback together instead of treating accessibility as a visual checklist.",
    "tags": [
      "Accessibility",
      "Design"
    ],
    "content": "## Start with a task, not a screen\n\nChoose a short journey: find an item, open its details, save it, and confirm the result. Complete that journey with a screen reader and without relying on color. This exposes problems that isolated screenshots miss, such as a control whose label makes sense only beside an icon.\n\nUse labels that describe the action. “Save article” is more useful than “Heart icon.” Expose selected, expanded, disabled, and busy states when they affect what the user can do. React Native provides accessibility properties for labels, roles, and states; consult its [accessibility reference](https://reactnative.dev/docs/accessibility) for platform behavior.\n\n## Give the interface room to grow\n\nIncrease the system text size, then repeat the journey. Important text should remain reachable. Prefer flexible layouts and wrapping to clipping. Check translated or unusually long strings even if the first release has only one language.\n\nA generous touch target includes the area that accepts interaction, not just the visible icon. MOBOUI aims for at least 44-point controls in its patterns. That design target is not a claim that every example has passed every accessibility standard. Check the platform’s guidance and the actual rendered hit area.\n\n## Follow focus through change\n\nWhen a dialog opens, users should encounter its title and relevant controls. When it closes, restore context to the control that opened it where appropriate. A status message should be discoverable without forcing the user to search the screen for new content.\n\nTest validation errors with both empty and partially completed forms. Preserve entered values, associate the explanation with the field, and make the next step clear. “Invalid input” rarely provides enough information.\n\n## Record what you tested\n\nKeep a short result for each journey: device, operating system, screen reader, text size, and any unresolved issue. Automated checks are useful, but they do not replace using the interface. Flutter’s [accessibility guidance](https://docs.flutter.dev/ui/accessibility) is a useful entry point for the framework’s semantics and testing resources.\n\nA browser phone frame helps inspect layout. Native accessibility behavior still needs native testing.",
    "author": {
      "name": "MOBOUI editorial",
      "role": "Product notes"
    },
    "publishedAt": "2026-11-20T09:00:00Z",
    "readingTime": 2,
    "featured": false
  },
  {
    "slug": "moboui-v2-whats-new",
    "title": "A clearer preview workflow in MOBOUI",
    "excerpt": "Understand the difference between a component pattern, a running browser app, and a native device session.",
    "tags": [
      "Architecture",
      "Tutorial"
    ],
    "content": "## Pick the evidence you need\n\nMOBOUI separates browsing a design pattern from executing application source. The component library’s web-twins are interactive React DOM implementations of the listed patterns. They make it quick to inspect spacing, state changes, and common interactions.\n\nA web-twin is not a compiler for the code shown beside it. Editing arbitrary React Native or Dart source requires a runtime that supports that code. Use the playground when you need to verify execution.\n\n## Keep the runtime visible\n\nThe playground identifies the selected framework and reports its initialization, build, and runtime states. A phone-shaped frame changes the viewport; it does not turn web execution into a native Android or iOS emulator.\n\nExpo previews depend on the supported Snack runtime and its hosted services. Flutter source requires Dart compilation through an available supported runtime or configured build worker. React Native Web supports compatible components; native-only packages need an appropriate native build.\n\n## Keep personal organization local\n\nFavorites, recently viewed components, saved projects, and custom themes help you return to your work. These records belong to the current browser profile. They are not a cloud backup and do not synchronize between devices.\n\nExport data you want to keep, especially before clearing browser storage. Shared project links and downloaded archives may contain source code, so review them before passing them to someone else.\n\n## Treat the community as a local demonstration\n\nSeeded posts illustrate the browsing experience. Local submissions, comments, follows, and likes let you try the workflow without an account. They are not published to other visitors.\n\nThis boundary is intentional: the website remains useful without introducing a user database. A deployment that wants a real shared community must add appropriate moderation, identity, persistence, and privacy behavior.\n\n## Validate the next step\n\nOnce an example fits your design, move it into your project and test its dependencies, error handling, accessibility, and native behavior. A reusable pattern is a starting point for product engineering, not a substitute for it.",
    "author": {
      "name": "MOBOUI editorial",
      "role": "Product notes"
    },
    "publishedAt": "2026-11-19T09:00:00Z",
    "readingTime": 2,
    "featured": false
  },
  {
    "slug": "dark-mode-best-practices",
    "title": "Design dark mode through relationships",
    "excerpt": "Use semantic tokens and real content to keep both themes readable and calm.",
    "tags": [
      "Design",
      "Theming"
    ],
    "content": "## Begin with surfaces and text\n\nDark mode is easier to maintain when colors describe relationships. Define a page surface, a raised surface, primary text, secondary text, borders, and action colors. Then pair each text token with the surfaces where it is expected to appear.\n\nAvoid assuming that one muted text color works everywhere. A label that is readable on the page may become hard to see inside a raised card. Check actual foreground and background pairs, including disabled and selected states.\n\n## Give emphasis a budget\n\nIf every card glows, every icon is accented, and every heading is bright, the interface loses hierarchy. Reserve the strongest accent for the main action and meaningful selected states. Use typography, spacing, and neutral surface changes for the rest.\n\nReview a screen in grayscale. You should still be able to identify the title, supporting text, and primary action. Color can reinforce this hierarchy, but should not carry it alone.\n\n## Test content that breaks the ideal layout\n\nUse a long account name, a multiline error, a large amount, and an empty image. Try the largest supported text setting. Dark mode often exposes weak borders and low-contrast secondary labels that were less obvious against a light background.\n\nFocus states need their own review. A keyboard user should be able to see where they are on both themes, including in menus, dialogs, and code panels.\n\n## Export decisions, then verify them\n\nA theme generator can keep token names and numeric values consistent across frameworks. It cannot decide whether your application’s content and interaction hierarchy are effective. Inspect exported code, apply it to representative screens, and review screenshots from the actual target platforms.\n\nKeep a small theme test gallery with text, fields, dialogs, navigation, feedback, and charts. Use it when changing tokens so a local improvement does not quietly weaken another part of the app.\n\n## Keep user choice predictable\n\nOffer light, dark, and system options where the application supports them. Persist an explicit choice and avoid overwriting it during unrelated interactions. For a web app, check the first paint as well as the state after hydration.",
    "author": {
      "name": "MOBOUI editorial",
      "role": "Product notes"
    },
    "publishedAt": "2026-11-18T09:00:00Z",
    "readingTime": 2,
    "featured": false
  },
  {
    "slug": "animating-with-flutter",
    "title": "Use motion to explain a state change",
    "excerpt": "Choose small, purposeful transitions and preserve the same workflow when motion is reduced.",
    "tags": [
      "Flutter",
      "Design"
    ],
    "content": "## Name the reason for movement\n\nAn animation should answer a question: where did this panel come from, which item changed, or did the button respond? If its only purpose is to make the screen busy, try removing it and compare the task.\n\nChoose a single transition for a state change before combining scale, rotation, blur, and position. Consistency makes motion easier to understand. A saved item should not use a completely different visual language from a selected filter.\n\n## Start with managed transitions\n\nFlutter’s implicit animation widgets can animate changed properties without requiring you to own a controller. The [implicit animations guide](https://docs.flutter.dev/ui/animations/implicit-animations) describes this model. It is a useful starting point for simple visual transitions.\n\nReach for more explicit control when the interaction needs sequencing, interruption, or progress tied to a gesture. That extra control also creates more lifecycle responsibility: a transition should stop cleanly when the screen is removed.\n\n## Preserve meaning without movement\n\nReduced motion should retain state and feedback. Replace a large sliding transition with a direct state change or restrained fade, rather than removing the confirmation entirely. A loading indicator still needs a text explanation when animation is disabled.\n\nCheck repeated and interrupted input. Tap a toggle several times, navigate away mid-transition, and reverse a gesture. The final visual state should match the application state instead of whichever animation finished last.\n\n## Measure the actual scene\n\nAnimation smoothness depends on what else the application is doing. Profile the screen with realistic images, list lengths, and device conditions. Flutter’s [performance guidance](https://docs.flutter.dev/perf/best-practices) discusses expensive layout and painting operations that can affect this work.\n\nDo not assume a smooth browser demonstration guarantees the same result on a native device. Use the preview to tune the interaction, then measure the implementation in the environment where it will ship.",
    "author": {
      "name": "MOBOUI editorial",
      "role": "Product notes"
    },
    "publishedAt": "2026-11-17T09:00:00Z",
    "readingTime": 2,
    "featured": false
  },
  {
    "slug": "building-a-bottom-sheet",
    "title": "A bottom sheet is a focus and dismissal contract",
    "excerpt": "Define scrolling, dismissal, keyboard behavior, and unsaved changes before styling the panel.",
    "tags": [
      "Tutorial",
      "Accessibility"
    ],
    "content": "## Choose what belongs in the sheet\n\nA bottom sheet works well for a short, contextual task: selecting a filter, choosing an action, or reviewing a few details. A long workflow with several independent destinations often needs a full screen.\n\nWrite down how the user opens the sheet, how they complete the task, and how they abandon it. Decide whether edits apply immediately or require an explicit confirmation. This choice affects every dismissal path.\n\n## Make dismissal consistent\n\nSupport the interaction appropriate to the platform: a visible close control, system back behavior, a backdrop action where safe, and an optional drag gesture. Do not rely on a drag gesture as the only way out.\n\nIf dismissal would discard work, handle it consistently across the close button, back action, and gesture. A destructive surprise on one path is still a bug even if another path shows a confirmation.\n\n## Resolve scroll and keyboard conflicts\n\nA sheet that contains a scrolling list must distinguish a scroll from a dismissal gesture. Test at the top and bottom of the list and with a fast swipe. Keep the close control and essential action reachable.\n\nWhen an input opens the keyboard, make sure its label, content, validation message, and confirmation remain available. Test a small device and a large text size together; this is often where a fixed-height layout fails.\n\n## Preserve focus context\n\nOn opening, expose the sheet’s name and useful controls. Keep keyboard focus within a modal sheet while it is open, and restore context when it closes. Background content should not remain accidentally interactive.\n\nRead the sheet with the platform’s screen reader. An icon-only handle may look obvious to a sighted user but convey little to someone navigating by labels.\n\n## Verify the contract\n\nA useful test sequence is open, edit, scroll, show keyboard, dismiss, and reopen. Repeat it through each supported dismissal path. Confirm that state persists or resets exactly as the interface promised.",
    "author": {
      "name": "MOBOUI editorial",
      "role": "Product notes"
    },
    "publishedAt": "2026-11-16T09:00:00Z",
    "readingTime": 2,
    "featured": false
  },
  {
    "slug": "component-driven-development",
    "title": "Write examples that reveal a component’s limits",
    "excerpt": "An example gallery should show behavior, failure, and composition—not only the happy path.",
    "tags": [
      "Architecture",
      "Tutorial"
    ],
    "content": "## Choose examples by risk\n\nThe most useful example is often the one that reveals a wrong assumption. A card with one short title proves little about a real feed. Try a long title, no image, many tags, an error, and a loading action.\n\nOrganize examples around the decisions a caller must make: controlled or internal state, empty content, asynchronous action, and narrow layout. A large grid of decorative variants can hide these questions.\n\n## Keep the example executable\n\nInclude imports, dependencies, state, and event handlers. A copied button with an undefined callback forces the reader to reconstruct the missing application. Small complete examples are easier to evaluate than attractive fragments.\n\nUse ordinary platform components where possible. When a package is required, explain which behavior needs it and which execution environments support it. Native module compatibility should be visible before someone opens a web preview.\n\n## Show failure as a first-class state\n\nA form should demonstrate invalid input and recovery. A list should demonstrate no results. A request action should preserve enough context for the user to retry. Avoid presenting a success message just because a timer elapsed.\n\nWhen a preview cannot execute a feature, report that boundary. A disabled control with a clear reason is more useful than a mock interaction that suggests the real API succeeded.\n\n## Test through the public interface\n\nPrefer tests that click the visible action, enter text, and observe the result. A test that reads an internal state variable may pass while the user cannot reach the button.\n\nKeep component tests focused. Add integration tests where composition changes behavior, such as a modal inside a scroll container or a form inside a navigation flow.\n\n## Evolve examples with the API\n\nWhen changing a prop, update the example and its explanation in the same change. Treat the gallery as a supported entry point into the component. If the simplest example is difficult to understand, that is useful feedback about the API itself.",
    "author": {
      "name": "MOBOUI editorial",
      "role": "Product notes"
    },
    "publishedAt": "2026-11-15T09:00:00Z",
    "readingTime": 2,
    "featured": false
  },
  {
    "slug": "state-management-in-flutter",
    "title": "Keep state close to the decision it owns",
    "excerpt": "Separate transient interaction, application data, and persistence before choosing a state tool.",
    "tags": [
      "Flutter",
      "Architecture"
    ],
    "content": "## Identify the lifetime first\n\nState management becomes clearer when you ask how long a value should exist. A pressed button state may last milliseconds. A draft can last across navigation. A saved preference may need to survive restarting the application.\n\nThese lifetimes do not need to share the same storage. Keeping everything in a global store makes it easy for unrelated features to become coupled.\n\n## Separate source values from derived values\n\nIf a filtered list can be computed from items and a query, storing a second copy introduces another value that can become stale. Keep the inputs authoritative and derive the view where practical.\n\nFor asynchronous work, model the states users experience: idle, pending, success, failure, and cancellation when relevant. Make it possible to distinguish a result from a previous request from the request currently in flight.\n\n## Design updates as small contracts\n\nA save action should describe what is being saved and what happens on failure. Avoid letting a visual component write directly into multiple unrelated stores. Keep the application-level decision near the feature that owns it.\n\nFor optimistic updates, decide how to roll back and how the user will discover failure. A brief change in an icon is not enough if the application later fails to persist the action.\n\n## Validate persistence boundaries\n\nStored data can be old, corrupted, or manually edited. Validate it before using it and include a version when the shape can change. Provide a safe migration or a clear recovery path.\n\nBrowser storage is not a user account or a backup. If your application uses local storage, explain where data lives and offer export for work people may want to retain.\n\n## Choose tools after defining behavior\n\nA state library can help distribute changes and organize code, but it cannot determine ownership or persistence policy for you. Start with a few representative interactions and choose the smallest approach that keeps those contracts understandable.",
    "author": {
      "name": "MOBOUI editorial",
      "role": "Product notes"
    },
    "publishedAt": "2026-11-14T09:00:00Z",
    "readingTime": 2,
    "featured": false
  },
  {
    "slug": "navigation-patterns-mobile",
    "title": "Navigation should preserve the user’s place",
    "excerpt": "Make tabs, stacks, back actions, and deep links agree on where the user is.",
    "tags": [
      "Design",
      "Architecture"
    ],
    "content": "## Give each navigation pattern one job\n\nTabs represent a small number of primary destinations. A stack represents progress into details. A modal interrupts the current context for a focused task. Problems begin when one visual pattern secretly behaves like another.\n\nKeep destination labels concrete. “Library” communicates more than an unexplained icon, and a selected state should remain understandable without relying only on color.\n\n## Define what back means\n\nFrom a detail page, back should usually return to the list context that opened it. Preserve useful state such as scroll position and filters where the platform and product design allow it.\n\nA deep link may open the detail page without that previous context. Define a sensible fallback destination instead of assuming that browser history always contains the right screen.\n\n## Preserve work across destinations\n\nSwitching a tab should not unexpectedly erase an unsaved draft. Decide whether each destination keeps its own navigation history, and test switching between tabs after drilling into a detail screen.\n\nWhen leaving requires confirmation, use the same rule across visible back controls, system back, and gestures. Users should not have to learn which exit happens to preserve their work.\n\n## Make location shareable when useful\n\nA URL or app link can represent the selected item and stable filters. Avoid putting secrets or private data into a shared link. Ephemeral UI details, such as a hover state, rarely belong in it.\n\nValidate parameters and provide a useful empty or not-found state. A malformed link should not leave the user in a broken interface.\n\n## Test journeys in both directions\n\nRun the path from entry to completion, then back through each step. Refresh a detail page, open it in a new tab, and try an invalid item identifier. These checks expose assumptions that a click-through prototype often hides.\n\nUse MOBOUI’s template flows to explore navigation structure, then verify native back and gesture behavior in your actual application.",
    "author": {
      "name": "MOBOUI editorial",
      "role": "Product notes"
    },
    "publishedAt": "2026-11-13T09:00:00Z",
    "readingTime": 2,
    "featured": false
  }
]
