# PokerTrack Pro

## Overview

PokerTrack Pro is a poker tournament tracking application that allows players to record and analyze their tournament performance. The application consists of a React frontend with a Node.js/Express backend, using PostgreSQL for data persistence through Drizzle ORM.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

The application follows a monorepo structure with a clear separation between client and server code:

- **Frontend**: React with TypeScript, built with Vite
- **Backend**: Node.js with Express
- **Database**: PostgreSQL with Drizzle ORM
- **UI Framework**: shadcn/ui components with Tailwind CSS
- **State Management**: TanStack Query for server state
- **Routing**: Wouter for client-side routing

## Key Components

### Frontend Architecture
- **React SPA**: Built with TypeScript and modern React patterns
- **Component Library**: Extensive use of shadcn/ui components for consistent UI
- **Styling**: Tailwind CSS with custom poker-themed color palette
- **Forms**: React Hook Form with Zod validation
- **State Management**: TanStack Query for server state, local state with React hooks

### Backend Architecture
- **Express Server**: RESTful API with middleware for logging and error handling
- **Storage Layer**: PostgreSQL database with Drizzle ORM for data persistence
- **API Routes**: RESTful endpoints for tournaments and hands management
- **Development Setup**: Vite integration for hot reloading in development

### Database Schema
- **Tournaments**: Core tournament data including buy-in, location, status, and chip counts
- **Hands**: Individual hand records linked to tournaments with position, cards, and results
- **Schema Management**: Drizzle ORM with PostgreSQL dialect

## Data Flow

1. **Tournament Creation**: Users create tournaments through a form that validates data and stores it via API
2. **Hand Entry**: During play, users record individual hands with card combinations, positions, and outcomes
3. **Statistics Calculation**: Backend calculates poker statistics (VPIP, PFR, premium hands, win rate)
4. **Real-time Updates**: TanStack Query manages cache invalidation for immediate UI updates

## Recent Changes

- **Database Integration**: Added PostgreSQL database with Drizzle ORM for persistent data storage
- **Card Selector Redesign**: Replaced complex 13x13 grid with efficient 3-step selection (first card, second card, suited/offsuit toggle)
- **Multi-Action Hand Entry**: Redesigned action tracking to support multiple actions per street (preflop, flop, turn, river)
- **Position Order Fix**: Corrected position sequence to follow clockwise button movement (BTN → CO → HJ → LJ → MP → UTG+1 → UTG → BB → SB)
- **UI Layout Optimization**: Relocated position and blind level selectors to upper right corner with smaller form factors
- **Enhanced Action Interface**: Each street now allows multiple actions with visual tags and removal capability
- **User Interface Improvements**: Enhanced tournament creation form and hand entry workflow
- **Statistics Integration**: Real-time poker statistics calculation (VPIP, PFR, premium hands, win rate)

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database connection
- **drizzle-orm**: Database ORM with schema management
- **@tanstack/react-query**: Server state management
- **@radix-ui/***: Accessible UI primitives for shadcn/ui components
- **wouter**: Lightweight client-side routing
- **react-hook-form**: Form state management
- **zod**: Runtime type validation

### Development Dependencies
- **Vite**: Build tool and development server
- **TypeScript**: Type safety throughout the application
- **Tailwind CSS**: Utility-first styling
- **ESBuild**: Production bundling for server code

## Deployment Strategy

The application is configured for deployment with:

### Build Process
- **Client**: Vite builds the React app to `dist/public`
- **Server**: ESBuild bundles the Express server to `dist/index.js`
- **Database**: Drizzle migrations managed through `db:push` command

### Environment Configuration
- **Development**: Uses Vite dev server with Express API proxy
- **Production**: Serves static files through Express with API routes
- **Database**: Expects `DATABASE_URL` environment variable for PostgreSQL connection

### Key Scripts
- `dev`: Development mode with hot reloading
- `build`: Production build for both client and server
- `start`: Production server startup
- `db:push`: Database schema synchronization

The application is designed to work seamlessly in Replit's environment with proper asset handling and development tooling integration.