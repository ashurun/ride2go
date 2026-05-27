# Ride2Go Passenger Web App

Modern, production-ready ride-sharing passenger application built with React, TypeScript, and Tailwind CSS.

## Features

- **Phone & OTP Authentication** - Secure login with OTP verification
- **Ride Booking** - Search and book rides with multiple vehicle options
- **Real-time Updates** - Live tracking and status updates via WebSocket
- **Ride History** - View past rides and ratings
- **User Profile** - Manage profile and payment methods
- **Responsive Design** - Mobile-first design that works on all devices
- **Smooth Animations** - Professional Framer Motion transitions
- **State Management** - Zustand for global state management
- **Type Safety** - Full TypeScript support with strict mode

## Tech Stack

- **Frontend Framework**: React 18
- **Language**: TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Animations**: Framer Motion
- **State Management**: Zustand
- **Data Fetching**: Axios + React Query
- **Routing**: React Router v6
- **Form Handling**: React Hook Form + Zod
- **Icons**: Lucide React
- **Testing**: Vitest + React Testing Library

## Project Structure

```
src/
├── animations/        # Framer Motion animation variants
├── components/        # Reusable UI components
│   ├── layouts/      # Layout components
│   └── ui/           # UI primitives (Button, Input, etc.)
├── hooks/            # Custom React hooks
├── pages/            # Page components
├── services/         # API and Socket.IO services
├── stores/           # Zustand stores (auth, ride, ui)
├── styles/           # Global styles and CSS variables
├── types/            # TypeScript types and interfaces
├── utils/            # Utility functions
├── App.tsx           # Main app component with routing
├── main.tsx          # React entry point
└── styles/globals.css # Global styles
```

## Setup Instructions

### Prerequisites

- Node.js >= 18
- npm >= 9

### Installation

1. Clone the repository and navigate to the passenger-web directory:

```bash
cd apps/passenger-web
```

2. Install dependencies:

```bash
npm install
```

3. Create environment configuration:

```bash
cp .env.example .env.local
```

4. Update `.env.local` with your API endpoint:

```
VITE_API_BASE_URL=http://localhost:8000/api
VITE_SOCKET_URL=http://localhost:8000
```

## Development

### Start the development server:

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Build for production:

```bash
npm run build
```

### Preview production build:

```bash
npm run preview
```

### Linting and Formatting

```bash
# Run ESLint
npm run lint

# Fix linting issues
npm run lint:fix

# Format code with Prettier
npm run format

# Type checking
npm run type-check
```

### Run Tests

```bash
npm run test

# Run tests with UI
npm run test:ui
```

## Architecture

### Authentication Flow

1. User enters phone number on login page
2. Backend sends OTP via SMS
3. User verifies OTP
4. Backend returns user data and JWT tokens
5. Tokens stored in Zustand auth store with persistence
6. Socket connection established with auth token

### Ride Booking Flow

1. User selects pickup and dropoff locations
2. App calculates fare estimate
3. User selects vehicle type
4. Ride request sent to backend
5. Real-time updates received via WebSocket
6. Driver found and assigned
7. User can track driver location in real-time

### State Management

- **authStore**: User authentication and tokens
- **rideStore**: Current ride and booking state
- **uiStore**: UI state (theme, toasts, modals)

All stores use Zustand with localStorage persistence for auth data.

## API Integration

The app communicates with backend at `http://localhost:8000/api`

### Key Endpoints

```
POST   /api/auth/login
POST   /api/auth/verify-otp
POST   /api/auth/logout
GET    /api/users/profile
PUT    /api/users/profile
POST   /api/rides/request
GET    /api/rides/:id
POST   /api/rides/:id/cancel
GET    /api/rides/history
POST   /api/rides/:id/rate
```

## WebSocket Events

Real-time events emitted by backend:

```
ride:driver-location    - Driver location update
ride:status-update      - Ride status change
ride:eta-update         - Estimated time update
ride:driver-arrived     - Driver has arrived
```

## Code Quality

- **Strict TypeScript**: No `any` types allowed
- **ESLint**: Enforces code standards
- **Prettier**: Consistent code formatting
- **Pre-commit Hooks**: Available via Husky (optional setup)

## Performance Optimizations

- Code splitting via Vite
- Lazy loaded routes
- Memoized components
- Optimized animations
- Efficient re-renders with Zustand
- Request debouncing and caching

## Accessibility

- ARIA labels on interactive elements
- Keyboard navigation support
- Semantic HTML
- Focus management
- Color contrast compliance

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- iOS Safari 12+
- Chrome Mobile

## Contributing

1. Follow TypeScript strict mode
2. Use semantic commit messages
3. Ensure ESLint passes
4. Add tests for new features
5. Update types in `/src/types`

## License

MIT License - See LICENSE file for details

## Support

For issues or questions, contact the development team or check the main project documentation.
