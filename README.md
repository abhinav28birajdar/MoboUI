# 🎨 MOBOUI

### Enterprise Mobile UI Component Library for Flutter & React Native

**MOBOUI** is a production-ready mobile UI component catalog built for developers who want beautiful, reusable, and customizable interfaces without starting every component from scratch.

Explore premium mobile UI components, view their source code, edit them directly in the browser, and copy production-ready implementations for **Flutter, React Native, and Expo**.

> **Design once. Build faster. Ship better mobile experiences.**

---

## ✨ Features

### 🧩 30+ Premium UI Components

A growing collection of production-oriented mobile components, including:

* Buttons
* Input fields
* Cards
* Bottom sheets
* Modals
* Navigation drawers
* Lists
* Animated components
* Glassmorphic components
* Outlined & filled variants
* Custom interaction states

---

### ⚡ Dual-Framework Code

Every component can be implemented using:

**React Native / Expo**

```tsx
TypeScript
```

**Flutter**

```dart
Dart
```

Copy, customize, and integrate components directly into your application.

---

### 🧪 Interactive Live Playground

MOBOUI isn't just a component gallery.

Developers can experiment with components directly in the browser using:

* **Monaco Editor**
* **Expo Snack**
* **DartPad**
* Live code editing
* Real-time previews

This makes it possible to:

```text
Explore
   ↓
Edit
   ↓
Preview
   ↓
Copy
   ↓
Build
```

---

### 🔐 Authentication & User Accounts

Powered by Supabase Authentication.

Supported authentication methods include:

* Email / Password
* Google OAuth
* GitHub OAuth

Role-based access control supports:

```text
User
Moderator
Admin
```

---

### ❤️ Favorites

Save your favorite components to your account.

Favorites are synchronized with Supabase so your component collection is available across sessions.

---

### 🌎 Community Projects

Developers can submit their own mobile applications and showcase projects built using MOBOUI.

The community system supports:

* Project submissions
* Project previews
* Moderation
* Admin approval
* Public project discovery

---

### 🛡️ Admin Dashboard

Administrators and moderators can manage the component ecosystem through a dedicated dashboard.

Capabilities include:

* Component management
* Component publishing
* Category management
* Community submissions
* Content moderation
* User roles

---

### 🔄 Centralized API Client

MOBOUI includes a centralized API layer designed for reliable application communication.

Features include:

* Typed responses
* Error handling
* Automatic retries
* Request abstraction
* Offline fallback behavior

---

## 🖼️ Product Overview

```text
                    MOBOUI
                      │
          ┌───────────┴───────────┐
          │                       │
      Component                 Community
       Library                   Projects
          │                       │
    ┌─────┼─────┐                 │
    │     │     │                 │
 React   Flutter Expo         Submit Apps
 Native   Code   Code              │
    │     │     │                  │
    └─────┼─────┘                  │
          │                        │
          ▼                        ▼
     Live Preview            Moderation
          │                        │
          └───────────┬────────────┘
                      ▼
                 Developer
```

---

## 🛠️ Tech Stack

### Frontend

![Skills](https://skillicons.dev/icons?i=nextjs,react,typescript)

### Styling & Animation

![Skills](https://skillicons.dev/icons?i=tailwind)

* Framer Motion

### Backend & Database

![Skills](https://skillicons.dev/icons?i=supabase,postgres)

* Supabase Authentication
* PostgreSQL
* Supabase Storage
* Row Level Security
* Supabase Realtime

### State Management

![Skills](https://skillicons.dev/icons?i=zustand)

### Development Tools

![Skills](https://skillicons.dev/icons?i=github,vscode)

* Monaco Editor
* Expo Snack
* DartPad

---

## 🏗️ Architecture

MOBOUI follows a modular Next.js architecture designed to separate application logic, UI components, authentication, APIs, and database operations.

```text
src/
│
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   ├── register/
│   │   └── reset-password/
│   │
│   ├── admin/
│   │   └── upload/
│   │
│   ├── api/
│   │   ├── components/
│   │   ├── favorites/
│   │   └── submissions/
│   │
│   └── components/
│
├── components/
│   ├── component-detail/
│   ├── component-library/
│   ├── layout/
│   ├── shared/
│   └── ui/
│
├── hooks/
│   ├── useComponents/
│   └── useDebounce/
│
├── lib/
│   ├── api/
│   ├── auth/
│   ├── data/
│   └── supabase/
│       ├── client/
│       ├── server/
│       └── storage/
│
└── ...
```

---

## 🔐 Security Architecture

Security is implemented at both the **application** and **database** levels.

### Authentication

Supabase Auth manages user authentication and sessions.

### Role-Based Access

```text
                    ┌─────────┐
                    │  User   │
                    └────┬────┘
                         │
              ┌──────────┼──────────┐
              ▼          ▼          ▼
           Customer   Moderator    Admin
                         │          │
                         └────┬─────┘
                              ▼
                       Admin Features
```

### Row Level Security

PostgreSQL RLS policies protect database records.

Users can:

* Read published components
* Manage their own favorites
* Manage their own submissions

Moderators and administrators receive elevated permissions according to their assigned roles.

---

## 🗄️ Database

MOBOUI uses **Supabase PostgreSQL** as its primary database.

The database supports:

```text
Profiles
   │
   ├── Favorites
   │
   ├── Community Projects
   │
   └── Roles

Components
   │
   ├── Categories
   ├── Code
   ├── Framework
   └── Metadata
```

A consolidated SQL schema is maintained in:

```text
database/
└── master.sql
```

The schema contains:

* Tables
* Indexes
* Relationships
* RLS policies
* Authentication triggers
* Default categories
* Database constraints

---

## 🚀 Getting Started

### Prerequisites

Make sure you have installed:

![Skills](https://skillicons.dev/icons?i=nodejs,npm,git)

* Node.js
* npm
* Git
* Supabase project

---

### 1. Clone the Repository

```bash
git clone https://github.com/abhinav28birajdar/MoboUI.git

cd MoboUI
```

---

### 2. Install Dependencies

```bash
npm install
```

---

### 3. Configure Environment Variables

Create:

```text
.env.local
```

Add:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

> ⚠️ Never commit `.env.local` or expose your Supabase service-role key.

---

### 4. Configure Supabase

Open your Supabase project and navigate to:

```text
Supabase Dashboard
        ↓
SQL Editor
        ↓
New Query
        ↓
database/master.sql
        ↓
Run
```

This initializes the database schema, policies, triggers, and default data.

---

### 5. Start Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

---

## 🧪 Development Commands

### Start development server

```bash
npm run dev
```

### Type checking

```bash
npm run type-check
```

### Production build

```bash
npm run build
```

### Start production server

```bash
npm start
```

---

## 📦 Build & Deployment

Create an optimized production build:

```bash
npm run build
```

Then:

```bash
npm start
```

MOBOUI can be deployed to modern Next.js-compatible hosting platforms.

---

## 📴 Offline Fallback Mode

MOBOUI is designed so that frontend development doesn't completely depend on the database.

If Supabase configuration is unavailable or invalid, the application can fall back to local/mock component data.

```text
              Application
                   │
                   ▼
             Supabase Check
              /          \
            OK            Failed
            │               │
            ▼               ▼
       Supabase Data    Local Data
            │               │
            └───────┬───────┘
                    ▼
              Component UI
```

This makes UI development and experimentation possible even when the backend is unavailable.

---

## 🎯 Project Goals

MOBOUI aims to solve a common problem in mobile development:

> **Developers repeatedly recreate the same UI components for every project.**

Instead, MOBOUI provides a centralized ecosystem where developers can:

```text
Discover → Preview → Edit → Copy → Integrate
```

The long-term goal is to build a community-driven ecosystem for high-quality mobile UI development.

---

## 🗺️ Roadmap

### UI Library

* [x] 30+ components
* [x] React Native support
* [x] Flutter support
* [x] Component search
* [x] Component categories
* [x] Live code editing
* [x] Interactive previews

### Platform

* [x] Supabase authentication
* [x] User profiles
* [x] Favorites
* [x] Community submissions
* [x] Admin dashboard
* [x] Role-based access
* [x] Database RLS

### Future

* [ ] 100+ components
* [ ] Advanced component customization
* [ ] Theme generator
* [ ] AI-powered component generation
* [ ] Component collections
* [ ] Developer profiles
* [ ] Community voting
* [ ] Usage analytics
* [ ] Mobile documentation
* [ ] CLI integration
* [ ] NPM package support
* [ ] Flutter package integration

---

## 📊 Project Highlights

| Area             | Implementation         |
| ---------------- | ---------------------- |
| UI Components    | 30+                    |
| Frameworks       | React Native + Flutter |
| Web Platform     | Next.js                |
| Database         | PostgreSQL             |
| Authentication   | Supabase Auth          |
| Authorization    | RBAC + RLS             |
| Code Editor      | Monaco                 |
| Live Preview     | Expo Snack + DartPad   |
| State Management | Zustand                |
| Animations       | Framer Motion          |
| Styling          | Tailwind CSS           |
| Storage          | Supabase Storage       |

---

## 💡 What This Project Demonstrates

MOBOUI demonstrates practical experience in:

* Full-stack application development
* Next.js App Router
* React 19
* TypeScript
* PostgreSQL
* Supabase
* Authentication
* OAuth
* Role-based authorization
* Row Level Security
* API architecture
* State management
* Monaco Editor integration
* Live code playgrounds
* React Native
* Flutter
* Community platforms
* Admin dashboards
* Responsive UI/UX
* Production-oriented architecture

---

## 👨‍💻 Author

### Abhinav Birajdar

Full-Stack Developer focused on building modern **Web & Mobile applications**, with interests in **System Design, DevOps, AI, and scalable software architecture**.

**GitHub:** [@abhinav28birajdar](https://github.com/abhinav28birajdar)

**Portfolio:** [abhinav28birajdar.vercel.app](https://abhinav28birajdar.vercel.app/)

---

## ⭐ Support the Project

If MOBOUI helps you build better mobile interfaces, consider giving the repository a ⭐.

It helps the project reach more developers and motivates further development.

---

<p align="center">

### 🎨 Build beautiful mobile interfaces faster.

**MOBOUI — Explore. Edit. Preview. Ship.**

</p>
