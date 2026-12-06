# Engineering Materials Billing

A web application for billing and inventory workflows for engineering-materials businesses. It includes a React client, an Express API, and MongoDB persistence. The server seeds demo records into empty collections when it starts.

## Features

- Business dashboard and sales reports
- Product/material and inventory management
- Customer and supplier records
- Invoices, quotations, purchases, and payments
- Business settings

## Tech stack

- **Client:** React, Vite, React Router
- **Server:** Node.js, Express
- **Database:** MongoDB with Mongoose

## Requirements

- Node.js and npm
- MongoDB running locally, or a MongoDB connection URI

## Setup

Run these commands from the project root:

```powershell
npm ci
npm ci --prefix server
npm ci --prefix client
```

By default, the server connects to `mongodb://localhost:27017/` and uses the `billing` database. To override these settings, create `server/.env`:

```dotenv
PORT=5100
MONGODB_URI=mongodb://localhost:27017/
MONGODB_DATABASE=billing
JWT_SECRET=replace-with-a-long-random-secret
```

Keep `.env` files and production secrets out of version control.

## Run in development

Start the API and client together from the project root:

```powershell
npm run dev
```

Open the client at <http://localhost:5173>. The API listens at <http://localhost:5100>, and the Vite development server proxies `/api` requests to it. Check the terminal output if startup fails; MongoDB must be reachable before the API can start.

To run them in separate terminals, use the project root for both commands:

```powershell
npm --prefix server run dev
```

```powershell
npm --prefix client run dev
```

The API health endpoint is <http://localhost:5100/api/health>.

## Build and lint

Build the client:

```powershell
npm run build
```

Lint the client:

```powershell
npm --prefix client run lint
```

Automated tests are not configured yet.

## Before deploying

This project currently includes demo authentication behavior: the login endpoint uses hard-coded credentials and the server has a fallback JWT secret. Replace these with secure, environment-based configuration before deployment, and review authentication and CORS settings for your environment. Do not expose a development instance or real customer data publicly.
