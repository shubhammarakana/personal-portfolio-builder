# Deployment Guide (GitHub + GitHub Pages + Render + MongoDB Atlas)

## 1. MongoDB Atlas (Cloud Database)
1. Create a free M0 cluster in MongoDB Atlas.
2. Under **Database Access**, create a database user with read/write permissions.
3. Under **Network Access**, allow access from Render (`0.0.0.0/0` for testing/Render free tier).
4. Copy the connection string (`mongodb+srv://...`) and include the database name `personal_portfolio_builder`.

## 2. Render (Express + Node.js Backend)
1. Create a **New Web Service** on Render connected to `shubhammarakana/personal-portfolio-builder`.
2. Set **Root Directory** to `backend` (or deploy via `render.yaml`):
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
3. Add Environment Variables in Render:
   - `MONGO_URI` = your MongoDB Atlas connection string
   - `JWT_SECRET` = strong random string
   - `ADMIN_EMAIL` = your admin login email
   - `ADMIN_PASSWORD` = your admin login password
   - `CORS_ORIGIN` = `https://shubhammarakana.github.io`
4. After the first deploy, open Render **Shell** (or run once locally pointing `backend/.env` at Atlas) and run:
   ```bash
   npm run seed-admin
   ```
5. Copy your live Render backend URL (for example, `https://personal-portfolio-builder-api.onrender.com`).

> **Note on Uploaded Profile Photos:** Render's free tier uses an ephemeral filesystem, so files saved in `backend/uploads/` persist while the instance is running but reset on redeploy/restart.

## 3. GitHub Pages (React + Vite Frontend)
1. On GitHub, go to **Settings → Secrets and variables → Actions → Variables** and add:
   - Name: `VITE_API_URL`
   - Value: `https://<your-render-service>.onrender.com/api`
2. Go to **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Push to `main` (or re-run the **Deploy React Frontend to GitHub Pages** workflow under **Actions**).
4. Your site will be live at:
   `https://shubhammarakana.github.io/personal-portfolio-builder/`
