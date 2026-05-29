import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB } from "./config/db.js";
import participanteRoutes from "./routes/participanteRoutes.js";

dotenv.config();

const app = express();
const currentFile = fileURLToPath(import.meta.url);
const currentDir = path.dirname(currentFile);
const frontendRoot = path.resolve(currentDir, "../../frontend");

app.use(cors());
app.use(express.json());
app.use(express.static(frontendRoot));

// FUNCAO PRINCIPAL
const startServer = async () => {
  try {
    await connectDB();

    app.use("/participantes", participanteRoutes);

    app.get("/", (req, res) => {
      res.sendFile(path.join(frontendRoot, "index.html"));
    });

    const PORT = process.env.PORT || 3000;

    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
    });
  } catch (error) {
    console.error("Erro ao iniciar servidor:", error);
  }
};

startServer();
