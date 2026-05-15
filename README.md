# 🛒 Maison — E-Commerce Project

A full-stack e-commerce app with a **Spring Boot** backend (Spring JDBC + H2/MySQL) and a modern dark-themed frontend SPA.

---

## 📁 Project Structure

```
ecommerce/
├── backend/               ← Spring Boot project
│   ├── pom.xml            ← Maven build (spring-boot-starter-parent)
│   └── src/main/
│       ├── java/com/ecommerce/
│       │   ├── EcommerceApplication.java   ← @SpringBootApplication entry point
│       │   ├── controller/
│       │   │   ├── ProductController.java  ← GET /api/products, POST /api/products/promo
│       │   │   └── OrderController.java    ← POST /api/orders
│       │   ├── model/
│       │   │   ├── Product.java
│       │   │   └── Order.java
│       │   ├── repository/
│       │   │   ├── ProductRepository.java  ← Spring JDBC queries
│       │   │   └── OrderRepository.java
│       │   └── service/
│       │       ├── ProductService.java
│       │       └── OrderService.java
│       └── resources/
│           ├── application.properties      ← DB config (H2 default, MySQL option)
│           ├── schema.sql                  ← Auto-run: creates tables
│           └── data.sql                    ← Auto-run: seeds 12 products
│
└── frontend/              ← Static HTML/CSS/JS (no framework)
    ├── index.html          ← Single Page App
    ├── css/style.css       ← All styles
    └── js/
        ├── api.js          ← fetch() calls to Spring Boot REST API
        ├── cart.js         ← LocalStorage cart & wishlist
        └── app.js          ← SPA router, rendering, checkout logic
```

---

## 🚀 How to Run

### Step 1 — Start the Backend

```bash
cd backend
mvn spring-boot:run
```

> ✅ This is the correct command. The project uses `spring-boot-starter-parent` so `mvn spring-boot:run` works out of the box.

Spring Boot will:
- Start on **http://localhost:8080**
- Auto-create the H2 in-memory database
- Auto-run `schema.sql` (creates tables)
- Auto-run `data.sql` (seeds 12 products)

You can verify the API is working:
```
http://localhost:8080/api/products
http://localhost:8080/api/products/categories
http://localhost:8080/h2-console   ← H2 browser UI
```

### Step 2 — Open the Frontend

Just open the file in your browser:
```
frontend/index.html
```
Or use VS Code Live Server (right-click → Open with Live Server).

---

## 🗄️ Switch to MySQL (Optional)

1. Create the database:
```sql
CREATE DATABASE ecommerce_db;
```

2. Edit `backend/src/main/resources/application.properties`:
```properties
# Comment out H2 lines, uncomment MySQL lines:
spring.datasource.url=jdbc:mysql://localhost:3306/ecommerce_db?useSSL=false&serverTimezone=UTC
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
spring.datasource.username=root
spring.datasource.password=your_password
spring.sql.init.mode=always
```

---

## 🔌 REST API Reference

| Method | Endpoint                      | Description                            |
|--------|-------------------------------|----------------------------------------|
| GET    | `/api/products`               | All products (supports filter/sort)    |
| GET    | `/api/products?category=Home` | Filter by category                     |
| GET    | `/api/products?search=mug`    | Search products                        |
| GET    | `/api/products?sort=price-asc`| Sort: `price-asc`, `price-desc`, `rating`, `name` |
| GET    | `/api/products/{id}`          | Single product                         |
| GET    | `/api/products/categories`    | All category names                     |
| POST   | `/api/products/promo`         | Validate promo code `{ "code": "..." }`|
| POST   | `/api/orders`                 | Place an order (full order JSON body)  |

---

## ✨ Features

| Feature                          | Status |
|----------------------------------|--------|
| Product listing with grid layout | ✅     |
| Category filter chips            | ✅     |
| Search (debounced, via API)      | ✅     |
| Sort by price / rating / name    | ✅     |
| Product detail modal             | ✅     |
| Add to cart (qty picker)         | ✅     |
| Cart with qty controls           | ✅     |
| Cart persistence (LocalStorage)  | ✅     |
| Promo code system                | ✅     |
| Checkout form with validation    | ✅     |
| Order placed via REST API        | ✅     |
| Saved to H2/MySQL DB             | ✅     |
| Wishlist (LocalStorage)          | ✅     |
| Responsive mobile design         | ✅     |
| Toast notifications              | ✅     |

---

## 🎨 Test Promo Codes

| Code       | Effect            |
|------------|-------------------|
| `MAISON10` | 10% discount      |
| `SAVE20`   | 20% discount      |
| `FREESHIP` | Free shipping     |

---

## ⚙️ Prerequisites

- Java 17+
- Maven 3.8+
- Any modern browser (Chrome, Firefox, Edge)
- MySQL 8.0+ *(only if switching from H2)*

---

## 🔐 Authentication

### How it works
- **Sign Up** — creates account with email + SHA-256 hashed password (stored in `users` table)
- **Sign In** — verifies credentials, saves session to `localStorage`
- **Sign Up with Google / Sign In with Google** — uses Google Identity Services (GSI)
- **Session** — stored in `localStorage` as `maison_session` (stateless JWT-ready)
- **Sign Out** — clears `localStorage` session

### Works without backend (demo mode)
The frontend has a built-in **mock fallback**:
- If the Spring Boot server is NOT running, sign up/sign in still work using `localStorage` as a mock database
- Google sign in shows a mock Google account (for demo only)

### Enable real Google OAuth
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a project → Enable **Google Identity** API
3. Create OAuth 2.0 credentials → Web application
4. Add `http://localhost:8080` and `http://127.0.0.1:5500` to authorized origins
5. Copy the **Client ID**
6. Replace `YOUR_GOOGLE_CLIENT_ID` in `frontend/js/auth.js`:
   ```js
   const GOOGLE_CLIENT_ID = 'YOUR_CLIENT_ID_HERE.apps.googleusercontent.com';
   ```

### Auth API Endpoints

| Method | Endpoint             | Body                                          | Description          |
|--------|----------------------|-----------------------------------------------|----------------------|
| POST   | `/api/auth/signup`   | `{firstName, lastName, email, password}`      | Register new user    |
| POST   | `/api/auth/signin`   | `{email, password}`                           | Sign in              |
| POST   | `/api/auth/google`   | `{idToken}`                                   | Google OAuth         |
| POST   | `/api/auth/signout`  | —                                             | Sign out             |
