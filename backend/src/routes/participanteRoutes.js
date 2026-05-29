import express from "express";
const router = express.Router();

import { exportarExcel } from "../controllers/participanteController.js";
router.get("/excel", exportarExcel);

import {
  criarParticipante,
  listarParticipantes
} from "../controllers/participanteController.js";

router.post("/", criarParticipante);
router.get("/", listarParticipantes);

export default router;