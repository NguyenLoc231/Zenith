import { app } from "./app";
import { env } from "./config/env.config";
import { logger } from "./infrastructure/logger";
import { createServer } from "http";

const server = createServer(app);

const startServer = async () => {
  try {
    // Gọi khởi tạo Database, Redis, Queue ở đây
    // await database.connect();
    // await redisClient.connect();

    server.listen(env.PORT, () => {
      logger.info(
        `🚀 Server đang chạy tại http://localhost:${env.PORT} trong môi trường ${env.NODE_ENV}`,
      );
    });
  } catch (error) {
    // Sửa ở dòng này: Đưa error lên đầu và ép kiểu về Error
    logger.error(error as Error, "Khởi động server thất bại");
    process.exit(1);
  }
};

startServer();

// Graceful Shutdown
const shutdown = () => {
  logger.info("Đang tiến hành đóng server...");
  server.close(async () => {
    logger.info("HTTP server đã đóng.");
    // Ngắt kết nối DB, Redis, Queue
    // await database.disconnect();
    process.exit(0);
  });

  // Ép buộc tắt nếu quá thời gian chờ (ví dụ: 10s)
  setTimeout(() => {
    logger.error("Ép buộc tắt do timeout.");
    process.exit(1);
  }, 10000);
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
