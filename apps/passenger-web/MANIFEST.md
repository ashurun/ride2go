# Ride2Go Passenger Web App - Complete File Manifest

## Summary
- **Total Files**: 39
- **Status**: ✓ Production Ready
- **Language**: TypeScript
- **Framework**: React 18 + Vite
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Animations**: Framer Motion

## File Listing by Category

### Configuration (9 files)
```
package.json              - NPM dependencies & scripts
vite.config.ts           - Vite build configuration
tsconfig.json            - TypeScript configuration (strict mode)
tsconfig.node.json       - TypeScript for build files
tailwind.config.ts       - Tailwind design system
postcss.config.js        - PostCSS + Tailwind
.eslintrc.json          - ESLint rules
.prettierrc              - Code formatting
.gitignore              - Git ignore patterns
```

### Environment (1 file)
```
.env.example            - Environment variables template
```

### Documentation (2 files)
```
README.md               - Project documentation
PROJECT_SUMMARY.md      - Detailed feature breakdown
```

### HTML & Entry (1 file)
```
index.html             - Vite HTML entry point
```

### Source Code - Styles (1 file)
```
src/styles/globals.css          - Global Tailwind & CSS variables
```

### Source Code - Types (1 file)
```
src/types/index.ts              - TypeScript type definitions
```

### Source Code - Utilities (2 files)
```
src/utils/cn.ts                 - Class name merging utility
src/utils/formatters.ts         - Data formatters (currency, date, etc.)
```

### Source Code - Animations (1 file)
```
src/animations/variants.ts      - Framer Motion animation variants
```

### Source Code - Services (2 files)
```
src/services/api.ts             - Axios API client with JWT
src/services/socket.ts          - Socket.IO real-time client
```

### Source Code - State Stores (3 files)
```
src/stores/authStore.ts         - Authentication state (Zustand)
src/stores/rideStore.ts         - Ride state (Zustand)
src/stores/uiStore.ts           - UI state (Zustand)
```

### Source Code - Custom Hooks (2 files)
```
src/hooks/useAuth.ts            - Authentication operations hook
src/hooks/useSocket.ts          - Socket connection hook
```

### Source Code - UI Components (6 files)
```
src/components/ui/Button.tsx     - Button component (5 variants)
src/components/ui/Input.tsx      - Input component with validation
src/components/ui/Card.tsx       - Card component
src/components/ui/BottomSheet.tsx - Draggable bottom sheet
src/components/ui/Skeleton.tsx    - Loading skeleton with shimmer
src/components/ui/Toast.tsx       - Toast notification system
```

### Source Code - Layout Components (1 file)
```
src/components/layouts/AppLayout.tsx - Main app layout
```

### Source Code - Pages (6 files)
```
src/pages/Home.tsx       - Home/dashboard page
src/pages/Login.tsx      - Login with OTP
src/pages/Booking.tsx    - Ride booking
src/pages/Ride.tsx       - Ride details
src/pages/History.tsx    - Ride history
src/pages/Profile.tsx    - User profile
```

### Source Code - App Entry (2 files)
```
src/App.tsx              - Main app component with routing
src/main.tsx             - React entry point
```

## Architecture Overview

```
ride2go/apps/passenger-web/
├── Configuration Files
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── tailwind.config.ts
│   └── ... (other config files)
├── Documentation
│   ├── README.md
│   └── PROJECT_SUMMARY.md
├── HTML Entry
│   └── index.html
└── src/
    ├── styles/
    │   └── globals.css
    ├── types/
    │   └── index.ts
    ├── utils/
    │   ├── cn.ts
    │   └── formatters.ts
    ├── animations/
    │   └── variants.ts
    ├── services/
    │   ├── api.ts
    │   └── socket.ts
    ├── stores/
    │   ├── authStore.ts
    │   ├── rideStore.ts
    │   └── uiStore.ts
    ├── hooks/
    │   ├── useAuth.ts
    │   └── useSocket.ts
    ├── components/
    │   ├── ui/
    │   │   ├── Button.tsx
    │   │   ├── Input.tsx
    │   │   ├── Card.tsx
    │   │   ├── BottomSheet.tsx
    │   │   ├── Skeleton.tsx
    │   │   └── Toast.tsx
    │   └── layouts/
    │       └── AppLayout.tsx
    ├── pages/
    │   ├── Home.tsx
    │   ├── Login.tsx
    │   ├── Booking.tsx
    │   ├── Ride.tsx
    │   ├── History.tsx
    │   └── Profile.tsx
    ├── App.tsx
    └── main.tsx
```

## Key Features by File

### Authentication
- `src/pages/Login.tsx` - Phone & OTP login
- `src/stores/authStore.ts` - Token management
- `src/services/api.ts` - JWT interceptors
- `src/hooks/useAuth.ts` - Auth operations

### Ride Booking
- `src/pages/Booking.tsx` - Booking interface
- `src/stores/rideStore.ts` - Booking state
- `src/services/api.ts` - Booking endpoints

### Real-time Features
- `src/services/socket.ts` - Socket.IO client
- `src/hooks/useSocket.ts` - Socket hook
- `src/stores/rideStore.ts` - Real-time state

### UI Components
- `src/components/ui/Button.tsx` - 5 variants
- `src/components/ui/Input.tsx` - Form input
- `src/components/ui/Card.tsx` - Card layout
- `src/components/ui/BottomSheet.tsx` - Modal
- `src/components/ui/Skeleton.tsx` - Loading
- `src/components/ui/Toast.tsx` - Notifications

### Pages
- `src/pages/Home.tsx` - Dashboard
- `src/pages/Login.tsx` - Authentication
- `src/pages/Booking.tsx` - Ride booking
- `src/pages/Ride.tsx` - Ride details
- `src/pages/History.tsx` - Past rides
- `src/pages/Profile.tsx` - User profile

### Styling
- `tailwind.config.ts` - Design system
- `src/styles/globals.css` - Global styles
- `src/utils/cn.ts` - Class merging

### Animations
- `src/animations/variants.ts` - All animations
- Component files use variants throughout

## Technologies Used

**Core**
- React 18.2.0
- TypeScript 5.2.2
- Vite 5.0.8

**UI & Styling**
- Tailwind CSS 3.3.6
- Framer Motion 10.16.4
- Lucide React 0.293.0

**State & Data**
- Zustand 4.4.2
- React Query 5.25.0
- Axios 1.6.2

**Real-time**
- Socket.IO Client 4.7.2

**Forms**
- React Hook Form 7.48.0
- Zod 3.22.4

**Development**
- ESLint 8.53.0
- Prettier 3.1.0
- Vitest 1.0.4

## Setup Instructions

```bash
# Install dependencies
npm install

# Create environment file
cp .env.example .env.local

# Configure API endpoint
# Edit .env.local with your backend URL

# Development
npm run dev

# Build
npm run build

# Lint & Format
npm run lint
npm run format
```

## Quality Standards

✓ TypeScript strict mode
✓ No `any` types
✓ Full type definitions
✓ ESLint enabled
✓ Prettier configured
✓ Accessibility support
✓ Error handling
✓ Loading states
✓ Responsive design
✓ Component reusability

## Deployment Ready

All files are production-ready and can be:
- Tested with Vitest
- Built with `npm run build`
- Deployed to any static hosting
- Connected to backend API
- Extended with additional features

---
Created: 2026-03-26
Status: Complete and Production Ready
