import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import tronexRoutes from "./routes/tronexRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json());
app.use("/api/tronex", tronexRoutes);

const distDir = path.resolve(__dirname, "../../frontend/dist");
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get("*", (req, res) => {
    res.sendFile(path.join(distDir, "index.html"));
  });
} else {
  app.get("/", (req, res) => {
    res.json({ ok: true, status: "Tronex backend running (frontend/dist not built yet)" });
  });
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Tronex server listening on port ${PORT}`);
});
