# Mini ERP + CRM Operations Portal

A production-grade, full-stack ERP/CRM system for wholesale/distribution companies. Built with clean architecture, Zod validation, proper error handling, and Docker support.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Node.js, TypeScript, Express.js |
| **Database** | SQLite (dev), PostgreSQL-ready (prod) |
| **Frontend** | React 19, TypeScript, Vite |
| **Validation** | Zod (schema-based input validation) |
| **Auth** | JWT with role-based access control |
| **Container** | Docker + Docker Compose |
| **CI/CD** | GitHub Actions |

## Architecture

```
backend/src/
├── config/         # Environment config with Zod validation
├── database/       # Migrations, seeds, connection
├── middleware/      # Auth (JWT), error handler, validation
├── modules/
│   ├── auth/       # Login, token generation
│   ├── customers/  # CRUD, notes, search
│   ├── products/   # CRUD, stock management, movement log
│   └── challans/   # Draft/Confirm/Cancel workflow
├── shared/         # Types, errors, utilities
├── app.ts          # Express app setup
└── index.ts        # Entry point

frontend/src/
├── api/            # Axios client + typed API modules
├── components/     # AppLayout, ProtectedRoute
├── hooks/          # useAuth context + hook
├── pages/          # Feature pages by module
└── types/          # TypeScript interfaces
```

## Quick Start

### Prerequisites

- Node.js 20+
- npm 10+

### Option 1: Local Development

```bash
# Terminal 1 - Backend
cd backend
npm install
npm run dev        # http://localhost:4000

# Terminal 2 - Frontend
cd frontend
npm install
npm run dev        # http://localhost:3000
```

The Vite dev server proxies `/api` requests to the backend automatically.

### Option 2: Docker Compose

```bash
docker compose up --build
# Frontend: http://localhost
# Backend:  http://localhost:4000
```

### Test Credentials

All accounts use password: `password123`

| Username  | Role      | Permissions |
|-----------|-----------|-------------|
| admin     | Admin     | Full access |
| sales     | Sales     | Customers, Challans |
| warehouse | Warehouse | Products, Stock |
| accounts  | Accounts  | View only |

## API Endpoints

### Authentication
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/login` | No | Login, returns JWT |
| GET | `/api/auth/me` | Yes | Current user info |

### Customers
| Method | Endpoint | Roles | Description |
|--------|----------|-------|-------------|
| GET | `/api/customers` | All | List (search, filter, paginate) |
| POST | `/api/customers` | Admin, Sales | Create |
| GET | `/api/customers/:id` | All | Get detail |
| PUT | `/api/customers/:id` | Admin, Sales | Update |
| POST | `/api/customers/:id/notes` | Admin, Sales | Add follow-up note |

### Products
| Method | Endpoint | Roles | Description |
|--------|----------|-------|-------------|
| GET | `/api/products` | All | List (search, filter, paginate) |
| GET | `/api/products/categories` | All | Get distinct categories |
| POST | `/api/products` | Admin, Warehouse | Create |
| GET | `/api/products/:id` | All | Get detail |
| PUT | `/api/products/:id` | Admin, Warehouse | Update |
| POST | `/api/products/:id/stock` | Admin, Warehouse | Stock IN/OUT |
| GET | `/api/products/:id/movements` | All | Movement history |

### Sales Challans
| Method | Endpoint | Roles | Description |
|--------|----------|-------|-------------|
| GET | `/api/challans` | All | List (filter by status) |
| POST | `/api/challans` | Admin, Sales | Create (Draft/Confirmed) |
| GET | `/api/challans/:id` | All | Get detail with items |
| PUT | `/api/challans/:id/status` | Admin, Sales | Confirm or Cancel |

## Business Logic

1. **Stock Deduction**: Stock only reduced on Confirmed challans, not Draft
2. **Negative Stock Protection**: API returns 400 with details if insufficient stock
3. **Product Snapshots**: Challan items store product name, SKU, price at creation
4. **Cancellation**: Cancelling a Confirmed challan restores stock automatically
5. **Audit Trail**: All stock movements logged with user and timestamp

## Environment Variables

### Backend (`backend/.env`)

| Variable | Default | Description |
|----------|---------|-------------|
| NODE_ENV | development | Environment mode |
| PORT | 4000 | Server port |
| JWT_SECRET | (required) | Min 16 chars for signing tokens |
| JWT_EXPIRES_IN | 24h | Token expiration |
| DB_CLIENT | sqlite | Database client (sqlite/postgres) |
| DATABASE_URL | - | PostgreSQL connection string |
| LOG_LEVEL | info | Logging level |

## Deployment

### Frontend (Vercel/Netlify)

Set build command: `npm run build`
Set output directory: `dist`
Set environment variable: `VITE_API_URL` to your backend URL

### Backend (Render/Railway)

- Build command: `npm install && npm run build`
- Start command: `npm start`
- Set all environment variables from the table above

## Assumptions

- Single-tenant system (one company)
- Challan numbering: date-based with random suffix (CH-YYMMDD-XXXX)
- SQLite for local dev; PostgreSQL recommended for production
- GST number is optional
- Product images and PDF export are future enhancements

## Postman Collection

Import `postman_collection.json` for pre-configured API requests with auto-token handling.
