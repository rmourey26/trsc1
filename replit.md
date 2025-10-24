# SaverFlow

**Your money in motion — simplified.**

## Project Overview

SaverFlow is a modern financial flow management application that helps users understand their cash flow, plan ahead, and save with ease. The app provides clear forecasts, AI-powered saving suggestions, and a calm, intuitive interface inspired by water flow metaphors.

## Mission & Vision

**Vision**: Financial stress shouldn't be the default state.

**Mission**: We built SaverFlow for people who feel behind—tired of Sunday night money anxiety, tired of wondering "can I afford this?", and tired of apps that add guilt instead of clarity. SaverFlow answers the core question: "Will I be okay?"

**Core Beliefs**:
- You're not bad with money—just overwhelmed
- You deserve to know where you stand without stress
- Financial clarity is a right, not a luxury
- No jargon, no judgment, zero shame
- Privacy isn't negotiable
- Technology should serve humans, not manipulate them

## Core Features

### MVP Features (Completed)
1. **Landing Page** - Beautiful hero section with SaverFlow branding, clickable logo, and feature scroll navigation
2. **User Authentication** - Secure registration and login system with password hashing and auth protection
3. **Bank Account Management** - Mock bank account connection (simulating Plaid integration)
4. **Transaction Timeline** - Organized view of income and spending with categorization
5. **Cash Flow Forecasting** - Real forecasting with tiered confidence scoring (0-95%) based on transaction history, visual forecasts for 30/60/90 days with dynamic UI states
6. **AI-Powered Suggestions** - Personalized saving recommendations using OpenAI with approve/dismiss workflow
7. **Savings Goals** - Track progress toward financial goals with automatic updates when suggestions are approved
8. **User Settings** - Profile management (name, email, password), data export (JSON download), and account deletion with confirmation
9. **Dark Mode** - Fully functional theme toggle with persistent preference
10. **Responsive Design** - Works seamlessly on desktop and mobile
11. **Navigation Flow** - Seamless navigation with clickable logos, auth protection on dashboard routes, and logical redirects

### Future Features (Next Phase)
- Real Plaid API integration for live bank connections
- Email service (Resend) for weekly Flow Reports
- Enhanced analytics and insights
- Automated recurring transactions

## Tech Stack

### Frontend
- **Framework**: React with Vite
- **Routing**: Wouter
- **Styling**: Tailwind CSS with custom design system
- **UI Components**: Shadcn UI
- **Charts**: Recharts
- **Animations**: Framer Motion
- **State Management**: TanStack Query (React Query)
- **Forms**: React Hook Form with Zod validation

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL (via Neon)
- **ORM**: Drizzle ORM
- **Authentication**: Sessions with password hashing (bcrypt)
- **AI**: OpenAI API via Replit AI Integrations

### Design System
- **Primary Color**: Deep water blue (HSL 200 85% 45%)
- **Typography**: Inter for body, Plus Jakarta Sans for headlines
- **Spacing**: Consistent 8px grid system
- **Border Radius**: Subtle (8px for cards, 6px for components)
- **Shadows**: Minimal, used only for elevation
- **Theme**: Full dark mode support with auto-adaptation

## Application Structure

### Pages & Navigation Flow

**Public Pages:**
- `/` - Landing page with hero, features, and CTA
  - Logo: Clickable, links to `/`
  - "Sign In" button: Links to `/login`
  - "Get Started Free" button: Links to `/register`
  - "Learn More" button: Scrolls to features section
  - Footer links: About, Blog, Careers, Privacy, Terms, Pricing, Security, Features
- `/login` - User login (with clickable logo)
  - "Sign up" link: Links to `/register`
  - Successful login: Redirects to `/dashboard`
- `/register` - New user registration (with clickable logo)
  - "Sign in" link: Links to `/login`
  - Successful registration: Redirects to `/dashboard`
- `/about` - Company information and mission
- `/privacy` - Privacy policy and data protection details
- `/terms` - Terms of service and legal information
- `/pricing` - Pricing page (Free Forever plan)
- `/security` - Security practices and infrastructure details
- `/blog` - Blog placeholder (Coming Soon)
- `/careers` - Careers page and company values

**Protected Pages (Dashboard):**
- `/dashboard` - Main dashboard overview (auth protected)
  - Logo: Clickable, links to `/dashboard`
  - Sidebar navigation to all dashboard pages
  - Logout: Returns to landing page
- `/dashboard/forecast` - Cash flow forecasting with charts and confidence scoring
- `/dashboard/accounts` - Bank account management
- `/dashboard/goals` - Savings goals tracking
- `/dashboard/suggestions` - AI-powered saving suggestions with approve/dismiss workflow
- `/dashboard/settings` - User settings, profile management, data export, and account deletion

### Authentication Protection
- All `/dashboard/*` routes require authentication
- DashboardLayout checks `/api/auth/me` for session
- Unauthenticated users redirected to `/login`
- Loading state shown during auth check

### Database Schema
- **users** - User accounts with authentication
- **accounts** - Connected bank accounts (mocked for MVP)
- **transactions** - Income and expense records
- **savings_goals** - User-defined savings targets
- **ai_suggestions** - AI-generated saving recommendations

## Design Philosophy

SaverFlow follows a **calm over complexity** approach:
- Clean, minimalist interface with generous whitespace
- Water-flow inspired color palette (blues, teals)
- Smooth animations and transitions
- Clear information hierarchy
- Human-friendly language (not banking jargon)
- Trust through transparency

## Development Guidelines

### Code Organization
- Frontend components in `client/src/components/` and `client/src/pages/`
- Backend routes in `server/routes.ts`
- Shared types and schemas in `shared/schema.ts`
- Storage interface in `server/storage.ts`

### Styling Rules
- Use Tailwind utility classes from configured design tokens
- Follow `design_guidelines.md` for visual consistency
- Use Shadcn components for UI elements
- Apply `hover-elevate` and `active-elevate-2` for interactions
- Never manually implement hover states on Buttons or Badges

### Data Flow
- All API calls use TanStack Query for caching and state management
- Forms validated with Zod schemas from `shared/schema.ts`
- Mutations invalidate relevant query cache automatically
- Loading and error states handled gracefully

## Running the Project

The application runs on a single port with:
```bash
npm run dev
```

This starts:
- Express server for backend API
- Vite dev server for frontend
- Both served together (no separate ports needed)

## Environment Variables

The following secrets are configured:
- `DATABASE_URL` - PostgreSQL connection string
- `AI_INTEGRATIONS_OPENAI_API_KEY` - OpenAI API key (via Replit AI)
- `AI_INTEGRATIONS_OPENAI_BASE_URL` - OpenAI base URL (via Replit AI)
- `SESSION_SECRET` - Session encryption secret

## User Experience Highlights

- **Onboarding**: Simple 3-step process (connect → forecast → follow tips)
- **Dashboard**: At-a-glance overview of balance, income, expenses, and goals
- **Forecasting**: Visual charts showing predicted cash flow
- **AI Suggestions**: Natural language recommendations (e.g., "Move $25 today and reach your travel goal faster")
- **Goal Tracking**: Progress bars and achievement badges
- **Responsive**: Mobile-first design that scales beautifully

## Brand Voice

SaverFlow speaks like a **trusted friend, not a bank**:
- Simple, clear, human language
- Focus on peace of mind over pressure
- Clarity over complexity
- Encouraging and supportive tone
