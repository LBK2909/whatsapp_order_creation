# WhatsApp Order Automation SaaS

A production-grade multi-tenant WhatsApp Order Automation SaaS built with the MEVN stack.

## Tech Stack

- **Backend**: Node.js 20 + Express.js
- **Database**: MongoDB Atlas + Mongoose
- **Frontend**: Vue.js 3 (Composition API) + Pinia + Vue Router 4 + Tailwind CSS
- **WhatsApp**: Meta WhatsApp Business Cloud API
- **Queue**: Bull + Redis
- **Auth**: JWT (access 15min + refresh 7d in httpOnly cookie)
- **Deploy**: Railway

---

## Local Development Setup

### 1. Prerequisites

- Node.js 20+
- Docker Desktop (for Redis)
- MongoDB Atlas account (free tier works)
- Meta Developer account with WhatsApp Business API access

### 2. Clone and Install

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 3. Configure Environment

```bash
cp .env.example .env.development
```

Edit `.env.development`:

```env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/whatsapp_saas
REDIS_URL=redis://localhost:6379
JWT_ACCESS_SECRET=your_32_char_secret_here
JWT_REFRESH_SECRET=your_32_char_refresh_secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
META_APP_SECRET=your_meta_app_secret
CORS_ORIGIN=http://localhost:5173
LOG_LEVEL=debug
```

### 4. Start Redis

```bash
docker-compose up -d
```

### 5. Run the App

```bash
# Terminal 1 — Backend
cd server
npm run dev

# Terminal 2 — Frontend
cd client
npm run dev
```

App runs at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000
- Health check: http://localhost:3000/health

---

## Meta WhatsApp Business API Setup

### Step 1: Create a Meta App

1. Go to [developers.facebook.com](https://developers.facebook.com)
2. Create a new app → Select **Business** type
3. Add the **WhatsApp** product to your app

### Step 2: Get Your Credentials

From the WhatsApp → Getting Started page:

| Field | Where to find it |
|-------|-----------------|
| `phoneNumberId` | Under "Phone Number ID" |
| `wabaId` | Under "WhatsApp Business Account ID" |
| `accessToken` | Generate a system user token in Business Manager |
| `META_APP_SECRET` | App Settings → Basic → App Secret |

### Step 3: Configure Webhook

1. In WhatsApp → Configuration → Webhook:
   - **URL**: `https://<your-api-url>/api/webhook/whatsapp`
   - **Verify Token**: Copy from your Dashboard → Settings → WhatsApp Configuration
2. Subscribe to `messages` field

### Step 4: ngrok for Local Testing

```bash
# Install ngrok: https://ngrok.com
ngrok http 3000
```

Use the HTTPS URL as your webhook URL in Meta Console.

---

## Railway Deployment

### Step 1: Install Railway CLI

```bash
npm install -g @railway/cli
railway login
```

### Step 2: Create Project

```bash
railway init
```

### Step 3: Add Redis

In Railway dashboard → Add Plugin → Redis

### Step 4: Deploy API Service

```bash
cd server
railway up
```

Set environment variables in Railway dashboard (same as `.env.production`):

```
NODE_ENV=production
MONGODB_URI=<Atlas connection string>
REDIS_URL=<Railway Redis URL — auto-injected if using Railway Redis>
JWT_ACCESS_SECRET=<strong secret>
JWT_REFRESH_SECRET=<strong secret>
META_APP_SECRET=<from Meta>
CORS_ORIGIN=<your frontend URL>
LOG_LEVEL=info
```

### Step 5: Deploy Client

```bash
cd client
npm run build
# Deploy the `dist/` folder to Railway static hosting or Vercel/Netlify
```

### Step 6: Update Meta Webhook URL

In Meta Developer Console, update the webhook URL to your Railway API URL:
```
https://<railway-api-url>.railway.app/api/webhook/whatsapp
```

---

## Project Structure

```
/server
  /config          — env validation, DB, Redis connections
  /constants       — order status, flow steps, message templates
  /modules         — feature modules (auth, webhook, order, menu, etc.)
    /auth          — JWT authentication, tenant registration
    /webhook       — Meta webhook verification + Bull queue ingestion
    /session       — Redis-backed WhatsApp order flow state machine
    /order         — Order CRUD + status management
    /menu          — Menu items and categories CRUD
    /customer      — Customer profiles + order history
    /conversation  — Message history + admin reply
    /tenant        — Tenant settings management
    /notification  — Admin WhatsApp order alerts
  /queues          — Bull queue definition + message processor
  /middlewares     — Auth, rate limit, error handler, webhook signature
  /integrations    — WhatsApp Cloud API client
  /utils           — Logger, retry, errors, masking, pagination
  app.js           — Express app setup
  server.js        — HTTP server + graceful shutdown

/client
  /src
    /api           — Axios API layer
    /stores        — Pinia state (auth, orders, menu, customers, tenant)
    /views         — Page components
    /components    — Reusable UI components
    /composables   — useOrders, useMenu, usePoll, useToast, usePagination
    /router        — Route guards + lazy loading
```

---

## WhatsApp Order Flow

```
Customer sends any message
  → GREETING: Bot replies with welcome message
  → Customer types MENU / ORDER
  → MENU: Bot sends numbered menu list
  → Customer selects item by number
  → ITEM_SELECTED: Bot asks for quantity
  → Customer types quantity
  → ADD_MORE: Bot offers ADD or DONE
  → DONE → ADDRESS: Bot asks for delivery address
  → CONTACT_PHONE: Bot asks for phone number
  → SPECIAL_INSTRUCTIONS: Bot asks for notes (or NONE)
  → PAYMENT_METHOD: Bot asks UPI or COD (if both enabled)
  → CONFIRM: Bot shows full order summary
  → Customer types CONFIRM
  → Order created in DB, admin notified, customer gets order ID

CANCEL (at any step) → clears session
MODIFY (after order placed, while PENDING) → reloads cart
```

---

## API Reference

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register tenant + owner |
| POST | `/api/auth/login` | Login, returns access token |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/logout` | Logout, clears cookie |

### Orders
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/orders` | List orders (paginated, filterable) |
| GET | `/api/orders/stats` | Order count by status |
| GET | `/api/orders/:id` | Single order detail |
| PATCH | `/api/orders/:id/status` | Update order status |
| PATCH | `/api/orders/:id/cancel` | Cancel with reason |

### Menu
| Method | Path | Description |
|--------|------|-------------|
| GET/POST | `/api/menu/items` | List / create items |
| PATCH/DELETE | `/api/menu/items/:id` | Update / soft-delete item |
| GET/POST | `/api/menu/categories` | List / create categories |
| PATCH/DELETE | `/api/menu/categories/:id` | Update / delete category |

### Webhook
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/webhook/whatsapp` | Meta webhook verification |
| POST | `/api/webhook/whatsapp` | Receive inbound messages |

---

## Security Notes

- Webhook payloads are verified with HMAC SHA256 (`X-Hub-Signature-256`)
- JWT refresh tokens are hashed (bcrypt) before storage
- All API routes (except auth/webhook) require authentication
- Every DB query is scoped to `tenantId` — cross-tenant data access is impossible
- Rate limiting: 60 req/min (API), 10 req/min (auth), 300 req/min (webhook)
- Sensitive fields (tokens, passwords) are redacted from all logs
