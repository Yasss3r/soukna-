# Soukna (سوقنا) — Modern E-Commerce Platform

A production-ready e-commerce platform built for stores operating on a **Cash on Delivery (COD) & Phone Confirmation** model in Tunisia:
> **"التوصيل سريع لكامل ولايات تونس و الدفع عند الاستلام"**

### ✨ Highlights
- **Branding**: Official Soukna identity with black and electric lime aesthetic.
- **Multilingual Support**: Arabic (Default, with native RTL layout), French, and English.
- **Tunisian Governorates Support**: Pre-populated delivery selector covering all 24 Tunisian governorates.
- **Fully Responsive**: Seamless fluid experience on mobile phones, tablets, and desktop.

---

## 🎨 Visual Identity & Design System

- **Background Canvas**: Warm Off-White (`#F5F3EE`)
- **Cards & Surfaces**: Light Stone (`#E9E6DF`)
- **Primary Elements & Typography**: Deep Black (`#111111`)
- **High-Impact Accent**: Electric Lime (`#C6F24E`)
- **Architecture**: Oversized bold typography, rounded pill buttons, generous whitespace, subtle soft shadows, and clean product photography.

---

## 🏗️ Project Architecture

```text
Ecommerce/
├── backend/                       # PHP REST API
│   ├── config/
│   │   ├── database.php           # PDO connection (MySQL / MariaDB with SQLite fallback)
│   │   └── cors.php               # CORS headers & preflight handler
│   ├── controllers/
│   │   ├── ProductController.php  # Products & stock management
│   │   ├── CategoryController.php # Category taxonomy
│   │   ├── OrderController.php    # Customer checkout & admin order processing
│   │   ├── AdminController.php    # Auth, session validation & dashboard metrics
│   │   ├── SettingsController.php # Store profile & hero banner content
│   │   └── UploadController.php   # Secure image upload handler
│   ├── helpers/
│   │   ├── Response.php           # Standardized JSON response helper
│   │   ├── Validator.php          # Request validation & XSS sanitization
│   │   └── JWT.php                # Zero-dependency HMAC-SHA256 JWT handler
│   ├── middleware/
│   │   └── auth.php               # Bearer token verification middleware
│   ├── uploads/                   # Public upload directory (PHP execution blocked)
│   │   └── .htaccess
│   ├── .env.example               # Backend environment template
│   ├── .htaccess                  # Apache mod_rewrite router
│   ├── index.php                  # Central request router & dispatcher
│   └── migrate.php                # CLI migration & seeding script
│
├── frontend/                      # Next.js (App Router) + TypeScript + Tailwind CSS
│   ├── src/
│   │   ├── app/
│   │   │   ├── (storefront)/      # Customer storefront layout & pages
│   │   │   │   ├── page.tsx       # Homepage (Hero, categories, featured, how it works)
│   │   │   │   ├── products/
│   │   │   │   │   ├── page.tsx   # Catalog with search, category filter, sorting
│   │   │   │   │   └── [slug]/
│   │   │   │   │       └── page.tsx # Product details with gallery & related items
│   │   │   │   ├── cart/page.tsx  # Dedicated cart page
│   │   │   │   ├── checkout/page.tsx # Order form (no customer account required)
│   │   │   │   └── order-success/page.tsx # Reference number confirmation
│   │   │   ├── admin/             # Secure store management portal
│   │   │   │   ├── login/page.tsx # Admin authentication
│   │   │   │   ├── page.tsx       # Analytics & low-stock dashboard
│   │   │   │   ├── products/page.tsx # Products inventory & CRUD modal
│   │   │   │   ├── categories/page.tsx # Categories management
│   │   │   │   ├── orders/page.tsx # Orders datatable & status updater
│   │   │   │   └── settings/page.tsx # Store settings & password manager
│   │   │   ├── layout.tsx         # Root layout
│   │   │   └── globals.css        # Tailwind directives & design tokens
│   │   ├── components/
│   │   │   ├── ui/                # Button, Input, Select, Badge, Modal
│   │   │   ├── storefront/        # Navbar, Footer, ProductCard, CartDrawer, FilterBar
│   │   │   └── admin/             # Sidebar, ImageUploader, OrderDetailModal
│   │   ├── context/
│   │   │   ├── CartContext.tsx    # Persistent localStorage cart state & totals
│   │   │   └── AdminAuthContext.tsx # JWT session management
│   │   ├── services/
│   │   │   └── api.ts             # Typed REST API client
│   │   └── types/
│   │       └── index.ts           # TypeScript interfaces
│   ├── .env.local.example
│   ├── package.json
│   ├── tailwind.config.ts
│   └── tsconfig.json
│
├── database/
│   ├── schema.sql                 # MySQL schema with foreign keys and indexes
│   └── seed.sql                   # Initial admin, categories, products, orders
├── setup-database.bat             # 1-Click database setup script (Windows)
├── start-backend.bat              # 1-Click PHP API server runner
├── start-frontend.bat             # 1-Click Next.js runner
└── README.md
```

---

## ⚡ Quick Start

### 1. Prerequisites
- **PHP**: 8.0 or newer (with `pdo_mysql` or `pdo_sqlite` extension enabled)
- **MySQL / MariaDB**: 5.7+ or 8.0+ (or XAMPP / Laragon / WAMP)
- **Node.js**: 18.0 or newer with npm

---

### 2. Database Setup

#### Option A: 1-Click Setup Script (Recommended on Windows)
Simply double click or run:
```bash
.\setup-database.bat
```
or run directly via PHP:
```bash
php backend/migrate.php
```

#### Option B: Manual MySQL Import
1. Create a MySQL database named `ecommerce_db`:
   ```sql
   CREATE DATABASE ecommerce_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
2. Import the schema:
   ```bash
   mysql -u root -p ecommerce_db < database/schema.sql
   ```
3. Import the initial seed data:
   ```bash
   mysql -u root -p ecommerce_db < database/seed.sql
   ```

---

### 3. Backend Configuration & Startup

1. Copy the backend `.env.example`:
   ```bash
   cp backend/.env.example backend/.env
   ```
2. Adjust database credentials in `backend/.env` if your MySQL user/password differs from the default `root` with no password:
   ```ini
   DB_DRIVER=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_NAME=ecommerce_db
   DB_USER=root
   DB_PASS=

   JWT_SECRET=your-random-production-secret-key-32-chars
   BASE_URL=http://localhost:8000
   ```
3. Start the PHP API server:
   ```bash
   # Option 1: 1-click batch script
   .\start-backend.bat

   # Option 2: Native PHP built-in server
   php -S localhost:8000 -t backend
   ```
   *The API will be live at `http://localhost:8000/api`.*

---

### 4. Frontend Configuration & Startup

1. Install frontend dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Ensure `frontend/.env.local` contains the backend API URL:
   ```ini
   NEXT_PUBLIC_API_URL=http://localhost:8000/api
   NEXT_PUBLIC_STORE_NAME=ATELIER STUDIOS
   ```
3. Start the Next.js development server:
   ```bash
   # Option 1: 1-click batch script from root
   .\start-frontend.bat

   # Option 2: via npm
   npm run dev
   ```
   *The storefront is available at `http://localhost:3000`.*

---

## 🔐 Default Admin Credentials

Access the admin dashboard at: **`http://localhost:3000/admin`**

- **Email**: `admin@store.local`
- **Password**: `admin123`

*(You can update this password at any time inside **Admin Dashboard > Settings & Home > Admin Security**).*

---

## 📡 REST API Documentation

### Public Storefront Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/products` | Filterable catalog. Params: `category`, `q`, `sort`, `featured`, `page`, `limit` |
| `GET` | `/api/products/{id_or_slug}` | Single product details with gallery image list |
| `GET` | `/api/products/{id}/related` | Up to 4 related products from the same category |
| `GET` | `/api/categories` | Active categories list with product counts |
| `POST` | `/api/orders` | Place cash-on-delivery order. Validates stock, calculates delivery fee, saves snapshot |
| `GET` | `/api/orders/{ref}` | Get order confirmation by reference code (`ORD-YYYY-XXXX`) |
| `GET` | `/api/settings` | Public store profile, currency, delivery fee & hero banner text |

#### Order Placement Payload (`POST /api/orders`)
```json
{
  "customer_name": "Jane Doe",
  "customer_phone": "+1 (555) 349-8120",
  "customer_email": "jane@example.com",
  "delivery_address": "742 Evergreen Terrace, Apt 4B",
  "city": "Brooklyn",
  "delivery_method": "home_delivery",
  "notes": "Please buzz apartment 4B upon arrival",
  "items": [
    { "product_id": 1, "quantity": 1 },
    { "product_id": 4, "quantity": 2 }
  ]
}
```

---

### Admin Endpoints (Require Bearer Token)

Pass the header `Authorization: Bearer <token>` returned by `/api/admin/login`.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/admin/login` | Login with email & password, returns JWT session token |
| `GET` | `/api/admin/me` | Verify current session and retrieve admin profile |
| `POST` | `/api/admin/change-password` | Update admin password |
| `GET` | `/api/admin/dashboard` | Analytics: total products, orders by status, delivered revenue, low-stock alerts |
| `GET` | `/api/admin/products` | List all products (including inactive & stock info) |
| `POST` | `/api/admin/products` | Create product with description, price, stock, category & image |
| `GET` | `/api/admin/products/{id}` | Single product with gallery images |
| `PUT` | `/api/admin/products/{id}` | Update product information |
| `POST` | `/api/admin/products/{id}/toggle/{field}` | Fast toggle for `is_active` or `is_featured` |
| `DELETE` | `/api/admin/products/{id}` | Delete product |
| `GET` | `/api/admin/categories` | List all categories with product counts |
| `POST` | `/api/admin/categories` | Create category |
| `PUT` | `/api/admin/categories/{id}` | Update category |
| `DELETE` | `/api/admin/categories/{id}` | Delete category |
| `GET` | `/api/admin/orders` | Paginated orders with search (`q`) and status filter (`status`) |
| `GET` | `/api/admin/orders/{id}` | Order details with item snapshot, customer info, delivery method |
| `PATCH` | `/api/admin/orders/{id}/status` | Update order status (`pending`, `confirmed`, `shipped`, `delivered`, `cancelled`) & admin notes |
| `DELETE` | `/api/admin/orders/{id}` | Delete order |
| `POST` | `/api/admin/upload` | Multipart image upload (`image/jpeg`, `image/png`, `image/webp` < 5MB) |
| `GET` | `/api/admin/settings` | Store configuration and homepage editor data |
| `POST` | `/api/admin/settings` | Update store configuration in batch |

---

## 🛡️ Security & Quality Standards

1. **Prepared Statements & PDO**: All database interactions use prepared statements with parameter binding to prevent SQL injection.
2. **Cross-Site Scripting (XSS)**: Inputs are sanitized, and JSON responses enforce proper content types.
3. **Protected Uploads**: Uploaded files are strictly validated by MIME type inspection using PHP `finfo` (not file extension alone). The `/uploads/` folder contains an `.htaccess` rule prohibiting execution of any script files.
4. **JWT Admin Authentication**: Admin routes are secured by HMAC-SHA256 tokens with configurable expiration and secret keys.
5. **Stock Decrement & Integrity**: Orders use database transactions (`BEGIN ... COMMIT`) with row locking (`FOR UPDATE`) to ensure stock quantity integrity during simultaneous checkouts.
6. **Price Snapshot**: When an order is placed, product prices and names are snapshotted in `order_items` so that future product price modifications never alter historical order amounts.
