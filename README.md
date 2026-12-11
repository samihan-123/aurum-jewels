# 💎 Aurum Jewels – Full-Stack Jewellery Store

A full-stack jewellery e-commerce app built with **React** and **Java Spring Boot**.
Product prices are calculated the way real Indian jewellers do it: **weight × today's metal rate + making charges + 3% GST**. When the shop updates the gold rate, every product price updates automatically.

## 🔗 Live Demo
_Coming soon. Until then, see Run Locally below._

## 📸 Screenshots
_Add screenshots of the home page and the product detail page here_

## ✨ Features
**Done (Milestone 1)**
- REST API for products with filters (category, metal), search and sorting by price
- Dynamic pricing engine with a full price breakdown (metal value, making charges, GST)
- Metal rates API, with today's rates shown in the site header
- Validation and clean JSON error responses
- API documentation with Swagger UI
- Store-style React UI: sticky header with search, category menu, live price calculator in the hero, category tiles, filter sidebar (mobile drawer), product detail page with price breakdown and similar pieces
- Wishlist saved in the browser, with a live count in the header
- Filters kept in the URL, so links and the back button work
- Drawn jewellery illustrations coloured by metal, used until real photos are added
- Animations with Framer Motion: page transitions, cards gliding when filters change, price count-up, sliding category underline
- Responsive from mobile to desktop, keyboard focus styles and reduced-motion support

**Done (Milestone 2)**
- Sign up and sign in with Spring Security and JWT (stateless, no server sessions)
- Passwords stored as BCrypt hashes, never as plain text
- Roles: customers can browse; only admins can add, edit or delete products and change metal rates
- Clear JSON errors: 400 for invalid fields, 401 for wrong login, 403 for non-admins, 409 for a used email
- React login state shared through Context, token attached to every request by an Axios interceptor
- Protected pages (`/account`) that send guests to sign in and bring them back afterwards

**Done (Milestone 3)**
- Bag (cart) saved in the database for each user, with live prices from today's metal rate
- Add to bag with quantity, change quantity, remove, stock checks (e.g. "Only 2 left in stock")
- Users can only see and change their own bag (every query is scoped to the signed-in user)
- Wishlist saved per account; guest hearts are copied into the account on sign-in
- Header bag and wishlist counts update instantly

**Done (Milestone 4)**
- Checkout with an Indian address form (10-digit mobile, 6-digit PIN code, state list)
- Razorpay payments: the server creates the Razorpay order for the exact amount, and verifies the payment signature with HMAC-SHA256 before marking an order paid
- Prices are snapshotted into each order, so later gold-rate changes or product edits never change past orders
- Stock is reduced and the bag emptied only after a verified payment
- Demo payment mode when no Razorpay keys are set, so the full flow can be tried without an account
- Order confirmation page with status steps (Confirmed, Shipped, Delivered) and an order history page

**Done (Milestone 5)**
- Admin-only store dashboard (`/admin`), protected in React and again by Spring Security on every `/api/admin` call
- Overview: revenue, orders waiting to ship, customers, low-stock alerts, latest orders
- Orders: filter by status, see items and address, mark as shipped or delivered, cancel (stock goes back)
- Order status rules enforced on the server (PAID → SHIPPED → DELIVERED, or PAID → CANCELLED)
- Products: add, edit and delete with a live price preview; a product can only use a purity that has a rate
- Metal rates: update the price per gram; every matching product re-prices instantly

**Done (Milestone 6)**
- Deployment-ready: Dockerfile for the backend, Vercel config for the frontend, production settings through environment variables
- All secrets (database password, JWT secret, Razorpay keys, admin password) live in environment variables, never in the code

**Next**
- [ ] Put it online (Vercel + Render + TiDB Cloud) and add the live link

## 🛠️ Tech Stack
| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, React Router, Axios, Framer Motion |
| Backend | Java 17, Spring Boot 3, Spring Security, JWT (jjwt), Spring Data JPA, Bean Validation |
| Database | MySQL 8 |
| Payments | Razorpay (test mode) |
| Docs | Swagger / OpenAPI (springdoc) |
| Hosting (planned) | Vercel (frontend), Render with Docker (backend), TiDB Cloud Starter (MySQL-compatible database) |

## 📁 Project Structure
```
aurum-jewels/
├── backend/                         Spring Boot API (port 8080)
│   └── src/main/java/com/aurum/jewels/
│       ├── controller/              REST endpoints
│       ├── service/                 Business logic (incl. PricingService)
│       ├── repository/              Database access (Spring Data JPA)
│       ├── model/                   JPA entities and enums
│       ├── dto/                     Request / response objects
│       ├── exception/               Global error handling
│       └── config/                  CORS and sample data
└── frontend/                        React app (port 5173)
    └── src/
        ├── api/                     Axios API calls
        ├── components/              Reusable UI pieces
        ├── pages/                   One file per page/route
        └── utils/                   Formatting helpers
```

## 🔌 API Endpoints
| Method | Endpoint | Who | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Anyone | Create an account, returns a token |
| POST | `/api/auth/login` | Anyone | Sign in, returns a token |
| GET | `/api/auth/me` | Signed in | The current user |
| GET | `/api/products` | List products. Optional: `category`, `metal`, `search`, `sort` (`price_asc` / `price_desc`) |
| GET | `/api/products/{id}` | Anyone | One product with price breakdown |
| POST | `/api/products` | Admin | Create a product |
| PUT | `/api/products/{id}` | Admin | Update a product |
| DELETE | `/api/products/{id}` | Admin | Delete a product |
| GET | `/api/cart` | Signed in | My bag with live prices and total |
| POST | `/api/cart/items` | Signed in | Add `{ productId, quantity }` |
| PUT | `/api/cart/items/{itemId}` | Signed in | Change quantity `{ quantity }` |
| DELETE | `/api/cart/items/{itemId}` | Signed in | Remove a line |
| DELETE | `/api/cart` | Signed in | Empty the bag |
| GET | `/api/wishlist` | Signed in | My saved products |
| POST | `/api/wishlist/{productId}` | Signed in | Save a product |
| DELETE | `/api/wishlist/{productId}` | Signed in | Unsave a product |
| GET | `/api/orders/payment-mode` | Signed in | `RAZORPAY` or `DEMO` |
| POST | `/api/orders/checkout` | Signed in | Create an order from the bag (body: address) |
| POST | `/api/orders/{id}/verify` | Signed in | Verify a Razorpay payment signature |
| POST | `/api/orders/{id}/demo-pay` | Signed in | Complete a demo payment (only without Razorpay keys) |
| GET | `/api/orders` | Signed in | My orders |
| GET | `/api/orders/{id}` | Signed in | One of my orders |
| GET | `/api/admin/stats` | Admin | Overview numbers |
| GET | `/api/admin/orders?status=PAID` | Admin | All orders, optional status filter |
| PUT | `/api/admin/orders/{id}/status` | Admin | Change status `{ status }` |
| GET | `/api/rates` | Anyone | Today's metal rates |
| PUT | `/api/rates/{id}` | Admin | Update a metal rate |

Full interactive docs: http://localhost:8080/swagger-ui.html (use **Authorize** and paste a token to try admin endpoints)

A demo admin account is created on first start: `admin@aurum.com` / `Admin@12345`. Change it with the `ADMIN_EMAIL` and `ADMIN_PASSWORD` environment variables, and set your own `JWT_SECRET`, before deploying.

## 🚀 Run Locally

### Requirements
- Java 17 or newer (JDK)
- MySQL 8 (running on port 3306)
- Node.js 18 or newer
- IntelliJ IDEA Community (recommended for the backend; it includes Maven)

### 1. Backend
1. Open the `backend` folder in IntelliJ IDEA and wait for Maven to download the dependencies.
2. Set your MySQL username and password. Either edit the defaults in `src/main/resources/application.properties`, or set the environment variables `DB_USERNAME` and `DB_PASSWORD`.
3. Run `AurumJewelsApplication.java`.

The database `aurum_jewels` and its tables are created automatically, and sample products are added on the first run.

**Payments:** without keys the shop uses demo payments. To use Razorpay test mode, set the environment variables `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` (from Razorpay Dashboard > Account & Settings > API Keys, in Test Mode) before starting the backend. Never commit the secret.
Check it works: http://localhost:8080/api/products

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## 📚 What I learned
- Layered backend architecture: Controller → Service → Repository
- JPA entities, enums and custom JPQL queries
- Using `BigDecimal` for money instead of `double`
- DTOs to separate API shape from database shape
- Global exception handling with `@RestControllerAdvice`
- CORS between a React app and a Spring API
- Spring Security filter chain, JWT signing and validation, BCrypt password hashing, role-based access
- Role-based admin features and server-side state transitions for orders
- Payment gateway integration and signature verification (HMAC-SHA256)
- Price snapshots for orders, `@Embeddable` address, `@OneToMany` with cascade
- JPA relationships (`@ManyToOne`), unique constraints, ownership checks
- Optimistic UI updates with rollback on error
- React Context for auth state, Axios interceptors, protected routes
- React Router, `useEffect` for API calls, loading/error states, debounced search
- Animations with Framer Motion: page transitions, layout animations, shared layoutId, staggered variants

## ☁️ Deployment (planned)

| Part | Where | Notes |
|---|---|---|
| Database | TiDB Cloud Starter | MySQL-compatible, free tier |
| Backend | Render (Docker, root directory `backend`) | Free plan sleeps after 15 minutes idle; first request takes about a minute |
| Frontend | Vercel (root directory `frontend`) | `vercel.json` sends every route to `index.html` so page refreshes work |

### Backend environment variables (Render)
| Variable | Example | What it's for |
|---|---|---|
| `DB_URL` | `jdbc:mysql://<host>:4000/aurum_jewels?sslMode=VERIFY_IDENTITY&enabledTLSProtocols=TLSv1.2,TLSv1.3&createDatabaseIfNotExist=true` | Database address (TLS required) |
| `DB_USERNAME` | `xxxxxxxx.root` | Database user |
| `DB_PASSWORD` | | Database password |
| `JWT_SECRET` | 48 random bytes, base64 | Signs login tokens |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | | First admin account |
| `CORS_ORIGINS` | `https://your-app.vercel.app` | Which website may call the API |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | `rzp_test_...` | Test-mode payments (leave unset for demo payments) |
| `SHOW_SQL` | `false` | Turn off SQL logging |

### Frontend environment variable (Vercel)
| Variable | Example |
|---|---|
| `VITE_API_URL` | `https://your-api.onrender.com` (no slash at the end) |