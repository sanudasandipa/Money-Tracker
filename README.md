# Kakeibo – Weekly Budget (MERN)

Mobile-first budget notebook based on the Kakeibo method: log every purchase as **Need / Want / Culture / Unexpected**, then answer the four **Weekly Review** questions.

## Features
- Secure sign up / login (bcrypt, JWT in httpOnly SameSite=Strict cookie, rate limits, account lockout, Helmet, input validation, NoSQL-injection sanitising, CSRF header check)
- Week view with Mon–Sun navigation, category split bar, plan vs spent
- Add / edit / delete purchases in a bottom sheet
- Weekly review (4 questions, English + සිංහල) saved per week
- Month overview, account settings (weekly plan, currency, change password)
- Installable on phones (PWA manifest), dark mode

## Requirements
Node 18+ and MongoDB (local or Atlas).

## Run in development
```bash
npm run install:all
cp server/.env.example server/.env     # then edit MONGO_URI and JWT_SECRET
npm run dev:server                      # terminal 1 -> http://localhost:5000
npm run dev:client                      # terminal 2 -> http://localhost:5173
```
Open `http://<your-computer-ip>:5173` on your phone (same Wi-Fi) to test the mobile layout.

## Production (single server)
```bash
npm run install:all
npm run build                           # builds client/dist
NODE_ENV=production npm start           # Express serves API + the built app
```
Serve it over HTTPS (Render, Railway, Fly.io, a VPS behind Nginx…). Set `NODE_ENV=production`
so cookies are `Secure`, and set `CLIENT_ORIGIN` to your site URL.

## API
| Method | Path | Purpose |
|---|---|---|
| POST | /api/auth/register, /login, /logout | Auth |
| GET/PUT | /api/auth/me | Profile + weekly plan |
| PUT | /api/auth/password | Change password |
| GET | /api/expenses?from=YYYY-MM-DD&to=YYYY-MM-DD | List |
| POST/PUT/DELETE | /api/expenses[/:id] | Create / update / delete |
| GET/PUT | /api/reviews/:weekStart | Weekly review (Monday date) |
