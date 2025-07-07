import express from "express";
import { createReport } from "../controllers/report_controller.js";

const router = express.Router();

router.post("/", createReport as any);

export default router; 