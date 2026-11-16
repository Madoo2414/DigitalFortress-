# 🏰 Fortress - Authentication & Authorization System

[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg?style=for-the-badge&logo=node.js)](https://nodejs.org)
[![Express Version](https://img.shields.io/badge/express-5.3.0-blue.svg?style=for-the-badge&logo=express)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-%234ea94b.svg?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Mongoose](https://img.shields.io/badge/Mongoose-9.12.1-red.svg?style=for-the-badge&logo=mongodb)](https://mongoosejs.com/)
[![Swagger / OpenAPI](https://img.shields.io/badge/OpenAPI-3.0.3-85EA2D.svg?style=for-the-badge&logo=swagger&logoColor=black)](http://localhost:3000/api-docs)
[![Postman](https://img.shields.io/badge/Postman-v2.1.0-FF6C37.svg?style=for-the-badge&logo=postman&logoColor=white)](https://www.postman.com/)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg?style=for-the-badge)](https://opensource.org/licenses/ISC)

**Fortress** is an enterprise-grade, production-ready Authentication and Authorization microservice / modular backend built with **Node.js**, **Express 5**, and **MongoDB**. Designed following the **Modular Monolith** pattern, it provides ironclad security with cryptographic SHA-256 token hashing, bcrypt password encryption, JWT access tokens, rotating database-backed refresh tokens, email verification, and password recovery workflows.

---

## 📑 Table of Contents

- [Overview & Architecture](#-overview--architecture)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Project Directory Structure](#-project-directory-structure)
- [Prerequisites](#-prerequisites)
- [Installation & Setup](#-installation--setup)
- [Environment Variables](#-environment-variables)
- [Running the Application](#-running-the-application)
- [Interactive Swagger Documentation](#-interactive-swagger-documentation)
- [Postman Collection & Automated Workflow](#-postman-collection--automated-workflow)
- [Complete API Reference](#-complete-api-reference)
  - [Health Check](#1-health-check)
  - [Register User](#2-register-user)
  - [Verify Email](#3-verify-email)
  - [Login](#4-login)
  - [Get Current Profile](#5-get-current-user-profile)
  - [Refresh Access Token](#6-refresh-access-token)
  - [Forgot Password](#7-forgot-password)
  - [Reset Password](#8-reset-password)
  - [Logout](#9-logout)
- [Security Architecture & Best Practices](#-security-architecture--best-practices)
- [Centralized Error Handling](#-centralized-error-handling)
- [License](#-license)

---

## 🏛 Overview & Architecture

Fortress utilizes a **Modular Monolith** architecture that combines the simplicity of a single deployable unit with the clean boundaries and modularity of microservices.

```
Incoming Request
      │
      ▼
┌────────────────────────────────────────────────────────┐
│ Express Application Pipeline (app.js)                   │
│  ├─ Pino HTTP Structured Request Logger                │
│  ├─ Body Parsers (express.json, express.urlencoded)    │
│  ├─ Interactive Swagger UI (/api-docs)                 │
│  └─ Routing Layer (/api/v1/auth)                       │
└──────────────────────────┬─────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│ Middleware Layer                                       │
│  ├─ Zod Schema Request Validation (validate.middleware)│
│  └─ JWT Bearer Authentication (auth.middleware)        │
└──────────────────────────┬─────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│ Controller Layer (auth.controller.js)                  │
│  └─ Extracts parameters, delegates to service,         │
│     formats response via ApiResponse utility           │
└──────────────────────────┬─────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│ Business Logic / Service Layer (auth.service.js)       │
│  ├─ Password hashing (bcrypt 12 salt rounds)           │
│  ├─ Secure token generation (crypto randomBytes)       │
│  ├─ Refresh token rotation & revocation                │
│  └─ Transactional email dispatch (Nodemailer)          │
└──────────────────────────┬─────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│ Data Access Layer (user.repository.js / RefreshToken)  │
│  └─ Direct Mongoose Model interactions                │
└──────────────────────────┬─────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│ MongoDB Database (Users & RefreshTokens Collections)   │
└────────────────────────────────────────────────────────┘
```

---

## ✨ Key Features

- **🔐 Robust Authentication**:
  - Secure registration with strict password policy (min 8 chars, 1 uppercase, 1 number, 1 special character).
  - Bcrypt password hashing with high-workload factor (12 salt rounds).
  - One-time verification tokens sent via HTML/text transactional email.
  - Email verification enforcement preventing unverified account logins.
- **🔄 Secure Session & Refresh Token Rotation**:
  - Dual-token strategy: Short-lived signed JWT access tokens (`15m`) + persistent refresh tokens (`7 days`).
  - Refresh token rotation (RTR): Each refresh request atomically revokes the old refresh token and issues a new pair.
  - **Zero Plaintext Database Storage**: Refresh tokens, email verification tokens, and password reset tokens are stored as **SHA-256 hashes**.
- **🔑 Complete Password Recovery Lifecycle**:
  - Forgot password endpoint protected against account enumeration (identical generic response regardless of email existence).
  - Time-bounded password reset tokens (15-minute expiration).
  - Complete multi-device session termination: Resetting password invalidates all active refresh tokens for the account.
- **🛡 Schema-Driven Validation**:
  - Declarative request validation powered by **Zod**.
  - Detailed error reporting mapping specific fields to validation errors.
- **⚡ Enterprise Observability & Logging**:
  - Low-overhead structured JSON logging using **Pino** and **pino-http**.
  - Formatted development console output via **pino-pretty**.
- **📚 Interactive Swagger UI & Postman Suite**:
  - Built-in Swagger UI rendered at `/api-docs`.
  - Exportable OpenAPI 3.0 specification (`swagger.json` and `swagger.yaml`).
  - Fully featured Postman collection (`Fortress.postman_collection.json`) with automated token management scripts and environment variables.

---

## 💻 Tech Stack

| Technology | Version | Purpose |
| :--- | :--- | :--- |
| **Node.js** | `>= 18.0.0` (ESM) | JavaScript Runtime |
| **Express** | `^5.3.0` | Core Web Application Framework |
| **MongoDB** | `>= 6.0` | NoSQL Document Database |
| **Mongoose** | `^9.12.1` | MongoDB Object Data Modeling (ODM) |
| **jsonwebtoken** | `^9.0.3` | JWT Access Token generation & verification |
| **bcrypt** | `^6.0.0` | Cryptographic password hashing |
| **zod** | `^4.6.7` | Type-safe schema validation |
| **nodemailer** | `^10.6.0` | Transactional email delivery (SMTP) |
| **pino** | `^10.4.0` | High-performance JSON logger |
| **pino-http** | `^11.0.0` | Express HTTP request logging middleware |
| **swagger-ui-express**| `^5.0.1` | In-app interactive API documentation |
| **nodemon** | `^3.1.14` | Hot-reloading development server |

---

## 📂 Project Directory Structure

```plaintext
Fortress/
├── app.js                                 # Express application setup, routes & middleware
├── server.js                              # Server bootstrap & MongoDB connection
├── package.json                           # Project dependencies and npm scripts
├── .env.example                           # Template for required environment variables
├── .gitignore                             # Git ignore rules
├── swagger.json                           # OpenAPI 3.0.3 API Specification (JSON)
├── swagger.yaml                           # OpenAPI 3.0.3 API Specification (YAML)
├── Fortress.postman_collection.json       # Postman Collection v2.1.0 with test scripts
├── Fortress.postman_environment.json      # Postman Local Environment configuration
└── src/
    ├── config/
    │   ├── database.js                    # Mongoose database connection handler
    │   ├── env.js                         # Strict environment variable validation
    │   └── logger.js                      # Pino logger configuration
    ├── middlewares/
    │   ├── auth.middleware.js             # JWT Bearer token authentication & user lookup
    │   ├── error.middleware.js            # Centralized global error handler
    │   ├── not-found.middleware.js        # 404 Route Not Found middleware
    │   └── validate.middleware.js         # Zod schema validation middleware
    ├── modules/
    │   ├── auth/
    │   │   ├── auth.controller.js         # HTTP handlers for auth routes
    │   │   ├── auth.email.js              # HTML and plaintext email templates
    │   │   ├── auth.routes.js             # Route definitions for /api/v1/auth
    │   │   ├── auth.service.js            # Core business logic (register, login, reset, etc.)
    │   │   ├── auth.validation.js         # Zod schemas (register, login, forgot/reset password)
    │   │   ├── refresh-token.model.js     # Mongoose schema for persistent refresh tokens
    │   │   ├── refresh-token.repository.js# Database queries for refresh tokens
    │   │   └── refresh-token.service.js   # Refresh token rotation & revocation logic
    │   └── users/
    │       ├── user.model.js              # Mongoose schema for User entity
    │       └── user.repository.js         # Database queries for User entity
    └── shared/
        ├── errors/
        │   └── AppError.js                # Custom operational error class
        ├── services/
        │   └── email.service.js           # Nodemailer transport & email sending
        └── utils/
            ├── ApiResponse.js             # Standardized API response formatter
            ├── asyncHandler.js            # Async wrapper for route controllers
            ├── jwt.js                     # Sign and verify JWT access tokens
            └── token.js                   # Cryptographic random token generator & SHA-256 hasher
```

---

## ⚙ Prerequisites

Before running Fortress, ensure you have the following installed:

- **Node.js**: v18.0.0 or higher (`node -v`)
- **npm**: v9.0.0 or higher (`npm -v`)
- **MongoDB**: A running local MongoDB instance (`mongodb://127.0.0.1:27017`) or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster.
- **SMTP Account**: A valid SMTP service (e.g. Gmail App Password, Mailtrap, SendGrid, or AWS SES) for dispatching verification and reset emails.

---

## 🚀 Installation & Setup

### 1. Clone Repository & Install Dependencies

```bash
# Clone the repository
git clone https://github.com/your-username/Fortress.git
cd Fortress

# Install dependencies
npm install
```

### 2. Configure Environment Variables

Create your `.env` file by copying `.env.example`:

```bash
cp .env.example .env
```

Open `.env` and configure your credentials:

```ini
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/fortress
FRONTEND_URL=http://localhost:5173

# SMTP Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-specific-password
EMAIL_FROM=Fortress <your-email@gmail.com>

# JWT Authentication
JWT_SECRET=super-secret-jwt-signing-key-change-in-production
JWT_EXPIRES_IN=15m
```

> [!TIP]
> For Gmail SMTP: Enable **2-Step Verification** on your Google Account and generate an **App Password** (16 characters) to use as `SMTP_PASS`.

---

## 📋 Environment Variables

| Variable | Type | Required | Default / Example | Description |
| :--- | :---: | :---: | :--- | :--- |
| `NODE_ENV` | String | Yes | `development` | Environment mode (`development`, `production`, `test`) |
| `PORT` | Number | Yes | `3000` | Port on which the HTTP server listens |
| `MONGODB_URI` | String | Yes | `mongodb://127.0.0.1:27017/fortress` | MongoDB connection URI string |
| `FRONTEND_URL` | String | No | `http://localhost:5173` | Client frontend base URL (used for password reset links) |
| `SMTP_HOST` | String | Yes | `smtp.gmail.com` | SMTP server hostname |
| `SMTP_PORT` | Number | Yes | `465` (SSL) or `587` (TLS) | SMTP server port |
| `SMTP_USER` | String | Yes | `your-email@gmail.com` | SMTP username / email address |
| `SMTP_PASS` | String | Yes | `your-app-password` | SMTP password or app-specific token |
| `EMAIL_FROM` | String | Yes | `Fortress <noreply@fortress.io>` | Sender display name and address |
| `JWT_SECRET` | String | Yes | *(Random secure string)* | Secret key for signing and verifying JWTs |
| `JWT_EXPIRES_IN` | String | Yes | `15m` | Lifetime duration for access tokens |

---

## 🏃 Running the Application

### Development Mode (with hot-reload)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

Upon startup, you will observe the structured startup logs:
```
{"level":30,"time":1731725000000,"msg":"Connected to MongoDB"}
{"level":30,"time":1731725000050,"msg":"Server running on port 3000"}
{"level":30,"time":1731725000051,"msg":"Environment: development"}
```

---

## 📖 Interactive Swagger Documentation

Fortress ships with interactive **Swagger UI** out-of-the-box.

1. Start the server (`npm run dev`).
2. Open your browser and navigate to:
   👉 **`http://localhost:3000/api-docs`**

You can inspect all schemas, test requests directly in the browser, and authorize requests using the **Authorize** button by supplying your Bearer JWT token.

- **Raw OpenAPI JSON**: [`http://localhost:3000/api-docs.json`](http://localhost:3000/api-docs.json)
- **Standalone Files**: `swagger.json` and `swagger.yaml` are located directly in the project root.

---

## 📬 Postman Collection & Automated Workflow

The repository includes a production-grade Postman collection and environment:

- **Collection**: `Fortress.postman_collection.json` (also mirrored at `postman_collection.json`)
- **Environment**: `Fortress.postman_environment.json`

### Importing into Postman
1. Open Postman.
2. Click **Import** in the top left.
3. Drag and drop both `Fortress.postman_collection.json` and `Fortress.postman_environment.json`.
4. Select the active environment: **"Fortress - Local Environment"**.

### Automated Token Chaining Workflow
The collection includes automated **Post-Response Scripts**:
- When you execute **`POST /login`**: Both `accessToken` and `refreshToken` are automatically parsed and saved to your Postman variables.
- When you execute **`GET /me`**: Postman automatically includes `Bearer {{accessToken}}` in the `Authorization` header.
- When you execute **`POST /refresh`**: Postman automatically rotates and persists the new `accessToken` and `refreshToken`.
- When you execute **`POST /logout`**: Postman revokes the token on the server and unsets the local tokens.

---

## 📡 Complete API Reference

All application endpoints are prefixed with `/api/v1/auth` (except `/health`).

### Summary of Endpoints

| Method | Endpoint | Auth Required | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/health` | No | Server health and uptime diagnostic |
| `POST` | `/api/v1/auth/register` | No | Register new user & send verification email |
| `POST` / `GET` | `/api/v1/auth/verify-email` | No | Verify email address using one-time token |
| `POST` | `/api/v1/auth/login` | No | Authenticate & issue Access + Refresh tokens |
| `GET` | `/api/v1/auth/me` | **Bearer JWT** | Fetch authenticated user account details |
| `POST` | `/api/v1/auth/refresh` | No | Rotate refresh token & issue new access token |
| `POST` | `/api/v1/auth/forgot-password`| No | Request password reset email |
| `POST` | `/api/v1/auth/reset-password` | No | Reset password using reset token |
| `POST` | `/api/v1/auth/logout` | **Bearer JWT** | Revoke refresh token and invalidate session |

---

### 1. Health Check
Checks whether the server is operating and responding to requests.

- **URL**: `/health`
- **Method**: `GET`
- **Auth Required**: No

#### Response (`200 OK`)
```json
{
  "success": true,
  "message": "Server is healthy",
  "timestamp": "2026-11-16T02:30:00.000Z"
}
```

---

### 2. Register User
Registers a new user, hashes the password with 12 bcrypt salt rounds, generates an email verification token, and emails the user.

- **URL**: `/api/v1/auth/register`
- **Method**: `POST`
- **Headers**: `Content-Type: application/json`
- **Auth Required**: No

#### Request Body
```json
{
  "fullName": "Jane Doe",
  "email": "jane.doe@example.com",
  "password": "Password123!",
  "confirmPassword": "Password123!"
}
```

#### Response (`201 Created`)
```json
{
  "success": true,
  "message": "Registration successful. Please check your email to verify your account.",
  "data": {
    "id": "6737f26be803bb4c5222aa10",
    "fullName": "Jane Doe",
    "email": "jane.doe@example.com",
    "isEmailVerified": false
  }
}
```

#### Error Responses
- **`400 Bad Request`**: Validation failed (passwords don't match or do not meet complexity requirements).
- **`409 Conflict`**: Email is already registered.

---

### 3. Verify Email
Verifies user account email using the 64-character token sent in the email. Supported via both JSON POST and browser link GET.

- **URL**: `/api/v1/auth/verify-email`
- **Method**: `POST` (or `GET ?token=<token>`)
- **Headers**: `Content-Type: application/json`
- **Auth Required**: No

#### Request Body
```json
{
  "token": "4f9b871c890a2cfeb5c94d01bfa546872cd9e81b67f1396a9d18e2bf34260a12"
}
```

#### Response (`200 OK`)
```json
{
  "success": true,
  "message": "Email verified successfully.",
  "data": {
    "id": "6737f26be803bb4c5222aa10",
    "fullName": "Jane Doe",
    "email": "jane.doe@example.com",
    "isEmailVerified": true
  }
}
```

#### Error Response (`400 Bad Request`)
```json
{
  "success": false,
  "status": "fail",
  "message": "Invalid or expired verification token"
}
```

---

### 4. Login
Authenticates user credentials. Rejects unverified accounts. Issues a short-lived access JWT and a 7-day refresh token.

- **URL**: `/api/v1/auth/login`
- **Method**: `POST`
- **Headers**: `Content-Type: application/json`
- **Auth Required**: No

#### Request Body
```json
{
  "email": "jane.doe@example.com",
  "password": "Password123!"
}
```

#### Response (`200 OK`)
```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "user": {
      "id": "6737f26be803bb4c5222aa10",
      "fullName": "Jane Doe",
      "email": "jane.doe@example.com",
      "isEmailVerified": true
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2NzM3ZjI2YmU4MDNiYjRjNTIyMmFhMTAiLCJpYXQiOjE3MzE3MjQ0MDAsImV4cCI6MTczMTcyNTMwMH0.xxxx",
    "refreshToken": "a89c9273c52e690f058de120d939c909e46a788be4cf998782bbcd312fae2055"
  }
}
```

#### Error Responses
- **`401 Unauthorized`**: Invalid email or password.
- **`403 Forbidden`**: Email is not yet verified.

---

### 5. Get Current User Profile
Protected endpoint to fetch current user profile information.

- **URL**: `/api/v1/auth/me`
- **Method**: `GET`
- **Headers**: `Authorization: Bearer <accessToken>`
- **Auth Required**: Yes (`Bearer JWT`)

#### Response (`200 OK`)
```json
{
  "success": true,
  "message": "User profile retrieved successfully.",
  "data": {
    "id": "6737f26be803bb4c5222aa10",
    "fullName": "Jane Doe",
    "email": "jane.doe@example.com",
    "isEmailVerified": true
  }
}
```

#### Error Response (`401 Unauthorized`)
```json
{
  "success": false,
  "status": "fail",
  "message": "Access token has expired"
}
```

---

### 6. Refresh Access Token
Performs Refresh Token Rotation (RTR). Revokes the sent refresh token and returns a newly minted refresh token along with a fresh JWT access token.

- **URL**: `/api/v1/auth/refresh`
- **Method**: `POST`
- **Headers**: `Content-Type: application/json`
- **Auth Required**: No

#### Request Body
```json
{
  "refreshToken": "a89c9273c52e690f058de120d939c909e46a788be4cf998782bbcd312fae2055"
}
```

#### Response (`200 OK`)
```json
{
  "success": true,
  "message": "Tokens refreshed successfully.",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
  }
}
```

---

### 7. Forgot Password
Triggers a password reset email containing a 15-minute token.

- **URL**: `/api/v1/auth/forgot-password`
- **Method**: `POST`
- **Headers**: `Content-Type: application/json`
- **Auth Required**: No

#### Request Body
```json
{
  "email": "jane.doe@example.com"
}
```

#### Response (`200 OK`)
```json
{
  "success": true,
  "message": "If an account exists with this email, a password reset link will be sent.",
  "data": null
}
```

> [!NOTE]
> For security against user enumeration, Fortress returns the identical HTTP 200 message whether the account exists or not.

---

### 8. Reset Password
Resets the user's password using the token received in the reset email. Atomically consumes the token and revokes all active refresh tokens for the account.

- **URL**: `/api/v1/auth/reset-password`
- **Method**: `POST`
- **Headers**: `Content-Type: application/json`
- **Auth Required**: No

#### Request Body
```json
{
  "token": "7a3e9c4021feab5890bc41235de89a01",
  "password": "NewSecurePassword456!",
  "confirmPassword": "NewSecurePassword456!"
}
```

#### Response (`200 OK`)
```json
{
  "success": true,
  "message": "Password has been reset successfully.",
  "data": null
}
```

---

### 9. Logout
Revokes the provided refresh token session for the authenticated user.

- **URL**: `/api/v1/auth/logout`
- **Method**: `POST`
- **Headers**:
  - `Authorization: Bearer <accessToken>`
  - `Content-Type: application/json`
- **Auth Required**: Yes (`Bearer JWT`)

#### Request Body
```json
{
  "refreshToken": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
}
```

#### Response (`200 OK`)
```json
{
  "success": true,
  "message": "Logged out successfully.",
  "data": null
}
```

---

## 🔒 Security Architecture & Best Practices

1. **Zero Plaintext Tokens in Database**:
   - Verification tokens, password reset tokens, and refresh tokens are generated via `crypto.randomBytes(32).toString("hex")`.
   - The server only stores `crypto.createHash("sha256").update(token).digest("hex")`.
   - If a database breach occurs, attackers cannot use the stored hashes to hijack sessions or reset passwords.
2. **Refresh Token Rotation (RTR)**:
   - When a refresh token is presented, it is revoked atomically (`revokedAt = new Date()`), and a new refresh token is issued.
   - If an attacker attempts to replay an already-revoked refresh token, it is immediately rejected with `401 Unauthorized`.
3. **Multi-Session Revocation on Password Reset**:
   - Whenever a password is reset, all active refresh tokens for that user account are marked revoked, kicking out all unauthorized or stale sessions across all devices.
4. **Anti-Enumeration Protection**:
   - The `/forgot-password` endpoint always responds with the identical confirmation message, preventing adversaries from scraping registered emails.
5. **Strict Input Sanitization & Validation**:
   - Zod schemas parse and validate every incoming payload. Emails are automatically lowercased and trimmed. Passwords require upper/numeric/special characters.

---

## 🛑 Centralized Error Handling

All controller errors bubble up to the centralized error middleware (`src/middlewares/error.middleware.js`).

### Validation Error Structure (`400 Bad Request`)
```json
{
  "success": false,
  "status": "fail",
  "message": "Validation failed",
  "errors": [
    {
      "field": "confirmPassword",
      "message": "Passwords do not match"
    }
  ]
}
```

### Operational Error Structure (`401 / 403 / 404 / 409`)
```json
{
  "success": false,
  "status": "fail",
  "message": "Email is already registered"
}
```

---

## 📄 License

This project is licensed under the [ISC License](https://opensource.org/licenses/ISC).

