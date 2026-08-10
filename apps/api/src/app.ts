import express, { type Application } from "express";
import cors from "cors";
import helmet from "helmet";
import pinoHttp from "pino-http";
import { logger } from "./infrastructure/logger";
import { userRouter } from "./modules/user";

const app: Application = express();

// 1. Global Middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(pinoHttp({ logger }));

// 2. Health check
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

// 3. API Routes
app.use("/api/v1/users", userRouter);

// 4. Fallback Not Found (404)
app.use((req, res, next) => {
  res.status(404).json({ message: "Resource not found" });
});

// 5. Global Error Handler (Nên tạo thành middleware riêng trong common/middlewares)
app.use(
  (
    err: any,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction,
  ) => {
    logger.error(err);
    res.status(err.status || 500).json({
      message: err.message || "Internal Server Error",
      ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
    });
  },
);

export { app };
