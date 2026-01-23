***Update Project on GitHub ***


git add .
git commit -m "Updated Project"
git push



Tech Stack Overview - Softzino E-Commerce Platform

FRONTEND

Framework: Next.js 16 with React 19
Language: TypeScript
Styling: Tailwind CSS 4 with PostCSS
UI Components: Radix UI (dialogs, dropdowns, avatars, checkboxes, tabs, tooltips, etc.)
Icons: Lucide React & React Icons & Tabler Icons
State Management: Redux Toolkit with React-Redux
Data Visualization: Recharts for charts and analytics
Form Handling & Validation: Zod for schema validation
Utilities:
Tailwind Merge for class merging
Class Variance Authority for component variants
CLSX for conditional classnames
Drag & Drop: dnd-kit (core, modifiers, sortable utilities)
Carousel/Sliders: Swiper
Theme Management: next-themes
Notifications/Toast: Sonner
Drawer Component: Vaul




BACKEND

Framework: Next.js 16 (API Routes)
Database: PostgreSQL
ORM: Prisma v7.1.0
Database Driver: @prisma/adapter-pg (PostgreSQL adapter)
PostgreSQL Driver: pg (Node.js PostgreSQL client)
Language: TypeScript




AUTHENTICATION & AUTHORIZATION

Authentication Library: Better Auth v1.4.6
Password Hashing: Bcrypt v6.0.0
Session Management: Cookie-based sessions
Admin sessions: admin-session cookie
Customer sessions: customer-session cookie
Route Protection: Next.js Middleware for protected routes
User Roles: CUSTOMER, MODERATOR, VENDOR, ADMIN
Permission System:
Role-Based Access Control (RBAC)
Permissions: CREATE, READ, UPDATE, DELETE, MANAGE_USERS, MANAGE_PRODUCTS, MANAGE_ORDERS, MANAGE_CATEGORIES, VIEW_ANALYTICS, MANAGE_PERMISSIONS




PAYMENT & PAYMENTS

Payment Gateway: Stripe
Stripe Integration: @stripe/react-stripe-js & stripe (server-side)
Payment Methods: Multiple payment methods supported
Session Tracking: Stripe session IDs for payment verification




DATABASE ENTITIES

Users: Customer, Admin with role-based permissions
Products: Product management with categories, images, and stock tracking
Orders: Order management with items, shipping, and payment details
Permissions: RBAC system with role and permission mappings



ADDITIONAL TOOLS & CONFIGURATION

Linting: ESLint v9
Build Tool: TypeScript compiler (tsx)
Environment Management: Dotenv
Package Manager: pnpm (indicated by pnpm-lock.yaml)
API Routes: Organized by feature (admin, auth, orders, payment, products, search, upload)



# Softzino E-Commerce Platform - Tech Stack Documentation

## Overview
Comprehensive tech stack documentation for the Softzino E-Commerce Platform, detailing all frontend, backend, authentication, and supporting technologies.

---

## FRONTEND TECHNOLOGIES

### Core Framework & Runtime
- **Next.js:** v16.0.7 - React framework for production
- **React:** v19.2.0 - UI library
- **TypeScript:** v5 - Type-safe JavaScript

### Styling & UI
- **Tailwind CSS:** v4 - Utility-first CSS framework
- **PostCSS:** v4 - CSS transformation tool
- **Radix UI Components:**
  - Alert Dialog
  - Avatar
  - Checkbox
  - Dialog
  - Dropdown Menu
  - Label
  - Select
  - Separator
  - Slot
  - Tabs
  - Toggle & Toggle Group
  - Tooltip

### Icons & Visual Assets
- **Lucide React:** v0.344.0 - Beautiful icon library
- **React Icons:** v5.5.0 - Icon collection
- **Tabler Icons:** v3.35.0 - Tabler icon set

### State Management
- **Redux Toolkit:** v2.11.2 - State management library
- **React-Redux:** v9.2.0 - React bindings for Redux

### Data Visualization
- **Recharts:** v2.15.4 - Composable charting library for analytics

### Forms & Validation
- **Zod:** v4.1.13 - TypeScript-first schema validation

### Interactive Components
- **dnd-kit:** v6.3.1+ - Drag and drop toolkit
  - @dnd-kit/core
  - @dnd-kit/modifiers
  - @dnd-kit/sortable
  - @dnd-kit/utilities
- **Swiper:** v12.0.3 - Touch slider component

### Utilities & Helpers
- **Tailwind Merge:** v3.4.0 - Merge Tailwind CSS classes
- **Class Variance Authority:** v0.7.1 - CSS class composition
- **CLSX:** v2.1.1 - Conditional className utility
- **next-themes:** v0.4.6 - Theme management (dark/light mode)

### Notifications
- **Sonner:** v2.0.7 - Toast notification system

### UI Components Library
- **Vaul:** v1.1.2 - Drawer component

---

## BACKEND TECHNOLOGIES

### Framework
- **Next.js:** v16.0.7 - API routes for backend services

### Database & ORM
- **PostgreSQL:** Relational database
- **Prisma:** v7.1.0 - ORM for database management
- **@prisma/adapter-pg:** v7.1.0 - PostgreSQL adapter
- **pg:** v8.16.3 - Node.js PostgreSQL client

### API Endpoints Organization
- `/api/admin/` - Admin-related endpoints
- `/api/auth/` - Authentication endpoints
- `/api/orders/` - Order management endpoints
- `/api/payment/` - Payment processing endpoints
- `/api/products/` - Product management endpoints
- `/api/products-all/` - Product retrieval endpoints
- `/api/search/` - Search functionality
- `/api/upload/` - File upload endpoints

---

## AUTHENTICATION & AUTHORIZATION

### Authentication Framework
- **Better Auth:** v1.4.6 - Complete authentication solution
- **Password Hashing:** Bcrypt v6.0.0 - Secure password hashing

### Session Management
- **Session Type:** Cookie-based sessions
- **Admin Session Cookie:** `admin-session`
- **Customer Session Cookie:** `customer-session`

### Route Protection
- **Middleware:** Next.js Middleware for protected route management
- **Protected Admin Routes:** `/admin/dashboard`, `/admin/categories`, `/admin/products`, `/admin/orders`, `/admin/profile`
- **Protected User Routes:** `/profile`, `/user/`

### User Roles
- **CUSTOMER** - Standard user role
- **MODERATOR** - Moderation role
- **VENDOR** - Vendor/seller role
- **ADMIN** - Administrator role

### Permission System (RBAC)
Role-Based Access Control with granular permissions:
- **CREATE** - Create resources
- **READ** - View resources
- **UPDATE** - Modify resources
- **DELETE** - Remove resources
- **MANAGE_USERS** - User management
- **MANAGE_PRODUCTS** - Product management
- **MANAGE_ORDERS** - Order management
- **MANAGE_CATEGORIES** - Category management
- **VIEW_ANALYTICS** - Analytics dashboard access
- **MANAGE_PERMISSIONS** - Permission management

---

## PAYMENT INTEGRATION

### Payment Gateway
- **Stripe:** v20.2.0 - Payment processing
- **@stripe/react-stripe-js:** v5.4.1 - React Stripe components

### Payment Features
- Multiple payment methods support
- Stripe session ID tracking
- Payment status management
- Payment verification system

---

## DATA MANAGEMENT & DATABASE ENTITIES

### Core Models

#### User Management
- **Customer**
  - ID, name, email, phone, password, image
  - Email verification status
  - Account active/blocked status
  - Timestamps

- **Admin**
  - ID, name, email, phone, password, image
  - Email verification status
  - Account active/blocked status
  - Role-based permissions

- **Verification**
  - ID, identifier, value, expiration
  - Email verification tokens

#### Product Management
- **Category**
  - ID, name, image
  - One-to-Many relationship with Products

- **Product**
  - ID, name, price, description
  - Category reference, image, stock
  - One-to-Many relationship with ProductImages and OrderItems

- **ProductImage**
  - ID, product reference, image URL
  - Order (for carousel ordering)
  - Timestamps

#### Order Management
- **Order**
  - ID, customer reference, customer details
  - Shipping address information
  - Payment method & status
  - Shipping method & cost
  - Order subtotal, total, status
  - Stripe session tracking
  - Timestamps

- **OrderItem**
  - ID, order reference, product reference
  - Product details snapshot (name, image, price)
  - Quantity and calculated total

#### Permission System
- **Permission**
  - ID, permission type (CREATE, READ, UPDATE, DELETE, etc.)
  - Description
  - One-to-Many relationship with RolePermission

- **RolePermission**
  - ID, role reference, permission reference
  - Unique constraint on role + permission combination

---

## ADDITIONAL TOOLS & CONFIGURATION

### Development & Build
- **ESLint:** v9 - Code linting
- **TypeScript Compiler:** tsx v4.21.0 - TypeScript execution

### Environment Management
- **Dotenv:** v17.2.3 - Environment variable management

### Package Management
- **pnpm** - Fast, disk space efficient package manager

### Type Definitions
- **Node Types:** @types/node v20
- **React Types:** @types/react v19, @types/react-dom v19
- **Bcrypt Types:** @types/bcrypt v6.0.0
- **PostgreSQL Types:** @types/pg v8.15.6

### Next.js Configuration
- **next-env.d.ts** - Auto-generated Next.js types
- **next.config.ts** - Next.js configuration
- **middleware.ts** - Request middleware for route protection

### UI Framework Configuration
- **components.json** - Shadcn/ui components configuration
- **tailwind.config.mjs** - Tailwind CSS configuration
- **postcss.config.mjs** - PostCSS configuration

---

## KEY FEATURES ENABLED BY TECH STACK

✅ **Role-Based Access Control (RBAC)** - Multi-level permission system
✅ **Secure Authentication** - Bcrypt + Better Auth
✅ **Email Verification** - Verification system with tokens
✅ **Multi-Image Upload** - Product image management
✅ **Shopping Cart** - Redux-based state management
✅ **Order Management** - Complete order lifecycle
✅ **Payment Processing** - Stripe integration
✅ **Admin Dashboard** - Analytics with Recharts
✅ **Product Comparison** - Redux store
✅ **Search Functionality** - Dedicated search endpoints
✅ **User Profile Management** - Customer profile pages
✅ **Multiple Shop Categories** - ShopOne, ShopTwo support
✅ **Dark Mode Support** - next-themes integration
✅ **Responsive Design** - Tailwind CSS utilities
✅ **Type Safety** - Full TypeScript coverage

---

## Project Scripts

```json
{
  "dev": "next dev",           // Development server
  "build": "next build",       // Production build
  "start": "next start",       // Start production server
  "lint": "eslint"             // Code linting
}
```

---

## Directory Structure

```
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── admin/             # Admin routes
│   ├── (client)/          # Client routes
│   └── generated/         # Generated files (Prisma)
├── components/            # React components
├── lib/                   # Utility functions & helpers
├── hooks/                 # Custom React hooks
├── prisma/               # Prisma schema & migrations
├── public/               # Static assets
├── store/                # Redux store & slices
├── types/                # TypeScript type definitions
└── middleware.ts         # Route protection middleware
```

---

## Dependencies Summary

**Total Dependencies:** 50+
- Production: 43 dependencies
- Development: 8 dependencies

---

**Last Updated:** January 22, 2026
**Platform:** Softzino E-Commerce
**Version:** v0.1.0
