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
    getAttributesHandler,
    addProjectAttributeHandler,
    removeProjectAttributeHandler,
    leaveProjectHandler,
} from "../controllers/project_controller.js";

const router = express.Router();

// Project-level routes (specific routes MUST come before parameterized routes)
router.get("/bulk", getProjectsBulkHandler);
router.post("/promote", promoteToProjectHandler);
router.post("/vote_stage", voteForStageChangeHandler);
router.post("/join", joinProjectHandler);

// Interests routes
router.get("/interests", getInterestsHandler);
router.post("/:id/interests", addProjectInterestHandler);
router.delete("/:id/interests", removeProjectInterestHandler);

// Attributes routes
router.get("/attributes", getAttributesHandler);
router.post("/:id/attributes", addProjectAttributeHandler);
router.delete("/:id/attributes", removeProjectAttributeHandler);

// Idea routes
router.post("/idea/create", createIdeaHandler);
router.delete("/idea/:id", deleteIdeaHandler);
// ai generation of ideas
router.post("/ideas/generate", generateIdeaBoard);

// Task routes
router.post("/task/create", createTaskHandler);
router.patch("/task/:id", updateTaskHandler);
router.delete("/task/:id", deleteTaskHandler);

// Parameterized routes (MUST come after specific routes)
router.get("/:id", getProjectHandler);
router.patch("/:id/stage", updateProjectStageHandler);
router.post("/:id/leave", leaveProjectHandler);


export default router; 