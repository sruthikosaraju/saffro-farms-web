
import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { registerRoutes } from "./routes";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const httpServer = createServer(app);

(async () => {
  await registerRoutes(httpServer, app);

  const PORT = Number(process.env.PORT) ;

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
    console.log("DATABASE_URL =", process.env.DATABASE_URL ? "✅ Set" : "❌ Missing");
    console.log(
      "OPENWEATHER_API_KEY =",
      process.env.OPENWEATHER_API_KEY ? "✅ Set" : "❌ Missing"
    );
  });
})();
