import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import path from "path";
import fs from "fs";

// Routes
import authRoutes from "./routes/auth.routes";
import notificationRoutes from "./routes/notification.routes";
import messageRoutes from "./routes/message.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import analyticsRoutes from "./routes/analytics.routes";
import aiRoutes from "./routes/ai.routes";

dotenv.config();

const app = express();
const PORT = parseInt(process.env.PORT || '5000', 10);
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/aibiz_dashboard";

// Global Cache-Control (Prevents stale 304 responses)
app.use((req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

// Middlewares
const allowedOrigins = process.env.ALLOWED_ORIGINS 
  ? process.env.ALLOWED_ORIGINS.split(',') 
  : ["http://localhost:3000", "http://localhost:3001"];

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json({ limit: "100mb" }));
app.use(express.urlencoded({ extended: true, limit: "100mb" }));

// Request Auditing for Debugging
app.use((req, res, next) => {
  const start = Date.now();
  console.log(`\n🔍 [${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  console.log(`   Origin: ${req.get('origin') || 'Unknown'}`);
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`   📡 Status: ${res.statusCode} (${duration}ms)`);
  });
  next();
});
const uploadsDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use("/uploads", express.static(uploadsDir));

// MongoDB Connection
mongoose.connect(MONGO_URI)
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api", aiRoutes);

// Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Server is running securely", timestamp: new Date() });
});

// Global Error Handler (Production-Grade)
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  let status = err.status || 500;
  let message = err.message || "Critical Server Error";

  // Handle Multer upload limits natively
  if (err.code === 'LIMIT_FILE_SIZE') {
    status = 413;
    message = "File is too large (Maximum 100MB limit exceeded).";
  }

  console.error(`🔥 [SYSTEM ERROR] ${new Date().toISOString()}`);
  console.error(`   Path: ${req.url}`);
  console.error(`   Message: ${message}`);
  
  if (status === 500 && process.env.NODE_ENV !== 'production') {
    console.error(err.stack);
  }

  res.status(status).json({ 
    success: false,
    message: "Server Error", 
    error: message,
    path: req.url
  });
});

const server = app.listen(PORT, "0.0.0.0")
  .on('listening', () => {
    console.log(`🚀 Server active on http://0.0.0.0:${PORT}`);
    console.log(`   Mode: ${process.env.NODE_ENV || 'development'}`);
  })
  .on('error', (err: any) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`❌ PORT CONFLICT: Port ${PORT} is already in use.`);
      console.error(`   Please run 'npm run kill-port' or stop other instances.`);
      process.exit(1);
    } else {
      console.error(`❌ SERVER ERROR:`, err);
    }
  });

// Handle unhandled rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('🔴 Unhandled Rejection at:', promise, 'reason:', reason);
});
