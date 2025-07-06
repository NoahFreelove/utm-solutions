import express from "express";
import { search } from "../controllers/search_controller.js";

const router = express.Router();

// GET /api/search?q=<query>&limit=&skip=
router.get("/", search);

export default router; 