# SaverFlow

## Overview

SaverFlow is a financial flow management application designed to provide users with financial clarity, planning tools, and AI-powered saving suggestions. Its core purpose is to simplify understanding cash flow, plan effectively, and save effortlessly, empowering individuals with confidence rather than financial stress. The project emphasizes a clean, minimalist, human-friendly interface, prioritizing user privacy and data transparency.

**Brand Positioning**: "Where wellness meets wealth" - emphasizing SaverFlow as a financial calm companion, not another budgeting app.
**Core Value Proposition**: SaverFlow predicts your next 90 days of money so you can relax and spend with confidence.

Key capabilities include secure authentication, mock bank account management, transaction tracking, cash flow forecasting with confidence scoring, AI-driven saving suggestions, savings goal tracking, predictive analytics for payday and spending patterns, and a comprehensive gamification system with 10-level progression. The application incorporates nine proprietary technologies: FlowIQ™ (AI forecasting), FlowScore™ (financial wellness scoring), SmartSave™ (AI saving suggestions), AutoCategorize+™ (AI transaction categorization), Scenario Builder 2.0™ (what-if simulations), CashPulse™ Sync (real-time account sync), MicroGoal™ Automation (automated micro-savings), AI Nudges System™ (personalized financial tips), and Spending Habits™ (challenge-based behavior change).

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
The design philosophy prioritizes calmness, minimalism, and a clean interface with ample whitespace, using a water-flow inspired color palette. Typography uses Inter for body and Plus Jakarta Sans for headlines. The application supports full dark mode, utilizes Framer Motion for smooth animations, and maintains consistent branding. UX components include real-time password strength feedback, an onboarding progress tracker, guided empty states, consistent section headers, AI content disclosure badges, a comprehensive footer, and specialized dashboard cards for SmartInsights, Spending Breakdown, Gamification Stats, and FlowScore. All page headers and footer follow a consistent design pattern.

### Technical Implementations
The frontend uses React with Vite, Wouter for routing, Tailwind CSS with Shadcn UI, Recharts for data visualization, Framer Motion for animations, TanStack Query for state management, and React Hook Form with Zod for form validation. The backend is built with Node.js and Express.js, using PostgreSQL via Neon, Drizzle ORM, bcrypt for password hashing, and OpenAI API for AI functionalities. Authentication uses Replit OIDC with session-based protected routes. The authentication flow automatically routes new users to `/onboarding` and returning users to `/dashboard`. Deep-linking is supported.

Key technical features include:
- **Business Plan System**: Supports organizations with up to 3 seats, admin/member role-based permissions, organization analytics, subscription tiers, and prorated rebates for cancellations.
- **Production Security**: Implements AES-256-GCM encryption for banking access tokens, sensitive data redaction from logs, API rate limiting, React error boundaries, and a health monitoring endpoint. **Comprehensive Security Infrastructure (Nov 2025)**: Environment-specific Content Security Policy (strict CSP in production without unsafe-inline/unsafe-eval, relaxed in development for HMR), security headers middleware (X-Frame-Options, HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy), CSRF protection via SameSite: 'lax' session cookies, and input validation/sanitization middleware for XSS and SQL injection prevention. **Database-Persisted Security (Nov 2025)**: All security features use persistent PostgreSQL storage instead of volatile in-memory Maps—audit logging writes to auditLogs table with async operations, account lockouts track in accountLockouts table with automatic cleanup, and failed login attempts persist in failedLoginAttempts table with 24-hour retention. **GDPR/CCPA Data Protection**: Article 15 (Right to Access) data summary endpoint, Article 20 (Right to Data Portability) comprehensive data export with backward-compatible deletion, and Article 17 (Right to Erasure) user data deletion with cascading resource cleanup. **External Processor Orchestration (Nov 2025)**: GDPR deletion orchestrates with Stripe (customer/subscription deletion), Plaid (token revocation), and OpenAI (documented anonymized usage) with graceful error handling that continues deletion even if external processors fail. **Cookie Consent Enforcement (Nov 2025)**: Server-side middleware with requireConsent() blocking, saveConsent() preference management, and httpOnly cookies prepared for analytics/marketing (not yet used).
- **Progressive Web App (PWA)**: Custom implementation for installability, offline support (NetworkFirst strategy for non-sensitive data), custom service worker with fintech-specific caching rules, and manifest with SaverFlow branding. Includes real-time online/offline status, user-controlled update notifications, cross-platform detection (iOS/Android/web/TWA), platform-specific install instructions, and platform indicator badge. Ready for Google Play submission via Bubblewrap/PWABuilder TWA wrapper. **Hybrid Routing**: Installed PWA users are routed straight to login/dashboard (skip marketing), while web browser users see the full marketing site; all marketing pages remain accessible via footer links in dashboard. Implementation uses `useRef` guard to prevent infinite redirect loops by ensuring only one redirect per component mount, with PWA redirects restricted to root path only. Components: PWA install prompt, update notification, offline indicator, platform indicator. Hooks: usePWAInstall, usePWAUpdate, useOnlineStatus, usePlatform, useIsInstalled, useIsPlatform, useCanInstall.
- **Background Analytics System**: Automatically generates analytics after transaction imports asynchronously, including payday predictions, spending patterns, category forecasts, and optional AI insights.
- **Automation Scheduler System**: A periodic job runner that checks every 5 minutes for automated tasks like MicroGoal automation, nudge delivery, and shortage alerts. Includes in-app notifications and graceful error handling.
- **Level Progression System**: A 10-level gamification system with exponential point-based progression, automatic point and level updates, and various point sources (daily check-ins, suggestions, challenges, achievements).
- **Cash Flow Forecasting (FlowIQ™)**: Behavioral AI-powered 30/60/90-day forecasts with tiered confidence scoring.
- **FlowScore™**: Financial wellness scoring (0-100) based on cash stability, savings rate, transaction consistency, and engagement.
- **SmartSave™ Recommendations**: AI-powered suggestions for low-friction saving opportunities.
- **AutoCategorize+™**: Hybrid AI transaction categorization with confidence scoring and user feedback.
- **Scenario Builder 2.0™**: What-if simulations for financial planning.
- **CashPulse™ Sync**: Real-time account sync monitoring.
- **MicroGoal™ Automation**: Trigger-based automated micro savings goals.
- **AI Nudges System™**: Adaptive notifications with personalized financial tips.
- **Spending Habits™**: Challenge-based approach to building healthier spending patterns with gamification.
- **Savings Challenges**: Comprehensive opt-in challenge system with hot streak tracking and multiplier rewards.
- **Predictive Analytics**: AI-powered payday prediction, shortage alerts, spending pattern analysis, category forecasting, and personalized insights dashboard.
- **Open Banking Integration System™**: Provider-agnostic banking integration architecture supporting multiple providers (Plaid active in sandbox, Tink, Finicity, Yodlee planned) using an Adapter Pattern.
- **Enhanced Onboarding System (Nov 2025)**: Multi-step wizard optimized for fast "aha moment" delivery. Features 6-step flow: (1) Welcome ("60 seconds to your forecast"), (2) Bank Connection (trust card with read-only messaging), (3) **Forecast Reveal** (THE AHA MOMENT - shows 30/60/90-day projections with confidence score), (4) Goals Setup ("Want to improve this forecast?"), (5) Notifications (optional, skippable), (6) Privacy (optional, skippable). Key innovation: Forecast reveal happens at Step 3 (within 60 seconds) to provide immediate value before asking for goals. All navigation uses shared handleNext() for consistency, progress persistence, and analytics tracking. Progressive disclosure, smooth transitions, progressive feature discovery based on user milestones, sample data generation/clearing, and gamification rewards (100 points + achievement). Components: OnboardingFlow, ForecastRevealStep (NEW), BankConnectionStep, CompletionCelebration, FeatureDiscovery, InteractiveTutorial (replayable from settings), WelcomeModal. Backend routes: POST /api/onboarding/complete (with rewards), POST /api/onboarding/sample-data, DELETE /api/onboarding/sample-data, POST /api/onboarding/feature-discovered, POST /api/onboarding/tutorial-complete. **Navigation Stability (Nov 2025)**: Fixed critical redirect loop issues: (1) Unified auth query cache key (`/api/auth/user`) across all components eliminates stale data races between Home/Onboarding/Dashboard guards, (2) Celebration modal uses state callback (`onCelebrationChange`) to prevent useEffect redirect interruption during completion UX, ensuring smooth celebration → navigation flow, (3) Skip flow properly exits to homepage using sessionStorage flag. All guards now read consistent auth state simultaneously, preventing ping-pong redirects on mobile.
- **Security**: Account management for connections and data deletion.
- **Legal Compliance**: GDPR/CCPA-compliant privacy, terms of service, consent checkboxes, AI disclosure, and financial disclaimers.

### System Design Choices
Code organization separates frontend components, backend routes, shared schemas, and storage interfaces. Styling adheres to Tailwind utility classes. The database schema includes tables for users, accounts, transactions, savings goals, AI suggestions, user stats, achievements, micro goals, scenarios, nudges, payday predictions, shortage alerts, spending patterns, category forecasts, spending habit challenges, spending habit progress, savings challenges, user savings challenges, savings milestones, audit logs (security event tracking), account lockouts (authentication security), and failed login attempts (brute force prevention). The open banking architecture (`server/banking/`) implements a provider-agnostic system using the Adapter Pattern, with canonical data models, a base `BankingProvider` interface, provider adapters (MockProvider, PlaidProvider), a `ProviderRegistry`, and a unified `BankingService`.

## External Dependencies

-   **Database**: PostgreSQL (via Neon)
-   **AI**: OpenAI API (via Replit AI Integrations)
-   **Payments**: Stripe
-   **Authentication**: Replit OIDC
-   **Banking Providers**: Mock provider, Plaid (active in sandbox mode)
-   **UI Components**: Shadcn UI
-   **Charting**: Recharts
-   **Animations**: Framer Motion
-   **State Management**: TanStack Query
-   **Form Handling/Validation**: React Hook Form, Zod
-   **Styling Framework**: Tailwind CSS
-   **Frontend Tooling**: Vite
-   **Routing**: Wouter