import express from "express";
import cors from "cors";
import { prisma } from "./db";
import { usersRouter } from "./routes/users";
import { ordersRouter } from "./routes/orders";
import tradesRouter from "./routes/trades";
import { transfersRouter } from "./routes/transfers";

const app = express();
const PORT = process.env.PORT || 3001;

// === MIDDLEWARE ===
app.use(express.json());
app.use(
  cors({
    origin: [
      "http://localhost:3000", // Frontend
      "http://127.0.0.1:3000", // Alternate notation
      "http://localhost:3001", // Backend + flexibility
      "http://localhost:3002", // Dev flexibility
      "http://localhost:3003", // Dev flexibility
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// === LOGGING MIDDLEWARE ===
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// === HEALTH CHECK ROUTE ===
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date() });
});

// === ERROR HANDLING ===
app.use((err: any, req: any, res: any, next: any) => {
  console.error("Error:", err);
  res.status(err.status || 500).json({
    error: err.message || "Internal server error",
  });
});

// === ROUTES ===
app.use("/api/users", usersRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/trades", tradesRouter);
app.use("/api/transfers", transfersRouter);

// === START SERVER ===
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
});
