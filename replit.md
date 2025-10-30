# SaverFlow

## Overview

SaverFlow is a financial flow management application designed to provide users with financial clarity, planning tools, and AI-powered saving suggestions. Its core purpose is to simplify understanding cash flow, plan effectively, and save effortlessly, empowering individuals with confidence rather than financial stress. The project emphasizes a clean, minimalist, human-friendly interface, prioritizing user privacy and data transparency.

**Brand Positioning**: "Where wellness meets wealth" - emphasizing SaverFlow as a financial calm companion, not another budgeting app.
**Core Value Proposition**: SaverFlow predicts your next 90 days of money so you can relax and spend with confidence.

Key capabilities include secure authentication, mock bank account management, transaction tracking, cash flow forecasting with confidence scoring, AI-driven saving suggestions, savings goal tracking, predictive analytics for payday and spending patterns, and a comprehensive gamification system with 10-level progression to encourage positive financial behaviors. The application incorporates nine proprietary technologies: FlowIQ™ (AI forecasting), FlowScore™ (financial wellness scoring), SmartSave™ (AI saving suggestions), AutoCategorize+™ (AI transaction categorization), Scenario Builder 2.0™ (what-if simulations), CashPulse™ Sync (real-time account sync), MicroGoal™ Automation (automated micro-savings), AI Nudges System™ (personalized financial tips), and Spending Habits™ (challenge-based behavior change).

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

SaverFlow employs a modern full-stack architecture built for scalability and an engaging user experience.

### UI/UX Decisions
The design philosophy prioritizes calmness, minimalism, and a clean interface with ample whitespace, using a water-flow inspired color palette. Typography uses Inter for body and Plus Jakarta Sans for headlines. The application supports full dark mode, utilizes Framer Motion for smooth animations, and maintains consistent branding. UX components include real-time password strength feedback, an onboarding progress tracker, guided empty states, consistent section headers, AI content disclosure badges, a comprehensive footer, and specialized dashboard cards for SmartInsights, Spending Breakdown, Gamification Stats, and FlowScore.

All page headers and footer follow a consistent design pattern: Logo Size "lg", consistent header styling, fixed positioning, and mobile optimization.

### Technical Implementations
The frontend uses React with Vite, Wouter for routing, Tailwind CSS with Shadcn UI, Recharts for data visualization, Framer Motion for animations, TanStack Query for state management, and React Hook Form with Zod for form validation. The backend is built with Node.js and Express.js, using PostgreSQL via Neon, Drizzle ORM, bcrypt for password hashing, and OpenAI API for AI functionalities. Authentication uses Replit OIDC with session-based protected routes. The authentication flow automatically routes new users to `/onboarding` and returning users to `/dashboard`. Deep-linking is supported via `req.session.returnTo`.

**Business Plan System (October 2025):**
- **Team Management**: Organizations support up to 3 seats with admin/member role-based permissions
- **Organization Analytics**: Aggregated financial metrics across all team members (transactions, spending, income, savings, FlowScore)
- **Subscription Tiers**: $29.99/month or $306/year (15% annual discount)
- **Immediate Cancellation with Prorated Rebates**: When Business Plan is cancelled, all members lose access immediately AND receive prorated credits to Stripe customer balance based on unused subscription time
- **Rebate Calculation**: `(unusedTime / totalPeriod) * subscriptionPrice` issued as negative customer balance transaction
- **Member Lifecycle**: Invite via email → Accept invitation → Active member → Remove/Downgrade terminates access
- **Security**: Cross-organization validation on all routes, atomic seat management prevents race conditions
- **Atomic Operations**: Subscription upgrades/downgrades with comprehensive rollback on failures
- **Implementation**: Organizations and organizationMembers tables, 7 API endpoints, 3 middleware functions, Team UI at `/dashboard/team`

**Production Security (October 2025):**
- **Encryption**: Banking access tokens encrypted at rest using AES-256-GCM (server/encryption.ts)
- **Log Redaction**: Sensitive data (tokens, PII) automatically redacted from logs (server/log-redaction.ts)
- **Rate Limiting**: API abuse prevention with stricter limits on auth endpoints (express-rate-limit)
- **Error Boundaries**: React error boundaries prevent full app crashes (client/src/components/ErrorBoundary.tsx)
- **Health Monitoring**: `/api/health` endpoint for production monitoring (server/routes.ts)
- **Environment Configuration**: Production-ready config system with graceful degradation (server/config.ts)

**Background Analytics System (October 2025):**
- **Automatic Generation**: Analytics are automatically generated after transaction imports through banking sync
- **Fire-and-Forget**: Analytics run asynchronously in background without blocking the sync response
- **Graceful Degradation**: OpenAI client is only instantiated when API key is present; analytics work without AI features
- **Components**: Payday predictions, spending patterns, category forecasts, AI insights (optional)
- **Storage**: Uses upsert operations to prevent duplicates when re-running analytics
- **Minimum Data**: Requires at least 3 transactions for analytics, 2+ income transactions for payday prediction
- **Implementation**: `server/background-analytics.ts` with integration in `/api/banking/sync` endpoint

**Automation Scheduler System (October 2025):**
- **Periodic Job Runner**: Checks every 5 minutes for automated tasks using setInterval
- **MicroGoal Automation**: Automatically detects and executes MicroGoal triggers (balance thresholds, transaction patterns), awards 25 points per execution
- **Nudge Delivery**: Delivers pending nudges when sendAt time is reached, persists sentAt timestamp
- **Shortage Alerts**: Monitors active shortage alerts and creates high-priority nudges for upcoming shortfalls (within 3 days)
- **In-App Notifications**: Notification bell component in dashboard header displays real-time alerts with priority-based styling
- **Graceful Error Handling**: Per-user error isolation prevents one user's failure from affecting others
- **Environment Control**: Can be disabled via AUTOMATION_JOBS_ENABLED=false flag
- **Implementation**: `server/scheduler.ts` initialized in `server/index.ts`, UI in `client/src/components/notification-bell.tsx`

**Level Progression System (October 2025):**
- **10-Level Gamification**: Exponential point-based progression from "Newbie" (Level 1) to "Flow Legend" (Level 10)
- **Point Thresholds**: [0, 100, 250, 500, 1000, 2000, 3500, 5500, 8000, 12000] points with max at 20,000
- **Automatic Calculation**: Centralized `awardPoints()` helper automatically updates both points and levels
- **Level Names**: "Newbie" → "Money Aware" → "Budget Builder" → "Flow Finder" → "Savings Starter" → "Cash Flow Pro" → "Financial Guru" → "Money Master" → "Wealth Wizard" → "Flow Legend"
- **Point Sources**: Daily check-ins (10), approving suggestions (50), completing challenges (10-1000+), achievements (100-1000)
- **Important**: Points have NO monetary value - purely for gamification and engagement
- **Shared Constants**: `shared/level-constants.ts` ensures frontend/backend consistency
- **Implementation**: `server/utils/level-progression.ts` (backend), `client/src/components/gamification-stats.tsx` (frontend UI)

Core features include:
- **Cash Flow Forecasting (FlowIQ™)**: Behavioral AI-powered 30/60/90-day forecasts with tiered confidence scoring.
- **FlowScore™**: Financial wellness scoring (0-100) based on cash stability, savings rate, transaction consistency, and engagement.
- **SmartSave™ Recommendations**: AI-powered suggestions for low-friction saving opportunities.
- **AutoCategorize+™**: Hybrid AI transaction categorization with confidence scoring and user feedback.
- **Scenario Builder 2.0™**: What-if simulations for financial planning.
- **CashPulse™ Sync**: Real-time account sync monitoring.
- **MicroGoal™ Automation**: Trigger-based automated micro savings goals.
- **AI Nudges System™**: Adaptive notifications with personalized financial tips.
- **Spending Habits™**: Challenge-based approach to building healthier spending patterns with gamification.
- **Savings Challenges**: Comprehensive opt-in challenge system with 6 types, hot streak tracking, multiplier rewards, and integration with gamification.
- **Predictive Analytics**: AI-powered payday prediction, shortage alerts, spending pattern analysis, category forecasting, and personalized insights dashboard.
- **Business Plan ($29.99/month, $306/year)**: Team management system supporting up to 3 seats (1 admin + 2 members) with organization-level analytics, role-based access control, and immediate cancellation termination across all members.
- **Prorated Rebate Disbursements**: Automated prorated credit system for subscription cancellations using Stripe customer balance transactions (not refunds). Credits are issued to customer balance based on unused time and can be applied to future purchases or disbursed.
- **Open Banking Integration System™**: Provider-agnostic banking integration architecture supporting multiple providers (Plaid, Tink, Finicity, Yodlee) using Adapter Pattern, with a functional mock provider.
- **Onboarding**: Streamlined user setup including account creation, sample data, and initial AI suggestions.
- **Security**: Account management for connections and data deletion.
- **Legal Compliance**: GDPR/CCPA-compliant privacy, terms of service, consent checkboxes, AI disclosure, and financial disclaimers.

### System Design Choices
Code organization separates frontend components, backend routes, shared schemas, and storage interfaces. Styling adheres to Tailwind utility classes. The database schema includes tables for users, accounts, transactions, savings goals, AI suggestions, user stats, achievements, micro goals, scenarios, nudges, payday predictions, shortage alerts, spending patterns, category forecasts, spending habit challenges, spending habit progress, savings challenges, user savings challenges, and savings milestones. Key routes cover all main application pages. The predictive analytics and spending habits systems use dedicated AI services.

The open banking architecture (`server/banking/`) implements a provider-agnostic system using the Adapter Pattern, with canonical data models, a base `BankingProvider` interface, provider adapters (MockProvider, PlaidProvider), a `ProviderRegistry`, and a unified `BankingService`. **Plaid provider is now active** with sandbox credentials, supporting 15,000+ US/Canada financial institutions with Auth and Transactions products. API routes at `/api/banking/*` demonstrate the architecture: `/providers`, `/institutions`, `/link`, `/sync`, `/plaid/link-token`, and `/demo`. Future integrations: Tink (Europe), Finicity (lending), Yodlee (Asia-Pacific), Link Money (Pay by Bank).

## External Dependencies

-   **Database**: PostgreSQL (via Neon)
-   **AI**: OpenAI API (via Replit AI Integrations)
-   **Payments**: Stripe
-   **Authentication**: Replit OIDC
-   **Banking Providers**: Multi-provider support via agnostic adapter architecture (Mock provider active, **Plaid active in sandbox mode**, Tink/Finicity/Yodlee/Link Money planned)
-   **UI Components**: Shadcn UI
-   **Charting**: Recharts
-   **Animations**: Framer Motion
-   **State Management**: TanStack Query
-   **Form Handling/Validation**: React Hook Form, Zod
-   **Styling Framework**: Tailwind CSS
-   **Frontend Tooling**: Vite
-   **Routing**: Wouter