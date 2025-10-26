# SaverFlow

**Your money in motion — simplified.**

## Overview

SaverFlow is a modern financial flow management application designed to help users understand their cash flow, plan, and save effortlessly. It provides clear financial forecasts, AI-powered saving suggestions, and a calm, intuitive interface inspired by water flow. The project's mission is to empower individuals with financial clarity and confidence, believing that financial stress should not be the default state. SaverFlow aims to be a trusted friend, offering a clean, minimalist, and human-friendly experience that prioritizes privacy and transparency.

Key capabilities include secure user authentication, mock bank account management, transaction timelines, cash flow forecasting with confidence scoring, AI-powered saving suggestions, and savings goal tracking. The application also integrates a comprehensive gamification system to motivate positive financial behaviors through points, levels, streaks, and achievements.

**Recent Visual Enhancements (October 2025):**
- Landing page hero with animated balance flow visualization and live indicators
- Interactive "How It Works" section with UI mockup previews showing actual app interfaces (fixed navigation with id="features" anchor link)
- Enhanced forecast charts with multi-color gradient fills and live badges
- All animations use proper HSL color syntax and avoid layout shifts on hover
- Consistent visual hierarchy with attention-grabbing elements that educate users
- **New landing page improvements**: Updated hero copy to "Stop guessing. Start knowing where your money goes", added social proof testimonials (3 customer quotes with 5-star ratings), user count badge showing "2,400+ people taking control", improved CTAs, working "See How It Works" anchor navigation
- **Smart Insights component**: AI-powered financial tips card analyzing runway, savings rate, and spending patterns with actionable recommendations
- **Spending Breakdown component**: Visual pie chart and category list showing spending by category with Lucide React icons (no emoji), progress bars, and percentages
- **Gamification Stats component**: Enhanced visibility with level progress bar, total points display, and streak cards with gradient backgrounds
- **Comprehensive pricing page redesign**: Renamed tiers (Free, Essential, Advanced, Teams), enlarged pricing display, green "Save 17% annually" badge, consistent CTAs, trust badges, upgrade prompt with Apple/Google Pay, Compare Plans toggle, user testimonial, smooth Framer Motion animations
- **Professional trust & credibility enhancements (October 2025)**: Trust badges section with honest security claims (Bank-Level Encryption, Enterprise-Grade Security, Privacy-First Data Protection, Read-Only Access), statistics section showcasing credible metrics ($12M+ tracked, 2,400+ users, 90-day forecasts, 24/7 availability), professional 5-column footer with social media links (Twitter, LinkedIn, GitHub, Email), company mission statement, proper legal sections, "Made with care in San Francisco, CA", and "Security & Compliance" link. All compliance claims are honest and defensible (no false SOC 2 or GDPR certifications).
- **Technology Vision section (October 2025)**: Added comprehensive roadmap section to About page showcasing 8 proprietary technologies in development: FlowIQ™ Engine (behavioral AI predictions), SmartSave™ Recommendations (ML saving opportunities), AutoCategorize+™ (hybrid AI categorization), Scenario Builder 2.0™ (what-if forecasts), CashPulse™ Sync (real-time data), MicroGoal™ Automation (behavior-based savings), FlowScore™ (financial wellness metric), AI Nudges System™ (adaptive notifications). All descriptions use transparent, aspirational language ("we're building," "our vision") with explicit roadmap disclaimer to maintain credibility without over-promising.

## User Preferences

I prefer clear, simple, and human-friendly language, avoiding jargon.
I value a calm and intuitive user interface with smooth animations and transitions.
I expect a responsive design that works seamlessly across devices.
I appreciate systems that offer clear feedback and positive reinforcement without being intrusive.
I want to be guided with clear directions, especially in empty states.
I prefer detailed explanations when necessary, particularly for complex concepts like forecast confidence.
Do not make changes to the `shared/schema.ts` file without explicit instruction.
Ensure full dark mode support with auto-adaptation for theme preferences.
I prefer to have a consistent visual pattern across all empty states.
I want a development process that prioritizes stability, ensuring critical bugs, especially in onboarding flows, are fixed promptly with robust solutions.

## System Architecture

SaverFlow is built on a modern full-stack architecture designed for scalability and a rich user experience.

### UI/UX Decisions
- **Design Philosophy**: Calm over complexity, clean, minimalist interface with generous whitespace, water-flow inspired color palette (blues, teals).
- **Typography**: Inter for body, Plus Jakarta Sans for headlines.
- **Spacing**: Consistent 8px grid system.
- **Border Radius**: Subtle (8px for cards, 6px for components).
- **Shadows**: Minimal, used only for elevation.
- **Theme**: Full dark mode support with persistent preference.
- **Interaction**: Smooth animations and transitions using Framer Motion. `hover-elevate` and `active-elevate-2` for interactive elements.
- **Branding**: Clickable logo for navigation.
- **Language**: Human-friendly, non-jargon.
- **UX Components**:
    - **PasswordStrength**: Real-time visual feedback for password strength during registration.
    - **QuickActions**: Onboarding progress tracker, guiding users through initial setup.
    - **EmptyState**: Guides users with clear actions when no data is present.
    - **SectionHeader**: Provides consistent visual organization for content sections.
    - **AIDisclosure**: Badge and full-width variants for transparent AI content disclosure on suggestions and forecast pages.
    - **Footer**: Site-wide footer with legal links (Privacy, Terms) accessible from all pages.
    - **SmartInsights**: Dashboard card showing AI-powered financial insights and tips based on user's financial data (runway, savings rate, spending patterns).
    - **SpendingBreakdown**: Visual component with pie chart and category list showing spending breakdown with Lucide icons, progress bars, and percentages.
    - **GamificationStats**: Three-card layout displaying level progress, total points, and streak information with gradient backgrounds and visual indicators.

### Technical Implementations
- **Frontend**: React with Vite, Wouter for routing, Tailwind CSS with Shadcn UI for styling, Recharts for data visualization, Framer Motion for animations, TanStack Query for state management, and React Hook Form with Zod for form validation.
- **Backend**: Node.js with Express.js, PostgreSQL via Neon for the database, Drizzle ORM, bcrypt for password hashing, and OpenAI API for AI features.
- **Authentication**: Session-based authentication with protected routes for dashboard sections.
- **Data Flow**: TanStack Query manages API calls, caching, and state. Zod schemas validate forms. Mutations automatically invalidate relevant query caches.
- **Gamification**: System with points, levels, streaks, achievements, and confetti animations/toast notifications for positive reinforcement.
- **Core Features**:
    - **Cash Flow Forecasting**: Real forecasting with tiered confidence scoring (0-95%) and visual forecasts for 30/60/90 days.
    - **AI-Powered Suggestions**: Personalized saving recommendations with approve/dismiss workflows.
    - **Onboarding**: Streamlined flow (Register → Auto-login → Onboarding → Connect Bank → Aha Moment → Dashboard) including account creation, sample transactions, runway calculation, and AI saving suggestions.
    - **Security**: Connections Management page to view/disconnect accounts, delete data. Enhanced onboarding security summary.
    - **Legal Compliance**: Comprehensive GDPR/CCPA privacy policy, terms of service with financial disclaimers, mandatory consent checkboxes in registration (validated server-side), AI disclosure badges on all AI-generated content, financial disclaimers on forecast page, and consistent refund policy across all pages.

### System Design Choices
- **Code Organization**: Frontend components in `client/src`, backend routes in `server/routes.ts`, shared types/schemas in `shared/schema.ts`, and storage interface in `server/storage.ts`.
- **Styling Rules**: Strict adherence to Tailwind utility classes from configured design tokens and `design_guidelines.md`. Avoid dynamic Tailwind classes.
- **Database Schema**: Includes tables for `users`, `accounts`, `transactions`, `savings_goals`, `ai_suggestions`, `user_stats`, and `achievements`.

## External Dependencies

-   **Database**: PostgreSQL (via Neon)
-   **AI**: OpenAI API (via Replit AI Integrations)
-   **Authentication**: bcrypt (for password hashing)
-   **UI Components**: Shadcn UI
-   **Charting**: Recharts
-   **Animations**: Framer Motion
-   **State Management**: TanStack Query (React Query)
-   **Form Handling/Validation**: React Hook Form, Zod
-   **Styling Framework**: Tailwind CSS
-   **Frontend Tooling**: Vite
-   **Routing**: Wouter