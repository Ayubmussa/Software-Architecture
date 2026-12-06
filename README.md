# Multi-Language Microservices E-Commerce Platform

Term project for **SFWE415 (Spring 2026)**.  
This repository implements an end-to-end e-commerce platform using a microservices architecture, with each core domain in a different language/runtime.

## Architecture

- **Frontend (`frontend-app`)**: React + TypeScript (Vite)
- **API Gateway (`gateway`)**: Node.js + Express + TypeScript
- **User Service (`services/user-service`)**: Node.js + Express + MongoDB
- **Product Service (`services/product-service`)**: Python + FastAPI + PostgreSQL + Elasticsearch
- **Order Service (`services/order-service`)**: Java + Spring Boot + MySQL
- **Infrastructure (`infra`)**: Docker Compose (MongoDB, PostgreSQL, MySQL, RabbitMQ, Elasticsearch)

## Screenshots

| Home | Catalog |
|---|---|
| ![Home](docs/screenshots/landing.png) | ![Catalog](docs/screenshots/catalog.png) |

| Admin: users | Admin on a phone |
|---|---|
| ![Admin users](docs/screenshots/admin-users.png) | ![Admin on mobile](docs/screenshots/mobile-admin.png) |

## Implemented Capabilities

- Authentication and profile management
- Product catalog and category browsing with page-based pagination
- Product reviews and ratings:
  - create/edit/delete own reviews
  - verified purchase badges
  - sorting, pagination, total count
  - helpful votes with duplicate-vote protection
- Wishlist
- Personalized home experience:
  - recommended products
  - recently viewed
- Orders and payment simulation
- Customer order shipment timeline (placed / paid / shipped / delivered)
- Promotions engine (admin-managed and paginated rules):
  - expiry, usage limits, min basket, category-scoped discounts
- Shipment updates (admin)
- Order analytics (RabbitMQ `order.placed` → MongoDB projection → admin dashboard)
- Observability and reliability:
  - propagated `X-Request-Id` across gateway and services
  - structured JSON request logs
  - durable RabbitMQ `order.placed` queue with `order.placed.dlq`
- Notification center:
  - in-app notifications
  - filters and unread counts
  - mark read / clear actions
- Admin panel:
  - products, orders, users, reviews, promotions, and audit logs with page-based pagination
  - users (search, role/activation updates, delete)
  - global review moderation (delete + force edit)
  - promotions management
  - order analytics (revenue, daily orders, top customers)
  - ops overview (service health)
  - basic audit logs

## Quick Start

Detailed instructions are in `HOW-TO-RUN.txt`.  
Fast path:

1. Start infra: copy `infra/.env.example` to `infra/.env`, choose the passwords, then
   - `docker compose -f infra/docker-compose.yml up -d`
2. Copy each service's `.env.example` to `.env` and fill it in (see Environment Notes), then start the services:
   - `services/user-service`: `npm run dev`
   - `services/product-service`: `python -m uvicorn app.main:app --reload --port 5001`
   - `services/order-service`: `mvnw.cmd spring-boot:run` (Windows) or `./mvnw spring-boot:run`
   - `gateway`: `npm run dev`
   - `frontend-app`: `npm run dev`
3. Seed demo data (from repo root):
   - Products (with product-service running): `python scripts/seed_products.py`
     – 55 products across 10 categories, with images and sample reviews.
   - Users (with MongoDB running): `node scripts/seed_users.js`
     – 1 admin + 14 customers + 1 inactive account.
     – Admin: `admin@shop.test` / `Admin123!`
     – Customers: `*@example.com` / `Password123!`

## Environment Notes

- The gateway will not start without `JWT_SECRET` and `INTERNAL_API_KEY` (at least 16 characters each).
- `JWT_SECRET` must match between `services/user-service/.env` and `gateway/.env`.
- `INTERNAL_API_KEY` must be the same in the gateway and all three services. The services answer only requests that carry it, so they cannot be called around the gateway. The order-service reads it, and its database password, from environment variables (see `HOW-TO-RUN.txt`).
- The gateway decides who the caller is from the sign-in token. It sets the buyer, product prices, review author and the "verified purchase" badge itself; the browser cannot.
- `PAYMENT_SIMULATION=true` (gateway) lets customers confirm their own payment at checkout. This is a demo: there is no real payment provider. Leave it off and only admins can confirm payments.
- `CORS_ORIGINS` (gateway) lists the browser addresses allowed to call the API.
- Optional for admin analytics: set `RABBIT_URL=amqp://guest:guest@localhost:5672` in user-service `.env`, and start order-service with the `rabbit` profile so `order.placed` events are consumed.
- Existing local RabbitMQ queues created before the durable queue change may need to be deleted from the RabbitMQ UI (`http://localhost:15672`) or recreated by restarting the RabbitMQ container.
- Example env files are provided (`.env.example` where available).
- Do not commit real secrets; keep `.env` local.

## Repository Notes

- Root `.gitignore` is configured for:
  - Node.js, Python, Java/Maven artifacts
  - local env files and secrets
  - IDE/editor and OS-generated files
- CI (`.github/workflows/`) runs each service's real tests (gateway, user-service against MongoDB, product-service, order-service), builds the frontend and audits the Node dependencies.

## Tests

| Service | Command |
| --- | --- |
| gateway | `cd gateway && npm test` |
| user-service | `cd services/user-service && npm test` (needs MongoDB; set `TEST_MONGO_URI` if it is not on `127.0.0.1:27017`) |
| product-service | `cd services/product-service && python -m pytest` |
| order-service | `cd services/order-service && ./mvnw test` |

## Health / Dev Endpoints

- Gateway: `http://localhost:4000/health`
- User service: `http://localhost:4001/health`
- Product service: `http://localhost:5001/health`
- Product docs: `http://localhost:5001/docs`
- Order service: `http://localhost:8080/health`
