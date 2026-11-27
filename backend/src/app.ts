import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { testDatabaseConnection } from "../database/pool";
import { env } from "./config/env";
import { errorHandler, notFoundHandler } from "./middleware/errorMiddleware";
import adminRoutes from "./routes/adminRoutes";
import authRoutes from "./routes/authRoutes";
import mentorRoutes from "./routes/mentorRoutes";
import studentRoutes from "./routes/studentRoutes";
import aiMentorRoutes from "./modules/ai-mentor/ai-mentor.routes";
import { sendError, sendSuccess } from "./utils/response";

const app = express();

app.set("trust proxy", 1);

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || env.allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("CORS origin not allowed"));
    },
    credentials: true,
  })
);

// Reject forged cross-origin state-changing browser requests in production
app.use((req, res, next) => {
  if (
    env.isProduction &&
    req.method !== "GET" &&
    req.method !== "HEAD" &&
    req.method !== "OPTIONS"
  ) {
    const origin = req.headers.origin;
    if (origin && !env.allowedOrigins.includes(origin)) {
      sendError(res, "Cross-origin request rejected", 403);
      return;
    }
  }
  next();
});
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

// Request timeout protection (extended on AI generation routes)
app.use((req, res, next) => {
  const timeoutMs = req.originalUrl.startsWith("/api/v1/ai-mentor") ? 60000 : 25000;
  res.setTimeout(timeoutMs, () => {
    if (!res.headersSent) {
      sendError(res, "Request timed out. Please try again.", 504);
    }
  });
  next();
});

// Lightweight request logging (never logs headers, cookies, or credentials)
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`);
  });
  next();
});

app.get("/api/v1/health", async (_req, res) => {
  try {
    await testDatabaseConnection();
    return sendSuccess(res, "Service healthy", {
      status: "ok",
      database: "connected",
      environment: env.NODE_ENV,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error(
      "Health check DB error:",
      error instanceof Error ? error.message : "Unknown DB error"
    );
    return sendError(res, "Database connection failed", 503, {
      status: "degraded",
      database: "disconnected",
    });
  }
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/students", studentRoutes);
app.use("/api/v1/mentor", mentorRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/ai-mentor", aiMentorRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
