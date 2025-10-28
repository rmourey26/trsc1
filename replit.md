# SaverFlow

## Overview

SaverFlow is a financial flow management application designed to provide users with financial clarity, planning tools, and AI-powered saving suggestions. Its core purpose is to simplify understanding cash flow, plan effectively, and save effortlessly, empowering individuals with confidence rather than financial stress. The project emphasizes a clean, minimalist, human-friendly interface, prioritizing user privacy and data transparency.

### Conversion-Focused Messaging (Updated Oct 2025)
**Brand Positioning**: "Where wellness meets wealth" - emphasizing SaverFlow as a financial calm companion, not another budgeting app.

**Core Value Proposition**: SaverFlow predicts your next 90 days of money so you can relax and spend with confidence. Focus on emotional benefits (calm, confidence, sleep well) over technical features.

**Conversion Strategy**:
- **Primary CTA**: "Start Free Trial" (consistently applied site-wide)
- **Social Proof**: "Join 500+ people in early access" (bold emphasis)
- **ROI Messaging**: "Most users save $200+ monthly using SaverFlow's SmartSave™ suggestions"
- **Trial Structure**: 7-day free trial, no credit card required, $4.99/month after trial
- **Security Assurance**: "Bank-level security. Read-only access. We never move your money." (persistent footer badge on all pages)
- **3-Step Visual Demo**: Interactive animated sequence showing forecast → insight → save workflow using Framer Motion
- **Trust Building**: Data protection page (/data-protection) explaining privacy-first approach with visual clarity

**Key Messaging Hooks**:
- "Not another budgeting app — your financial calm companion"
- "Stop the Sunday scaries" (pre-payday anxiety)
- "No more pit-in-stomach moments checking your balance"
- "You deserve to sleep well at night"
- Emphasis on predictability and confidence over restriction and guilt

Key capabilities include secure authentication, mock bank account management, transaction tracking, cash flow forecasting with confidence scoring, AI-driven saving suggestions, savings goal tracking, predictive analytics for payday and spending patterns, and a comprehensive gamification system to encourage positive financial behaviors. The application incorporates nine proprietary technologies: FlowIQ™ (AI forecasting), FlowScore™ (financial wellness scoring), SmartSave™ (AI saving suggestions), AutoCategorize+™ (AI transaction categorization), Scenario Builder 2.0™ (what-if simulations), CashPulse™ Sync (real-time account sync), MicroGoal™ Automation (automated micro-savings), AI Nudges System™ (personalized financial tips), and Spending Habits™ (challenge-based behavior change). Enhanced with predictive analytics capabilities including payday prediction, shortage alerts, spending pattern analysis, and category forecasting. Features a comprehensive Savings Challenges system with hot streak tracking and multiplier rewards.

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
The design philosophy prioritizes calmness, minimalism, and a clean interface with ample whitespace, using a water-flow inspired color palette. Typography uses Inter for body and Plus Jakarta Sans for headlines. Consistent spacing (8px grid), subtle border radii, and minimal shadows are used. The application supports full dark mode, utilizes Framer Motion for smooth animations, and maintains consistent branding with a clickable logo. UX components include real-time password strength feedback, an onboarding progress tracker, guided empty states, consistent section headers, AI content disclosure badges, a comprehensive footer, and specialized dashboard cards for SmartInsights, Spending Breakdown, Gamification Stats, and FlowScore.

All page headers and footer follow a consistent design pattern:
- **Logo Size**: "lg" across all pre-login pages, post-login pages, and footer for visual uniformity and brand presence
- **Header Styling**: Sidebar color scheme (bg-sidebar/95, backdrop-blur-sm, border-sidebar-border) applied consistently to pre-login pages (landing, about, privacy, terms, careers, how-it-works, pricing, security, blog, cookies, compliance, press) and post-login dashboard header
- **Fixed Positioning**: Pre-login headers use fixed positioning with z-50 for persistent navigation
- **Mobile Optimization**: Dashboard header shows large logo on mobile and sidebar trigger on desktop

### Technical Implementations
The frontend uses React with Vite, Wouter for routing, Tailwind CSS with Shadcn UI for styling, Recharts for data visualization, Framer Motion for animations, TanStack Query for state management, and React Hook Form with Zod for form validation. The backend is built with Node.js and Express.js, using PostgreSQL via Neon, Drizzle ORM, bcrypt for password hashing, and OpenAI API for AI functionalities. Authentication uses Replit OIDC with session-based protected routes. The authentication flow automatically routes new users (no `user_stats`) to `/onboarding` and returning users (has `user_stats`) directly to `/dashboard`. User stats are automatically initialized when creating the first account, ensuring proper onboarding completion. Deep-linking is supported via `req.session.returnTo`. Data flow is managed by TanStack Query, and forms are validated using Zod. A gamification system provides positive reinforcement through points, levels, streaks, and achievements.

Core features include:
- **Cash Flow Forecasting (FlowIQ™)**: Behavioral AI-powered 30/60/90-day forecasts with tiered confidence scoring.
- **FlowScore™**: Financial wellness scoring (0-100) based on cash stability, savings rate, transaction consistency, and engagement.
- **SmartSave™ Recommendations**: AI-powered suggestions for low-friction saving opportunities.
- **AutoCategorize+™**: Hybrid AI transaction categorization with confidence scoring and user feedback.
- **Scenario Builder 2.0™**: What-if simulations for financial planning, showing FlowScore impact.
- **CashPulse™ Sync**: Real-time account sync monitoring and manual refresh.
- **MicroGoal™ Automation**: Trigger-based automated micro savings goals.
- **AI Nudges System™**: Adaptive notifications with personalized financial tips.
- **Spending Habits™**: Challenge-based approach to building healthier spending patterns. AI analyzes spending by category and generates personalized challenges (reduce_category, no_spend_category, daily_limit). Features gamification with points and achievements, progress tracking, and potential savings calculations. Integrates with FlowScore to show habit impact on financial wellness.
- **Savings Challenges**: Comprehensive opt-in challenge system with 6 challenge types (daily_saver, weekly_goal, monthly_milestone, streak_bonus, amount_milestone, consistency). Features hot streak tracking where 3+ consecutive days of saving earns 2x points multiplier. Includes dedicated page with enrollment flow, progress tracking, milestones, and dashboard widget. Visual indicators (Flame icon) show streak status with color coding: orange for hot streaks (3+ days), muted for regular streaks. Advanced features include: (1) detailed progress history tracking capturing amount, totals, streak day, and hot streak state per save, (2) per-challenge hot streak state stored on individual records, (3) challenge type-specific completion logic (streak challenges complete on streakDays, amount challenges complete on targetAmount), (4) automatic expiration handling that blocks saves to expired challenges, (5) multi-tier achievement milestones at 1, 3, 5, and 10 completions with progressive rewards (200/300/500/1000 points), (6) accurate progress percentage calculation branching on challenge type (streak vs amount), and (7) totalGoalsCompleted tracking integrated with broader gamification metrics. Fully integrated with gamification system for points and achievements.
- **Predictive Analytics**: AI-powered payday prediction, shortage alerts, spending pattern analysis, category forecasting, and personalized insights dashboard.
- **Prorated Subscription Credits (Rebate/Disbursement)**: Automated prorated credit system for subscription cancellations. Based on 30-day rolling billing cycles, users who cancel receive credits for unused days (days 1-29 of cycle). Credits are processed as rebates/disbursements rather than chargebacks, using Stripe customer balance transactions. Stripe automatically disburses positive balances to the original payment method within 5-10 business days. Cancellation preview shows exact credit amount, percentage, and days refunded before confirmation. Note: "Free plan" is a 7-day free trial—no perpetual free tier exists. Payment plans: $4.99/month. The free trial period is automatically set when users sign up and enforced in the backend.
- **Onboarding**: Streamlined user setup including account creation, sample data, and initial AI suggestions.
- **Security**: Account management for viewing/disconnecting connections and data deletion.
- **Legal Compliance**: GDPR/CCPA-compliant privacy, terms of service, consent checkboxes, AI disclosure, and financial disclaimers.

### System Design Choices
Code organization separates frontend components, backend routes, shared schemas, and storage interfaces. Styling strictly adheres to Tailwind utility classes based on configured design tokens. The database schema includes tables for `users`, `accounts`, `transactions`, `savings_goals`, `ai_suggestions`, `user_stats`, `achievements`, `micro_goals`, `scenarios`, `nudges`, `payday_predictions`, `shortage_alerts`, `spending_patterns`, `category_forecasts`, `spending_habit_challenges`, `spending_habit_progress`, `savings_challenges`, `user_savings_challenges`, and `savings_milestones`, with extended fields for AI-driven features, sync status, scenario details, predictive analytics, habit tracking, and challenge progression. Key routes cover all main application pages from landing to dashboard, forecasting, goals, insights (predictive analytics), habits (spending challenges), challenges (savings challenges), and legal information. The predictive analytics system uses a dedicated AI service (`server/ai-analytics.ts`) that analyzes transaction history to detect income patterns, predict cash flow issues, identify spending trends, and forecast future expenses by category. The Spending Habits™ system uses a dedicated AI service (`server/ai-habits.ts`) that generates personalized spending challenges based on transaction patterns. The Savings Challenges system tracks user participation with hot streak logic (lastActivityDate comparison) and awards bonus multipliers for consistency.

## External Dependencies

-   **Database**: PostgreSQL (via Neon)
-   **AI**: OpenAI API (via Replit AI Integrations)
-   **Payments**: Stripe (for subscriptions and prorated refunds)
-   **Authentication**: Replit OIDC
-   **UI Components**: Shadcn UI
-   **Charting**: Recharts
-   **Animations**: Framer Motion
-   **State Management**: TanStack Query
-   **Form Handling/Validation**: React Hook Form, Zod
-   **Styling Framework**: Tailwind CSS
-   **Frontend Tooling**: Vite
-   **Routing**: Wouter