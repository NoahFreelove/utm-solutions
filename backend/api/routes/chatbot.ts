import express from "express";
import {sendMessage} from "../controllers/chatbot_controller.js";

const router = express.Router();

router.post("/send", sendMessage);

export default router;
