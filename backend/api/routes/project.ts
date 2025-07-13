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
    updateProjectStageHandler,
    addProjectInterestHandler,
    removeProjectInterestHandler,
    getInterestsHandler,
} from "../controllers/project_controller.js";

const router = express.Router();

// Project-level routes
router.get("/bulk", getProjectsBulkHandler);
router.post("/promote", promoteToProjectHandler);
router.get("/:id", getProjectHandler);
router.patch("/:id/stage", updateProjectStageHandler);
router.post("/vote_stage", voteForStageChangeHandler);
router.post("/join", joinProjectHandler);

// Interests routes
router.get("/interests", getInterestsHandler);
router.post("/:id/interests", addProjectInterestHandler);
router.delete("/:id/interests", removeProjectInterestHandler);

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