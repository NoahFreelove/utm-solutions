import express from "express";
import {
    promoteToProjectHandler,
    getProjectHandler,
    createIdeaHandler,
    deleteIdeaHandler,
    createTaskHandler,
    updateTaskHandler,
    deleteTaskHandler,
    voteForStageChangeHandler,
} from "../controllers/project_controller.js";

const router = express.Router();

// Project-level routes
router.post("/promote", promoteToProjectHandler);
router.get("/:id", getProjectHandler);
router.post("/vote_stage", voteForStageChangeHandler);

// Idea routes
router.post("/idea/create", createIdeaHandler);
router.delete("/idea/:id", deleteIdeaHandler);

// Task routes
router.post("/task/create", createTaskHandler);
router.patch("/task/:id", updateTaskHandler);
router.delete("/task/:id", deleteTaskHandler);

export default router; 