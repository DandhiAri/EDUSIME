import "dotenv/config";

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { connectDatabase } from "./config/database";
import { connectRedis } from "./config/redis";
import apiRoutes from "./routing/api"

const app = express();
const PORT = process.env.PORT || 5000;

app.listen(Number(PORT), "0.0.0.0", () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

app.use(cors({
  origin : process.env.CLIENT_URL,
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

app.get("/", (_req, res) => {
  res.json({
    message: "SIM Edukasi API is running",
  });
});

app.use("/api", apiRoutes)

async function startServer(): Promise<void> {
  await connectDatabase();
  await connectRedis();
  app.listen(PORT, () => {
    console.log(
      `Server running on http://localhost:${PORT}`
    );
  });
}

startServer();