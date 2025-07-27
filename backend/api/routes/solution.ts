import express from "express";
import {
    handleCreateProCon,
    handleCreateSolution,
    handleDeleteProCon,
    handleDeleteSolution,
    handleGetProsConsForSolution,
    handleGetSolutionsForChallenge,
    handleUpdateProCon,
    handleUpdateSolution,
    handleVoteOnSolution
} from "../controllers/solution_controller.js";

const router = express.Router();

// Solution routes
router.post("/", handleCreateSolution);
router.put("/:solutionId", handleUpdateSolution);
router.delete("/:solutionId", handleDeleteSolution);
router.get("/challenge/:challengeId", handleGetSolutionsForChallenge);

// Pro/Con routes
router.post("/:solutionId/procon", handleCreateProCon);
router.put("/procon/:proConId", handleUpdateProCon);
router.delete("/procon/:proConId", handleDeleteProCon);
router.get("/:solutionId/procon", handleGetProsConsForSolution);

// Vote routes
router.post("/:solutionId/vote", handleVoteOnSolution);

export default router; 