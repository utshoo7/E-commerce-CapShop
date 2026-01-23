# E-Commerce Platform - Full Project Overview

## 1. PROJECT SUMMARY

**Project Name:** Softzino E-Commerce Platform  
**Tech Stack:** Next.js 16, React 19, TypeScript, PostgreSQL, Prisma ORM, Stripe, Redux  
**Architecture:** Full-stack web application with role-based access control

---

## 2. SYSTEM ENTITIES & DATA MODEL

### Core Entities:

#### **User Management**
- **Customer**
  - id, name, email, phone, password, image
  - emailVerified, isActive, isBlocked
  - Relations: One-to-Many with Orders

- **Admin**
  - id, name, email, phone, password, image
  - emailVerified, isActive, isBlocked
  - Relations: Role-based permissions

- **Verification**
  - id, identifier, value, expiresAt
  - Used for email verification tokens

#### **Product Management**
- **Category**
  - id, name, image
  - Relations: One-to-Many with Products

- **Product**
  - id, name, price, description, categoryId, image, stock
  - Relations: One-to-Many with ProductImages, One-to-Many with OrderItems

- **ProductImage**
  - id, productId, imageUrl, order, createdAt
  - Relations: Many-to-One with Product

#### **Order Management**
- **Order**
  - id, customerId, fullName, email, phone
  - addressLine1, addressLine2, city, postalCode, note
  - paymentMethod, shippingMethod, shippingCost
  - subtotal, total, status, paymentStatus
  - stripeSessionId, stripePaidAt, createdAt, updatedAt
  - Relations: Many-to-One with Customer, One-to-Many with OrderItems

- **OrderItem**
  - id, orderId, productId, name, image, price, quantity, total
  - Relations: Many-to-One with Order

#### **Permission System**
- **Permission**
  - id, name (CREATE, READ, UPDATE, DELETE, MANAGE_USERS, MANAGE_PRODUCTS, MANAGE_ORDERS, MANAGE_CATEGORIES, VIEW_ANALYTICS, MANAGE_PERMISSIONS)
  - Relations: One-to-Many with RolePermission

- **RolePermission**
  - id, role, permissionId
  - Relations: Many-to-One with Permission

#### **User Roles**
- CUSTOMER
- ADMIN

---

## 3. ER DIAGRAM COMPONENTS

```
┌─────────────────────┐         ┌──────────────────┐
│   CUSTOMER          │────────▶│    ORDER         │
├─────────────────────┤         ├──────────────────┤
│ id (PK)             │ 1    *  │ id (PK)          │
│ name                │         │ customerId (FK)  │
│ email               │         │ fullName         │
│ phone               │         │ email            │
│ password            │         │ phone            │
│ emailVerified       │         │ address details  │
│ isActive            │         │ paymentMethod    │
│ isBlocked           │         │ paymentStatus    │
│ createdAt           │         │ status           │
└─────────────────────┘         └──────────────────┘
                                         │
                                         │ 1  *
                                         ▼
                                ┌──────────────────┐
                                │   ORDER_ITEM     │
                                ├──────────────────┤
                                │ id (PK)          │
                                │ orderId (FK)     │
                                │ productId (FK)   │
                                │ name             │
                                │ price            │
                                │ quantity         │
                                │ total            │
                                └──────────────────┘
                                         │
                                         │
                                         ▼
                        ┌────────────────────────────┐
                        │      PRODUCT               │
                        ├────────────────────────────┤
                        │ id (PK)                    │
                        │ name                       │
                        │ price                      │
                        │ description                │
                        │ categoryId (FK)            │
                        │ image                      │
                        │ stock                      │
                        │ createdAt                  │
                        └────────────────────────────┘
                                  │
                      ┌───────────┴──────────────┐
                      │ 1                   1   │
                      ▼                         ▼
        ┌──────────────────────┐  ┌──────────────────────┐
        │     CATEGORY         │  │   PRODUCT_IMAGE      │
        ├──────────────────────┤  ├──────────────────────┤
        │ id (PK)              │  │ id (PK)              │
        │ name                 │  │ productId (FK)       │
        │ image                │  │ imageUrl             │
        └──────────────────────┘  │ order                │
                                  │ createdAt            │
                                  └──────────────────────┘

        ┌──────────────────┐      ┌────────────────────┐
        │     ADMIN        │      │    PERMISSION      │
        ├──────────────────┤      ├────────────────────┤
        │ id (PK)          │      │ id (PK)            │
        │ name             │      │ name               │
        │ email            │      │ description        │
        │ emailVerified    │      └────────────────────┘
        │ isActive         │               │
        │ isBlocked        │               │ 1  *
        └──────────────────┘               ▼
                                  ┌────────────────────┐
                                  │  ROLE_PERMISSION   │
                                  ├────────────────────┤
                                  │ id (PK)            │
                                  │ role (Enum)        │
                                  │ permissionId (FK)  │
                                  └────────────────────┘
```

---

## 4. USE CASE DIAGRAM ACTORS & SCENARIOS

### Primary Actors:
1. **Customer/User**
2. **Admin**
3. **System (Payment Gateway)**

### Use Cases by Actor:

#### **Customer Use Cases:**
1. **Authentication**
   - Register Account
   - Login
   - Logout
   - Reset Password
   - Verify Email

2. **Product Browsing**
   - View All Products
   - View Product Details
   - Search Products (by name, category, price)
   - Filter Products (by category)
   - View Product Reviews/Ratings

3. **Shopping**
   - Add to Cart
   - Remove from Cart
   - Update Cart Quantity
   - View Cart
   - Compare Products
   - Add to Wishlist

4. **Checkout & Ordering**
   - Enter Shipping Information
   - Select Shipping Method
   - Select Payment Method (Stripe/COD)
   - Place Order
   - View Order Confirmation

5. **Payment**
   - Pay via Stripe (Card)
   - Pay via COD (Cash on Delivery)
   - Verify Payment Status
   - Cancel Order (if applicable)

6. **Order Management**
   - View Order History
   - Track Order Status
   - View Order Details
   - Cancel Order

7. **Profile Management**
   - View Profile
   - Update Profile Information
   - Change Password
   - Manage Addresses

#### **Admin Use Cases:**
1. **Authentication**
   - Admin Login
   - Admin Logout

2. **Dashboard**
   - View Analytics
   - View Sales Statistics
   - View Order Metrics

3. **Product Management**
   - Create Product
   - Edit Product
   - Delete Product
   - Upload Product Images
   - Manage Stock
   - Bulk Import Products

4. **Category Management**
   - Create Category
   - Edit Category
   - Delete Category
   - Organize Categories

5. **Order Management**
   - View All Orders
   - View Order Details
   - Update Order Status (Pending → Processing → Shipped → Delivered)
   - Cancel Order
   - Generate Order Reports

6. **User Management**
   - View Customers
   - Block/Unblock Customers
   - Delete Users
   - View User Activity

7. **Permission Management**
   - Manage Permissions
   - Assign Roles
   - Grant Permissions

---

## 5. ACTIVITY DIAGRAMS - KEY WORKFLOWS

### **Workflow 1: Product Purchase Flow**
```
START
  ↓
User Browses Products
  ↓
User Selects Product
  ↓
[View Product Details]
  ├─→ Add to Cart → Continue Shopping?
  │    ↓ (Yes)
  │    Return to Browse
  │
  └─→ [No] Go to Cart
       ↓
   View Cart Items
       ↓
   Edit Quantity/Remove Items
       ↓
   Proceed to Checkout
       ↓
   Enter Shipping Details
       ↓
   Select Shipping Method
       ↓
   Select Payment Method
       ├─→ [Stripe]
       │    ↓
       │   Redirect to Stripe
       │    ↓
       │   Process Payment
       │    ↓
       │   [Payment Successful?]
       │    ├─→ [Yes] → Create Order (PAID)
       │    └─→ [No] → Show Error
       │
       └─→ [COD]
            ↓
           Create Order (PENDING PAYMENT)
            ↓
       Order Confirmation Email Sent
            ↓
       Show Order Summary
            ↓
           END
```

### **Workflow 2: Admin Product Management**
```
START (Admin Login)
  ↓
[Product Management Menu]
  ├─→ [Create Product]
  │    ├─ Enter Product Details
  │    ├─ Upload Images
  │    ├─ Set Price & Stock
  │    ├─ Select Category
  │    └─ Save Product → SUCCESS
  │
  ├─→ [Edit Product]
  │    ├─ Search/Select Product
  │    ├─ Modify Details
  │    ├─ Update Images
  │    └─ Save Changes → SUCCESS
  │
  ├─→ [Delete Product]
  │    ├─ Search/Select Product
  │    ├─ Confirm Deletion
  │    └─ Delete → SUCCESS
  │
  └─→ [View Products]
       ├─ Display Product List
       └─ Filter/Search Products
            ↓
           END
```

### **Workflow 3: Order Processing & Payment Verification**
```
START (Order Created)
  ↓
[Payment Method Check]
  ├─→ [Stripe Payment]
  │    ├─ Create Stripe Session
  │    ├─ Redirect to Stripe Checkout
  │    ├─ [Payment Result]
  │    │  ├─→ [Success Webhook] → Update Order Status (COMPLETED)
  │    │  ├─→ [Cancel Webhook] → Update Order Status (CANCELLED)
  │    │  └─→ [Failure] → Update Order Status (FAILED)
  │    │
  │    └─ Send Payment Confirmation Email
  │
  └─→ [COD - Cash on Delivery]
       ├─ Set Payment Status (PENDING)
       ├─ Set Order Status (PENDING)
       └─ Wait for Admin Confirmation
            ↓
           END
```

### **Workflow 4: Customer Authentication**
```
START
  ├─→ [New Customer] → Registration Form
  │    ├─ Enter Email, Password, Name
  │    ├─ Validate Email
  │    ├─ Hash Password
  │    ├─ Create Customer Record
  │    ├─ Send Verification Email
  │    └─ Redirect to Verify Email Page
  │
  └─→ [Existing Customer] → Login Form
       ├─ Enter Email & Password
       ├─ Validate Credentials
       ├─ [Valid?]
       │  ├─→ [Yes] Create Session → Redirect to Home
       │  └─→ [No] Show Error → Return to Login
       │
       └─ Set Session Cookie
            ↓
           END
```

---

## 6. API ENDPOINTS SUMMARY

### **Authentication Endpoints**
- `POST /api/auth/customer/signup` - Customer registration
- `POST /api/auth/customer/login` - Customer login
- `POST /api/auth/customer/logout` - Customer logout
- `GET /api/auth/customer/profile` - Get customer profile
- `POST /api/auth/admin/signup` - Admin registration
- `POST /api/auth/admin/login` - Admin login
- `POST /api/auth/admin/logout` - Admin logout
- `GET /api/auth/admin/profile` - Get admin profile

### **Product Endpoints**
- `GET /api/products` - Get all products (paginated)
- `GET /api/products/[id]` - Get product details
- `POST /api/products` - Create product (Admin)
- `PUT /api/products/[id]` - Update product (Admin)
- `DELETE /api/products/[id]` - Delete product (Admin)
- `GET /api/products-all` - Get all products
- `GET /api/search` - Search products

### **Order Endpoints**
- `POST /api/orders` - Create order
- `GET /api/orders` - Get orders
- `GET /api/orders/[id]` - Get order details
- `PUT /api/orders/[id]` - Update order status (Admin)

### **Payment Endpoints**
- `POST /api/payment/create-session` - Create Stripe session
- `POST /api/payment/verify` - Verify payment
- `POST /api/payment/webhook` - Stripe webhook

### **Category Endpoints**
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create category (Admin)
- `PUT /api/categories/[id]` - Update category (Admin)
- `DELETE /api/categories/[id]` - Delete category (Admin)

### **Admin Endpoints**
- `GET /api/admin/users` - Get all users
- `GET /api/admin/permissions` - Get permissions
- `POST /api/admin/permissions` - Manage permissions

---

## 7. KEY FEATURES

### **Frontend Features**
- Product Catalog with Filtering & Search
- Shopping Cart (Redux state management)
- Product Comparison
- User Authentication
- Order Management
- Responsive Design (Tailwind CSS)
- Image Carousel (Swiper)
- Admin Dashboard
- Charts & Analytics (Recharts)

### **Backend Features**
- Role-Based Access Control (RBAC)
- Email Verification
- Payment Processing (Stripe + COD)
- Order Management
- Stock Management
- Permission System
- Image Upload & Management
- Search Functionality

### **Security Features**
- Password Hashing (bcrypt)
- Session-based Authentication
- Middleware Protection
- Email Verification
- Role-based Authorization

---

## 8. DIRECTORY STRUCTURE

```
/app                    - Next.js app directory
  /(client)            - Customer-facing routes
    /Cart              - Shopping cart
    /products          - Product listing & details
    /Checkout          - Checkout process
    /payment           - Payment pages
    /login             - Customer authentication
    /profile           - User profile
    /orders            - Order history
  /admin               - Admin dashboard
    /dashboard         - Admin analytics
    /products          - Product management
    /categories        - Category management
    /orders            - Order management
  /api                 - API routes
    /auth              - Authentication endpoints
    /products          - Product endpoints
    /orders            - Order endpoints
    /payment           - Payment endpoints
    /admin             - Admin endpoints

/components            - Reusable React components
  /ui                  - UI library components (Radix UI)
  /sections            - Page sections
  /shared              - Shared components

/lib                   - Utility functions & helpers
  /auth.ts             - Authentication configuration
  /prisma.ts           - Prisma client
  /stripe.ts           - Stripe integration
  /roles.ts            - Role management
  /session.ts          - Session management

/prisma               - Database schema & migrations
  /schema.prisma      - Prisma data model

/store                - Redux store configuration
  /cartSlice.ts       - Cart state
  /compareSlice.ts    - Compare feature state
```

---

## 9. AUTHENTICATION & AUTHORIZATION FLOW

### **Customer Session Flow:**
```
Login Form
  ↓
POST /api/auth/customer/login
  ↓
Validate Credentials
  ↓
Generate Session
  ↓
Set Session Cookie (customer-session)
  ↓
Redirect to Dashboard
  ↓
Middleware Checks Cookie for Protected Routes
```

### **Admin Session Flow:**
```
Admin Login Form
  ↓
POST /api/auth/admin/login
  ↓
Validate Admin Credentials
  ↓
Check Admin Role & Permissions
  ↓
Generate Session
  ↓
Set Session Cookie (admin-session)
  ↓
Redirect to Admin Dashboard
  ↓
Middleware Checks Cookie for Admin Routes
```

---

## 10. DATA FLOW EXAMPLES

### **Order Creation Flow:**
```
Customer → Add Products to Cart
   ↓
Cart State (Redux) → Store items locally
   ↓
Checkout → Collect Shipping & Payment Info
   ↓
Create Order API Call
   ↓
Save Order to Database (Prisma)
   ↓
[If Stripe Payment]
   ↓
Redirect to Stripe Checkout
   ↓
[If Payment Successful]
   ↓
Webhook updates Order Status
   ↓
Send Confirmation Email
   ↓
Display Order Confirmation
```

### **Product Search Flow:**
```
User Types Search Query
   ↓
Frontend → Send Query to /api/search
   ↓
Backend Queries Database
   ↓
Filter by Name, Category, Price Range
   ↓
Return Matching Products
   ↓
Display Results on UI
   ↓
User Can Filter Further
```

---

## 11. KEY BUSINESS RULES

1. **Stock Management:** Product stock decreases when order is placed
2. **Payment Methods:** Customers can choose Stripe (online) or COD (Cash on Delivery)
3. **Order Status Progression:** PENDING → PROCESSING → SHIPPED → DELIVERED
4. **Payment Status:** pending, completed, failed, refunded, expired
5. **Email Verification:** Customers must verify email to complete registration
6. **Admin Access:** Only users with ADMIN role can access admin routes
7. **Role-Based Permissions:** Different roles have different capabilities
8. **Order Isolation:** Customers can only view their own orders

---

## 12. DEPLOYMENT COMPONENTS

- **Frontend:** Next.js (React 19)
- **Backend:** Next.js API Routes
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Payment:** Stripe
- **Hosting:** Optimized for Vercel
- **State Management:** Redux Toolkit
- **UI Framework:** Tailwind CSS + Radix UI

---

## 13. SYSTEM CONSTRAINTS & ASSUMPTIONS

- PostgreSQL database required
- Stripe account for online payments (optional, COD available)
- Email service for verification & notifications
- Image hosting/upload capability
- SSL/HTTPS required for production
- Session-based authentication (not JWT)
- Role enum: CUSTOMER, MODERATOR, VENDOR, ADMIN

---

This overview provides all the information needed to create:
- **ER Diagram** (Section 3 - Entity relationships)
- **Use Case Diagram** (Section 4 - Actors and use cases)
- **Activity Diagrams** (Section 5 - Workflow processes)
