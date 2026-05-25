import path from "path";
import express from "express";
import router from "./presentation/routes";
import { errorHandler } from "./presentation/middleware/errorHandler";

export function createApp() {
  const app = express();

  app.use(express.json());

  const frontendPath = path.join(process.cwd(), "frontend", "public");
  app.use(express.static(frontendPath));

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "biblioteca-backend" });
  });

  app.use("/api", router);

  app.use(errorHandler);

  return app;
}
