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
    generateIdeaBoard,
    joinProjectHandler,
    getProjectsBulkHandler,
} from "../controllers/project_controller.js";

const router = express.Router();

// Project-level routes
router.get("/bulk", getProjectsBulkHandler);
router.post("/promote", promoteToProjectHandler);
router.get("/:id", getProjectHandler);
router.post("/vote_stage", voteForStageChangeHandler);
router.post("/join", joinProjectHandler);

// Idea routes
router.post("/idea/create", createIdeaHandler);
router.delete("/idea/:id", deleteIdeaHandler);
// ai generation of ideas
router.post("/ideas/generate", generateIdeaBoard);

// Task routes
router.post("/task/create", createTaskHandler);
router.patch("/task/:id", updateTaskHandler);
router.delete("/task/:id", deleteTaskHandler);



export default router; 