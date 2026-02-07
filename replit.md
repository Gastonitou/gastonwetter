# Maktoub - Dating App for Tunisians in Europe

## Overview

Maktoub is a respectful dating application designed specifically for Tunisian singles living in Europe. The platform focuses on serious relationships and marriage, with features for religious preferences, mutual matching, and chat functionality after matching. The application is built with a React frontend and Express backend, using PostgreSQL for data persistence.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for development and production builds
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state management
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **UI Components**: Radix UI primitives with custom styling using class-variance-authority
- **Animations**: Framer Motion for UI transitions

The frontend follows a standard React SPA pattern with:
- Pages located in `client/src/pages/`
- Reusable UI components in `client/src/components/ui/`
- Custom hooks in `client/src/hooks/`
- API utilities in `client/src/lib/`

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Runtime**: Node.js with tsx for TypeScript execution
- **Authentication**: JWT-based token authentication with bcryptjs for password hashing
- **API Pattern**: RESTful API with `/api` prefix
- **Development**: Vite middleware integration for hot module replacement

The server structure includes:
- `server/index.ts` - Main entry point with Express setup
- `server/routes.ts` - API route definitions with auth middleware
- `server/storage.ts` - Database access layer (Repository pattern)
- `server/db.ts` - Database connection setup
- `server/vite.ts` - Vite development server integration
- `server/static.ts` - Static file serving for production

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` (shared between frontend and backend)
- **Migrations**: Drizzle Kit for schema migrations (`drizzle-kit push`)

### Database Schema
The application uses seven main tables:
- `users` - User profiles with authentication data, location, religiosity, intent, and premium status
- `likes` - Tracks user likes for matching algorithm
- `matches` - Stores mutual matches between users
- `messages` - Chat messages within matches
- `blocks` - User blocking functionality
- `reports` - User reports for inappropriate behavior
- `verification_tokens` - Email verification tokens

### Premium Features (Stripe Integration)
- **Stripe Integration**: Full payment processing with stripe-replit-sync
- **Premium Subscription**: Monthly (€14.99) and yearly (€99.99) plans
- **Premium Benefits**: Unlimited swipes, see who liked you, premium badge on profile
- **Webhook Handling**: Automatic subscription status updates via Stripe webhooks
- **Server Files**: `server/stripeClient.ts`, `server/stripeService.ts`, `server/webhookHandlers.ts`

### Swipe Limit System
- **Free Users**: 10 swipes per day with automatic 24-hour reset
- **Premium Users**: Unlimited swipes
- **Database Fields**: `dailySwipesRemaining`, `lastSwipeReset` in users table
- **Auto Reset**: Swipes reset automatically after 24 hours from last reset
- **API Endpoints**: 
  - `GET /api/swipes/status` - Check remaining swipes
  - `GET /api/likes/received` - See who liked you (Premium only for full profiles)
  - `POST /api/likes` - Like a user (checks swipe limit)

### Matching Features
- **Compatibility Score**: Algorithm calculates match percentage (0-100%) based on religiosity, intent, age, children preference, smoking, and location
- **Multi-Photo Gallery**: Support for up to 6 profile images with swipeable navigation
- **Match Animation**: Heart and confetti celebration when matches occur
- **Report Functionality**: Users can report inappropriate profiles

### Authentication Flow
1. Users register with email/password and profile information
2. Passwords are hashed using bcryptjs
3. JWT tokens are issued upon successful login
4. Frontend stores tokens in localStorage
5. Protected routes use Bearer token authentication

### Build System
- Development: `npm run dev` starts the Express server with Vite middleware
- Production: `npm run build` compiles both client (Vite) and server (esbuild)
- The build script bundles specific dependencies to optimize cold start times

## External Dependencies

### Database
- **PostgreSQL**: Primary database, configured via `DATABASE_URL` environment variable
- **Drizzle ORM**: Type-safe database queries and schema management

### Authentication
- **jsonwebtoken**: JWT token generation and verification
- **bcryptjs**: Password hashing

### Third-Party UI Libraries
- **Radix UI**: Accessible component primitives (dialogs, dropdowns, forms, etc.)
- **Framer Motion**: Animation library
- **Lucide React**: Icon library
- **cmdk**: Command menu component

### Development Tools
- **Vite**: Frontend build tool with HMR
- **esbuild**: Server bundling for production
- **Drizzle Kit**: Database migration management

### Required Environment Variables
- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: (Optional) Secret for JWT signing, auto-generated if not provided