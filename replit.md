# Bryte Mobile App

## Overview

This is a mobile-first React application that appears to be a financial/HR assistant app called "Bryte". It features a dashboard home screen with navigation and a chat interface with voice recognition capabilities. The app is designed with a mobile viewport (375x812) and uses a modern component-based architecture with Figma-sourced design assets.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, built using Vite
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state management
- **Styling**: Tailwind CSS with custom CSS variables for theming, following a design system with specific color tokens
- **UI Components**: shadcn/ui component library (New York style) built on Radix UI primitives

### Backend Architecture
- **Server**: Express.js with TypeScript running on Node.js
- **Build Process**: Vite for frontend bundling, esbuild for server bundling
- **Development**: Hot Module Replacement (HMR) via Vite middleware in development mode
- **API Structure**: RESTful endpoints prefixed with `/api`

### Data Storage
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts` contains database table definitions
- **Current Storage**: In-memory storage implementation (`MemStorage` class) with interface ready for database migration
- **Database Config**: Requires `DATABASE_URL` environment variable for PostgreSQL connection

### Key Design Decisions

1. **Monorepo Structure**: Client code in `client/`, server code in `server/`, shared types in `shared/`
   - Enables type sharing between frontend and backend
   - Single build process handles both client and server

2. **Mobile-First Design**: App is designed for 375x812 viewport with rounded corners simulating a device frame
   - Custom Figma assets loaded from external URLs
   - Design tokens defined as CSS variables for consistent theming

3. **Voice Interface**: Push-to-talk speech recognition for voice-controlled chat
   - Supports both text and voice input modes
   - Push-to-talk model: user taps "Tap to speak" to start listening, mic stops after speech is finalized
   - Voice footer shows status: "Tap to speak" (idle), "Bryte is listening", "Bryte is thinking", "Bryte is speaking"
   - Sound toggle button controls voice output (when off, only on-screen response)
   - Stop button available during thinking/speaking states; End button exits voice mode
   - Typewriter effect with voice synthesis for responses
   - Voice mode persists when user taps "Type" to use keyboard — after sending, footer returns to voice mode
   - Only "End" button explicitly exits voice mode

4. **Path Aliases**: TypeScript configured with `@/` for client code, `@shared/` for shared code
   - Simplifies imports across the codebase

5. **Widget System in Chat**: Chat messages can include embedded widgets
   - `'timeoff'` widget: Time off balance card with hours breakdown
   - `'pagelink'` widget: Clickable card that navigates to app pages (e.g., Timecard)
   - Widgets render after typewriter animation completes, followed by SourceFeedback

6. **Pages**: Landing (`/`), Home (`/home`), Chat (`/chat`), Timecard (`/timecard`), AI First Flow (`/ai`), Clock (`/clock`)
   - Landing page has two flow buttons: "Hybrid mode" and "Two modes"
   - "Hybrid mode" button opens chat with visit=4&hybrid=true (ongoing experience with Quick Actions, canned responses, and persona context panel on left side)
   - "Two modes" button opens chat with visit=4&hybrid=true&twoModes=true — same as Hybrid mode but starts with a Figma-designed VoiceModeFooter instead of the standard ChatFooter; user can switch to text/keypad via a keyboard button, and switch back to voice via the voice button in the text footer
   - Two Modes uses the Mark persona (Line Cook, busy downtown restaurant, shift 3–11 PM) instead of Nina; all messages go to the Gemini API with the Mark system prompt (no canned responses)
   - Hybrid context panel (`HybridContextPanel`) shows persona info (Maria, RN) and 5 scenario sections with images and clickable prompts
   - AI First Flow page has a toggle at the top to switch between "AI Experience" (chat interface, no onboarding) and "Traditional UI" (standard dashboard)
   - Timecard page shows circular gauge with actual vs scheduled hours
   - Back button on Timecard returns to chat
   - Clock page shows punch clock interface (static screenshot)

7. **Quick Actions**: Chip-based action bar shown above the footer for ongoing visits (visit 4+)
   - Collapsed: "Clock" (navigates to `/clock`), "View my timecard" (opens chat with timecard summary), star icon to expand
   - Expanded: 6 action chips (Clock, View my timecard, Find open shifts, Show my schedule, View my last pay, Request time off) with blur overlay and close button
   - Chips animate in with staggered delay when expanding

## External Dependencies

### Database
- **PostgreSQL**: Primary database (via Neon serverless driver `@neondatabase/serverless`)
- **Drizzle Kit**: Database migrations and schema management

### Frontend Libraries
- **Radix UI**: Full suite of accessible UI primitives (dialogs, dropdowns, tooltips, etc.)
- **TanStack React Query**: Data fetching and caching
- **Embla Carousel**: Carousel/slider functionality
- **React Day Picker**: Date selection
- **Recharts**: Charting library
- **Vaul**: Drawer component

### Development Tools
- **Vite**: Build tool with React plugin
- **Replit Plugins**: Runtime error overlay, cartographer, dev banner for Replit environment

### Styling
- **Tailwind CSS**: Utility-first CSS framework
- **class-variance-authority**: Component variant management
- **tailwind-merge**: Intelligent class merging

### Form Handling
- **React Hook Form**: Form state management
- **Zod**: Schema validation (integrated with Drizzle via `drizzle-zod`)