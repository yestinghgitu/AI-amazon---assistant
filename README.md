# 🚀 AIBiz Intel: Next-Gen AI Business Intelligence

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-20-339933?logo=node.js)](https://nodejs.org/)
[![Groq AI](https://img.shields.io/badge/AI-Groq%20Llama%203.3-orange)](https://groq.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**AIBiz Intel** is a production-grade AI-powered business intelligence dashboard designed for executives. It transforms raw business data into actionable insights using state-of-the-art Large Language Models (LLMs) and high-performance data visualization.

![Dashboard Preview](https://via.placeholder.com/1200x600?text=AIBiz+Intel+Dashboard+Preview)

## ✨ Key Features

- **🧠 AI Insights Engine**: Query your business data in natural language using Groq's Llama-3.3-70b model.
- **📊 Interactive Executive Dashboard**: Real-time KPI tracking (Revenue, Orders, Growth) with advanced Recharts visualization.
- **📁 Universal Data Ingestion**: Seamless CSS/CSV data upload with automatic schema detection and normalization.
- **🔐 Secure Authentication**: Enterprise-level JWT-based authentication with role-based access control.
- **🎨 Premium UI/UX**: Modern dark-mode interface with glassmorphism effects, built on Tailwind CSS and Framer Motion.
- **⚡ High-Performance Backend**: Robust Node.js/Express API with MongoDB and SQLite hybrid storage for speed and reliability.

## 🛠️ Tech Stack

- **Frontend**: [Next.js 16](https://nextjs.org/) (App Router), [React 19](https://react.dev/), [Tailwind CSS](https://tailwindcss.com/), [Recharts](https://recharts.org/)
- **Backend**: [Node.js](https://nodejs.org/), [Express.js](https://expressjs.com/), [TypeScript](https://www.typescriptlang.org/)
- **Database**: [MongoDB](https://www.mongodb.com/) (Analytics), [SQLite](https://www.sqlite.org/) (Local caching)
- **AI/ML**: [Groq SDK](https://groq.com/) (Llama-3.3-70b-versatile)
- **DevOps**: GitHub Actions (planned), Docker (optional)

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- MongoDB (Local or Atlas)
- Groq Cloud API Key

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/aibiz-intel.git
   cd aibiz-intel
   ```

2. **Frontend Setup**
   ```bash
   npm install
   ```

3. **Backend Setup**
   ```bash
   cd server
   npm install
   ```

### ⚙️ Environment Configuration

Create a `.env` file in the root and `/server` directories following the `.env.example` templates.

**Root `.env.local`**
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

**Server `.env`**
```env
PORT=5000
MONGODB_URI=your_mongodb_uri
GROQ_API_KEY=your_groq_api_key
JWT_SECRET=your_jwt_secret
```

### 🏃 Running Locally

Run both the frontend and backend concurrently from the root:
```bash
npm run dev
```
The dashboard will be available at `http://localhost:3000`.

## 📸 Screenshots

| Dashboard Overview | AI Insights Terminal |
|---|---|
| ![Dashboard](https://via.placeholder.com/600x400?text=Dashboard+UI) | ![AI Terminal](https://via.placeholder.com/600x400?text=AI+Insights+UI) |

## 🤝 Contributing

Contributions are welcome! Please read our [CONTRIBUTING.md](CONTRIBUTING.md) to get started.

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---
Built with ❤️ for professional-grade business intelligence.
