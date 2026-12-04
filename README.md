# Personal Portfolio Builder (MERN Stack — MCA 50-Mark Project)

A simple, beginner-friendly **MERN Stack** (MongoDB, Express.js, React.js, Node.js) single-user personal portfolio website with a JWT-protected Admin Panel.

## Modules Included
1. **Home / Personal Portfolio Page (`/`)** — Public portfolio showing Hero, About Me, Skills, Projects, Education, Contact, and Footer.
2. **Admin Login (`/login`)** — Single-admin login using `bcryptjs` password hashing, `express-rate-limit`, JWT authentication, and `ProtectedRoute`.
3. **Admin Dashboard (`/admin/dashboard`)** — Dynamic statistics cards, Profile Overview, Quick Actions, Recent Projects table, and Logout.
4. **Profile & Skills Management (`/admin/profile`)** — Update profile info and Add/Edit/Delete skills inside the `profiles` document.
5. **Project Management (`/admin/projects`)** — Full CRUD (Add, View, Edit, Delete) + live title search for projects.
6. **Education Management (`/admin/education`)** — Full CRUD (Add, View, Edit, Delete) + live search + start/end year validation.

## Tech Stack
- **Frontend:** React.js (Vite), React Router DOM, Bootstrap 5, Bootstrap Icons, Axios, Plain CSS (`#6A0DAD` purple & white theme)
- **Backend:** Node.js, Express.js, Mongoose, bcryptjs, jsonwebtoken, express-rate-limit, CORS, dotenv
- **Database:** MongoDB (`personal_portfolio_builder` with `admins`, `profiles`, `projects`, `educations` collections)

## How to Run Locally

### 1. Start MongoDB
Ensure local MongoDB is running on `mongodb://127.0.0.1:27017` (or set your MongoDB Atlas URI in `backend/.env`).

### 2. Seed Admin Account (One-Time Setup)
```bash
cd personal-portfolio-builder/backend
npm install
npm run seed-admin
```

### 3. Start Backend Server
```bash
cd personal-portfolio-builder/backend
npm start
```
Backend runs on `http://localhost:5000`.

### 4. Start Frontend App
```bash
cd personal-portfolio-builder/frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`.

## Default Admin Login
- **URL:** `http://localhost:5173/login`
- **Email / Password:** Configured in `backend/.env` (`admin@portfolio.com` / `Admin@123`)

## Screenshots

### Home Page
![Home Page](portfolio-screenshots/01-home-page.png)

### About Me
![About Page](portfolio-screenshots/02-about-page.png)

### Skills
![Skills Page](portfolio-screenshots/03-skills-page.png)

### Projects
![Projects Page](portfolio-screenshots/04-projects-page.png)

### Education
![Education Page](portfolio-screenshots/05-education-page.png)

### Contact
![Contact Page](portfolio-screenshots/06-contact-page.png)

### Admin Login
![Admin Login](portfolio-screenshots/07-admin-login.png)

### Mobile Responsive View (390 × 844)
<img src="portfolio-screenshots/09-mobile-responsive-view.png" alt="Mobile Responsive View" width="320" />
