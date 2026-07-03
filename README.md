# 📊 ApexWealth — AI-Powered Portfolio & Wealth Management Platform

ApexWealth is a premium, modern wealth management and portfolio tracking dashboard styled with high-performance aesthetics inspired by Zerodha, INDmoney, and Groww. The application lets users track assets, liabilities, visual net worth metrics, generate reports, and consult a smart AI financial advisor powered by OpenAI.

---

## 🛠 Tech Stack & Architecture

ApexWealth is structured as a **Monorepo** to simplify full-stack development and dependency management:

*   **Frontend (`/frontend`)**:
    *   **Framework**: [Vite](https://vitejs.dev/) + [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
    *   **Styling**: Pure vanilla CSS with a dynamic dark/light mode system.
    *   **Charts & Visuals**: [Chart.js](https://www.chartjs.org/) & [react-chartjs-2](https://react-chartjs-2.js.org/)
    *   **Icons**: [Lucide React](https://lucide.dev/)
*   **Backend (`/backend`)**:
    *   **Framework**: [Express.js](https://expressjs.com/) with Node.js
    *   **Database**: [Prisma ORM](https://www.prisma.io/) (configured with SQLite for development, Postgres compatible for production)
    *   **AI Advisory**: [OpenAI NodeJS SDK](https://github.com/openai/openai-node)
    *   **Security & Loggers**: JSON Web Tokens (JWT), BCryptJS, Morgan, CORS

---

## 📁 Repository Structure

```
apexwealth-platform/
├── backend/                  # Node/Express API Server
│   ├── prisma/               # Schema design & database migrations
│   │   ├── dev.db            # Local SQLite database (gitignored)
│   │   └── schema.prisma     # Prisma datasource & model architecture
│   ├── src/
│   │   ├── controllers/      # API Request Handlers
│   │   ├── routes/           # Express Route definitions
│   │   ├── services/         # Business logic (AI advisory, calculations, reports)
│   │   └── server.ts         # Application entry point
│   └── package.json
│
├── frontend/                 # Vite + React Frontend Client
│   ├── src/
│   │   ├── components/       # Reusable components (Charts, Asset list, Layouts)
│   │   ├── services/         # API connection handlers (Axios)
│   │   ├── styles/           # Global styles and variables
│   │   └── main.tsx          # Client entry point
│   └── package.json
│
├── package.json              # Monorepo scripts for installing & starting services
└── schema.sql                # SQL database dump
```

---

## 🚀 Getting Started

### 1. Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v18.0.0 or higher recommended).

### 2. Installation
Run the post-install command at the root directory to install dependencies for both the frontend and backend automatically:
```bash
npm install
```
*(This automatically triggers `npm run install:all` under the hood).*

### 3. Environment Variables
Create a `.env` file inside the `backend/` folder:
```properties
# backend/.env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your_jwt_secret_token_here"
OPENAI_API_KEY="your_openai_api_key_here"
PORT=5000
```

### 4. Database Setup & Seeding
Initialize the SQLite database schema and seed mock portfolio data (Stocks, Mutual Funds, Cash, Liabilities, etc.):
```bash
# Generate Prisma Client
npm run prisma:generate --prefix backend

# Push schema to local DB
npm run prisma:push --prefix backend

# Seed mock database values
npm run seed
```

### 5. Running the Application Locally
To start the backend server and the frontend client concurrently, run:
```bash
npm run dev
```
*   **Frontend**: Opens at `http://localhost:3000`
*   **Backend Server**: Starts at `http://localhost:5000`
*   **Health Check**: Available at `http://localhost:5000/api/health`

---

## 🚀 Deployment Guide

### Pushing to GitHub
1. Initialize git, stage, and commit files:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   ```
2. Link to your GitHub remote and push:
   ```bash
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```

### Hosting the Frontend (Vercel)
1. Import the GitHub repository into your **Vercel** dashboard.
2. Select `frontend` as the **Root Directory**.
3. Keep default build command (`npm run build`) and output directory (`dist`).
4. Set up rewrite routing to solve CORS by adding a `frontend/vercel.json` pointing to your deployed backend URL.

### Hosting the Backend (Render/Railway)
1. Deploy a new **Web Service** pointing to the repository.
2. Configure **Root Directory** as `backend`.
3. Set Build Command: `npm install && npm run build`
4. Set Start Command: `npm start`
5. Configure database provider from SQLite to a remote PostgreSQL DB (e.g., Neon or Supabase) in `backend/prisma/schema.prisma` and add all required environment variables (`DATABASE_URL`, `JWT_SECRET`, `OPENAI_API_KEY`).
