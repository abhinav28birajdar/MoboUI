<p align="center">
  <img src="./public/ICONAPP.png" width="100" height="100" alt="MOBOUI App Icon" style="border-radius: 22px; box-shadow: 0 8px 24px rgba(0,0,0,0.15);" />
</p>

<h1 align="center">MOBOUI</h1>

<p align="center">
  <strong>Modern, accessible, production-ready mobile UI component library for Flutter, React Native, and Expo.</strong>
</p>

<p align="center">
  <a href="https://nextjs.org"><img src="https://img.shields.io/badge/Next.js-15.1-black?style=flat-square&logo=next.js" alt="Next.js 15" /></a>
  <a href="https://react.dev"><img src="https://img.shields.io/badge/React-19.0-61dafb?style=flat-square&logo=react" alt="React 19" /></a>
  <a href="https://flutter.dev"><img src="https://img.shields.io/badge/Flutter-3.x-02569B?style=flat-square&logo=flutter" alt="Flutter" /></a>
  <a href="https://reactnative.dev"><img src="https://img.shields.io/badge/React%20Native-0.74+-61dafb?style=flat-square&logo=react" alt="React Native" /></a>
  <a href="https://expo.dev"><img src="https://img.shields.io/badge/Expo-SDK%2051+-black?style=flat-square&logo=expo" alt="Expo" /></a>
  <a href="https://dartpad.dev"><img src="https://img.shields.io/badge/DartPad-Enabled-0175C2?style=flat-square&logo=dart" alt="DartPad" /></a>
  <a href="https://snack.expo.dev"><img src="https://img.shields.io/badge/Expo%20Snack-Interactive-4630EB?style=flat-square&logo=expo" alt="Expo Snack" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-emerald?style=flat-square" alt="License MIT" /></a>
</p>

---

## 📱 What is MOBOUI?

**MOBOUI** is a modern design system and UI component catalog built for cross-platform mobile developers. Instead of re-implementing standard UI controls from scratch for every project, MOBOUI provides **50+ battle-tested, accessible, and theme-adaptive components** with copy-ready code for:

* **Flutter** (Dart 3 null-safety, Material 3 & Cupertino adaptive design)
* **React Native** (TypeScript, NativeWind, gesture-ready primitives)
* **Expo** (SDK 51+, Expo Router compatible, zero native setup)

---

## ⚡ Instant Cloud Sandboxes (Expo Snack & DartPad)

MOBOUI integrates directly with the industry-standard mobile sandboxes so you can test components live without booting Xcode or Android Studio.

### 🍎/🤖 Expo Snack (`snack.expo.dev`)
<p align="left">
  <img src="https://raw.githubusercontent.com/expo/expo/main/templates/expo-template-blank/assets/icon.png" width="28" height="28" alt="Expo Logo" style="vertical-align: middle; margin-right: 8px;" />
  <strong>Expo Snack Integration</strong>
</p>

* **In-Browser Simulator**: Test React Native and Expo component code in real-time on virtual iOS, Android, and Web viewports.
* **Scan-to-Device**: Scan the generated QR code with **Expo Go** on your physical phone to test native gestures, haptics, and responsive layout instantly.
* **Direct Export**: Every component detail page and the live playground feature an **"Run in Expo Snack"** shortcut with pre-configured boilerplate.

### 💙 DartPad (`dartpad.dev`)
<p align="left">
  <img src="https://storage.googleapis.com/cms-storage-bucket/4fd0db61df0567c0f352.png" width="28" height="28" alt="Dart Logo" style="vertical-align: middle; margin-right: 8px;" />
  <strong>DartPad by Google Integration</strong>
</p>

* **Official Flutter Sandbox**: Compile Flutter widgets directly in the browser with full support for Material 3 and Cupertino styling.
* **Null-Safety Verification**: Real-time Dart compiler checks to validate parameter typings and widget callbacks before copying into your codebase.
* **One-Click Launch**: Click **"Run in DartPad"** on any Flutter component tab to inspect widget trees and animations with zero installation.

---

## ✨ Features & Architecture

* **50+ Production Components**: Buttons, Cards, Inputs, Floating Actions, Bottom Sheets, Modals, Segmented Controls, Sliders, Toggle Switches, and Navigation Bars.
* **Interactive In-Browser Playground**:
  * Integrated **Monaco Code Editor** with syntax highlighting and auto-complete.
  * Real-time device frame viewports (Apple iPhone 15 & Google Pixel 8).
  * Interactive fallback client simulation and console logging.
* **Complete Light & Dark Mode System**:
  * Centralized CSS variables and design tokens.
  * Zero flash of incorrect theme during initial hydration.
  * Strict gradient restrictions for maximum text legibility and clean solid surfaces.
* **Smooth Framer Motion Interactions**:
  * Word-by-word hero reveals.
  * Viewport-triggered staggered card animations.
  * Micro-interactions on buttons, tabs, bookmarks, and mobile navigation drawer.
  * Full `prefers-reduced-motion` accessibility support.
* **Command Bar Search (⌘K)**:
  * Fuzzy search powered by `fuse.js`.
  * Keyboard navigation (Arrow keys, Enter, Escape).
  * Recent search history saved locally via Zustand.
* **Favorites System**:
  * Bookmark components to your personal collection with persistent local storage.

---

## 🛠 Tech Stack

| Category | Technology |
| :--- | :--- |
| **Framework** | Next.js 15.1 (App Router, Static Site Generation) |
| **Core UI** | React 19, TypeScript 5 |
| **Styling** | Tailwind CSS with custom solid design system tokens |
| **Motion** | Framer Motion 11 |
| **Icons** | Lucide React (Crisp scalable SVG icons) |
| **Editor** | Monaco Editor (`@monaco-editor/react`) |
| **State** | Zustand with localStorage persistence |
| **Notifications** | Sonner |
| **Theming** | next-themes (Light / Dark / System mode) |

---

## 📁 Repository Structure

```text
moboui/
├── app/
│   ├── (main)/
│   │   ├── page.tsx               # Redesigned Home page with interactive showcase
│   │   ├── components/            # Component Catalog & Category Filter
│   │   │   └── [slug]/page.tsx    # Component detail with device emulator & code tabs
│   │   ├── playground/            # Interactive live Monaco IDE & Emulator
│   │   ├── community/             # Community project showcase & contributor wall
│   │   ├── blog/                  # Technical articles & Flutter/RN tutorials
│   │   └── about/                 # Team, mission & timeline
│   ├── layout.tsx                 # Root layout with ThemeProvider, Toaster, Favicon
│   └── globals.css                # Centralized light/dark design system CSS variables
├── components/
│   ├── home/                      # HeroSection, StatsSection, FeaturedComponents, etc.
│   ├── layout/                    # Navbar, Footer, CommandSearchModal
│   ├── component-detail/          # ComponentPreview, CodeTabs, PropsTable
│   ├── component-library/         # ComponentGrid, CategorySidebar, FilterBar
│   ├── playground/                # LiveEmulator, ConsolePanel, FlutterEditor
│   └── ui/                        # Button, Card, Badge, Input, EmulatorFrame, etc.
├── data/
│   ├── components.ts              # 70+ Component definitions with Flutter/RN/Expo code
│   ├── categories.ts              # UI categories (Buttons, Cards, Navigation, etc.)
│   └── blog-posts.ts              # Markdown blog posts and technical guides
└── public/
    └── ICONAPP.png                # Official MOBOUI brand icon & favicon
```

---

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/abhinav28birajdar/MoboUI.git
cd MoboUI
```

### 2. Install dependencies
```bash
npm install
```

### 3. Run the development server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📦 Production Build & Type Checking

To compile the production build:
```bash
# Run TypeScript type validation
npm run type-check

# Compile production bundle
npm run build

# Start production server
npm run start
```

---

## 📄 License

MOBOUI is licensed under the [MIT License](./LICENSE). You are free to use it in personal, open-source, or commercial mobile projects without attribution.