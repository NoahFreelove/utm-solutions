import express from "express";
import { createReport } from "../controllers/report_controller.js";

const router = express.Router();

// @ts-ignore
router.post("/", createReport);

export default router; 