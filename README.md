<div align="center">

# 🛒 NTI Shop — Full-Stack MEAN E-Commerce Platform

**A modern, production-ready E-Commerce web application built with MongoDB Atlas, Express 5, Angular 22 (Standalone + Signals), and Node.js.**

[![Live Frontend](https://img.shields.io/badge/🌐_Live_Storefront-Cloudflare_Pages-F97316?style=for-the-badge)](https://nti-ecommerce-mean.pages.dev/)
[![Live Backend API](https://img.shields.io/badge/⚡_Live_REST_API-Vercel-0F172A?style=for-the-badge)](https://nti-ecommerce-mean.vercel.app/)
[![Angular 22](https://img.shields.io/badge/Angular-22-DD0031?style=for-the-badge&logo=angular&logoColor=white)](https://angular.dev/)
[![Express 5](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB Atlas](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)

---

### 🔗 Quick Live Links

| Service | Live URL | Hosting |
| :--- | :--- | :--- |
| **Storefront & Admin UI** | **https://nti-ecommerce-mean.pages.dev/** | Cloudflare Pages |
| **REST API Server** | **https://nti-ecommerce-mean.vercel.app/** | Vercel Serverless |

</div>

---

## 📌 Project Overview

**NTI Shop** is a complete full-stack e-commerce platform developed as part of the **NTI MEAN Stack** curriculum. It pairs a **Feature-Based Express 5 REST API** (with MongoDB Atlas, Cloudinary image uploads, Yup validation, and JWT + OTP authentication) with a **Signals-first Angular 22** storefront and admin dashboard.

---

## 🏗️ System Architecture & Data Flow

```mermaid
flowchart LR
    User["👤 Customer / Admin Browser"] -->|"HTTPS (SPA)"| CF["☁️ Cloudflare Pages\nAngular 22 Client"]
    CF -->|"REST API + Bearer JWT\n(authInterceptor)"| Vercel["⚡ Vercel Serverless\nExpress 5 API"]
    Vercel -->|"Mongoose ODM"| Atlas[("🍃 MongoDB Atlas\nProducts & Users")]
    Vercel -->|"Image Upload / Cleanup"| Cloud["🖼️ Cloudinary\nProduct Media"]
    Vercel -->|"Nodemailer SMTP"| Gmail["📧 Gmail\nOTP & Reset Links"]
```

---

## 🔐 Authentication & Security Flow

```mermaid
sequenceDiagram
    actor U as User
    participant FE as Angular 22 (Client)
    participant API as Express 5 (Server)
    participant DB as MongoDB Atlas
    participant Mail as Gmail SMTP

    U->>FE: Submit Signup Form
    FE->>API: POST /auth/signup
    API->>DB: Save User (bcrypt password + hashed 6-digit OTP)
    API->>Mail: Send OTP Verification Email
    API-->>FE: 201 Created

    U->>FE: Enter 6-Digit OTP
    FE->>API: POST /auth/confirm-email
    API->>DB: Verify OTP & Expiry -> isConfirmed = true
    API-->>FE: 200 Confirmed

    U->>FE: Login
    FE->>API: POST /auth/login
    API->>DB: Verify Password & isConfirmed
    API-->>FE: 200 OK + JWT (role, tokenVersion)
    FE->>FE: Store JWT -> Redirect (/home or /admin)
```

---

## ✨ Key Features

### 🛍️ Customer Storefront (`client/`)
- **60-30-10 Visual Design System:** Clean `#FFFFFF` / `#F8FAFC` surfaces, `#0F172A` navy brand typography, `#F97316` conversion CTAs, and semantic status badges (`In Stock`, `Out of Stock`, `Sale`, Star Ratings).
- **Reactive Catalog (`httpResource`):** Live debounced search, category filtering (`electronics`, `clothes`, `sports`), multi-field sorting, and Bootstrap pagination (`NgbPagination`).
- **Shopping Cart & Checkout:** Signal-powered `CartService` persisted in `localStorage` with quantity controls, shipping calculation, and instant order confirmation.
- **Account & Auth Flows:** Built with **Angular 22 Signal Forms** (`@angular/forms/signals`) — Signup, 6-digit OTP Email Confirmation, Resend OTP, Login, Forgot Password, Reset Password, and User Profile (`/me`).

### 🛡️ Admin Dashboard (`/admin` — Role-Protected)
- **Live Analytics (`/admin/dashboard`):** Real-time category breakdown (`count`, `minPrice`, `avgPrice`, `maxPrice`, `mostExpensiveProduct`) powered by MongoDB Aggregation.
- **Product Management (`/admin/products`):** Create, Edit, Soft Delete, **Restore** (`isDeleted: false`), and Hard Delete (automatically removes orphaned images from Cloudinary) via `NgbModal` + `FormData`.
- **User Management (`/admin/users`):** View active & soft-deleted users, restore accounts, with built-in protection preventing deletion of `admin` accounts.

### ⚙️ Backend API (`server/`)
- **Feature-Based Architecture:** Clean separation into `model`, `service`, `controller`, `route`, and `validation` per feature (`auth`, `products`, `users`).
- **API Features (`ApiFeatures`):** Chainable `.filter()`, `.search()`, `.sort()`, `.fields()`, and `.pagination()`.
- **Media & Error Handling:** `multer` memory storage + `cloudinary` streaming upload, automatic orphaned-image cleanup in `globalError`, and `AppError` operational error handling.
- **Security Hardening:** `helmet`, `cors`, `express-rate-limit`, `express.json({ limit: '10kb' })`, `bcryptjs`, `jsonwebtoken` with `tokenVersion` invalidation on password reset, and `auth` / `restrictTo` middlewares.

---

## 📁 Project Structure

```text
E-commerce product/
├── .github/workflows/          # CI/CD Pipelines (ci.yml, deploy-cloudflare.yml, deploy-vercel.yml)
├── server/                     # Node.js + Express 5 + Mongoose Backend
│   ├── api/index.js            # Vercel Serverless Entry Point
│   ├── config/                 # MongoDB Atlas & Cloudinary Configuration
│   ├── features/               # auth/, products/, users/ (model, service, controller, route)
│   ├── middlewares/            # authMiddleware, restrictTo, upload, validate, globalError
│   ├── scripts/                # seedProducts.js & deleteSeedProducts.js
│   ├── utils/                  # ApiFeature, AppError, cleanupImage, sendEmail, filterFields
│   ├── validations/            # Yup validation schemas
│   ├── app.js                  # Express app setup
│   ├── server.js               # Local development server entry
│   └── vercel.json             # Vercel routing config
└── client/                     # Angular 22 Standalone + Signals Frontend
    ├── public/_redirects       # Cloudflare Pages SPA fallback routing
    └── src/app/
        ├── guard/              # authGuard, homeGuard, roleGuard
        ├── interceptor/        # authInterceptor (attaches Bearer JWT)
        ├── layouts/            # main-layout, admin-layout, auth-layout
        ├── models/             # TypeScript interfaces & API response contracts
        ├── components/         # navbar, footer, sidebar, card, modals, filters, search, pagination
        ├── pages/              # user/ (home, products, details, cart, profile), admin/, auth/
        └── services/           # ProductService, AuthService, UserService, CartService
```

---

## 🔌 Core REST API Endpoints

| Resource | Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/auth/signup` | Public | Register user & send 6-digit OTP email |
| | `POST` | `/auth/confirm-email` | Public | Verify OTP & activate account |
| | `POST` | `/auth/resend-otp` | Public | Resend 6-digit OTP (60s cooldown) |
| | `POST` | `/auth/login` | Public | Authenticate & return JWT |
| | `POST` | `/auth/forget-password` | Public | Send SHA-256 reset link via email |
| | `POST` | `/auth/reset-password/:token` | Public | Reset password & increment `tokenVersion` |
| | `GET` | `/auth/me` | Authenticated | Get logged-in user profile |
| **Products** | `GET` | `/products` | Public | List products (filter, search, sort, fields, paginate) |
| | `GET` | `/products/get-stats` | Public | Category aggregation statistics |
| | `GET` | `/products/:id` | Authenticated | Get single product details |
| | `GET` | `/products/deleted-products` | Admin | List soft-deleted products |
| | `POST` | `/products` | Admin | Create product with Cloudinary image upload |
| | `PATCH` | `/products/:id` | Admin | Update product & replace image |
| | `PATCH` | `/products/:id/restore` | Admin | Restore soft-deleted product |
| | `DELETE` | `/products/:id` | Admin | Soft delete product |
| | `DELETE` | `/products/:id/hard` | Admin | Permanently delete product & Cloudinary image |
| **Users** | `GET` | `/users` | Admin | List active users |
| | `GET` | `/users/deleted-users` | Admin | List soft-deleted users |
| | `PATCH` | `/users/:id/restore` | Admin | Restore soft-deleted user |
| | `DELETE` | `/users/:id` | Admin | Soft delete non-admin user |
| | `DELETE` | `/users/:id/hard` | Admin | Permanently delete non-admin user |

---

## 🔄 CI/CD Pipeline (GitHub Actions)

```mermaid
flowchart LR
    Push["git push -> main"] --> CI["✅ ci.yml\nServer JS Check + Angular Build"]
    CI -->|"client/** changed"| CF["☁️ deploy-cloudflare.yml\nWrangler -> Cloudflare Pages"]
    CI -->|"server/** changed"| VC["⚡ deploy-vercel.yml\nVercel CLI -> Serverless API"]
```

---

## 💻 Running Locally

### 1. Backend (`server/`)
```bash
cd server
npm install
# Create .env from .env.example and add MONGO_URI, CLOUDINARY, EMAIL & SECRET_KEY
npm run dev
```
*(Optional: populate 100 real-image products with `npm run seed`, or remove them with `npm run seed:delete`)*

### 2. Frontend (`client/`)
```bash
cd client
npm install
ng serve -o
```
Open **`http://localhost:4200`** in your browser.
