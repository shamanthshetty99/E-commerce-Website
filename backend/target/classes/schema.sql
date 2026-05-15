-- Auto-run by Spring Boot on startup
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    first_name    VARCHAR(100)  NOT NULL,
    last_name     VARCHAR(100),
    email         VARCHAR(200)  NOT NULL UNIQUE,
    password_hash VARCHAR(500)  NULL,
    provider      VARCHAR(20)   NOT NULL DEFAULT 'email',
    google_id     VARCHAR(200)  NULL,
    avatar        VARCHAR(500)  NULL,
    created_at    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE products (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(200)   NOT NULL,
    category    VARCHAR(100)   NOT NULL,
    price       DECIMAL(10,2)  NOT NULL,
    old_price   DECIMAL(10,2)  NULL,
    rating      DECIMAL(3,1)   DEFAULT 0.0,
    reviews     INT            DEFAULT 0,
    description TEXT,
    image       VARCHAR(500),
    badge       VARCHAR(50)    NULL,
    in_stock    BOOLEAN        DEFAULT TRUE
);

CREATE TABLE orders (
    id             INT AUTO_INCREMENT PRIMARY KEY,
    order_id       VARCHAR(20)   NOT NULL,
    user_id        BIGINT        NULL,
    first_name     VARCHAR(100)  NOT NULL,
    last_name      VARCHAR(100)  NOT NULL,
    email          VARCHAR(200)  NOT NULL,
    phone          VARCHAR(20)   NOT NULL,
    address        TEXT          NOT NULL,
    city           VARCHAR(100)  NOT NULL,
    state          VARCHAR(100)  NOT NULL,
    pincode        VARCHAR(10)   NOT NULL,
    payment_method VARCHAR(50)   NOT NULL,
    subtotal       DECIMAL(10,2) NOT NULL,
    shipping       DECIMAL(10,2) NOT NULL,
    tax            DECIMAL(10,2) NOT NULL,
    total          DECIMAL(10,2) NOT NULL,
    status         VARCHAR(50)   DEFAULT 'CONFIRMED',
    created_at     TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE order_items (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    order_id    VARCHAR(20)   NOT NULL,
    product_id  INT           NOT NULL,
    name        VARCHAR(200)  NOT NULL,
    price       DECIMAL(10,2) NOT NULL,
    qty         INT           NOT NULL,
    image       VARCHAR(500)
);
