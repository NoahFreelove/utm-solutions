import express from "express";
import { createChatroomHandler, getChatroomsForProject, getMessagesForChatroom, createMessageHandler } from "../controllers/chatroom_controller.js";

const router = express.Router();

router.get("/by_project/:id", getChatroomsForProject as express.RequestHandler);
router.post("/create", createChatroomHandler as express.RequestHandler);
router.get("/messages/:id", getMessagesForChatroom as express.RequestHandler);
router.post("/message", createMessageHandler as express.RequestHandler);

export default router; 