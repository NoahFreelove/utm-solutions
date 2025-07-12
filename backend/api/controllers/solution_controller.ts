import {NextFunction, Request, Response} from "express";
import {
    createProCon,
    createSolution,
    deleteProCon,
    deleteSolution,
    removeVoteOnSolution,
    voteOnSolution
} from "../db/actions/solution_actions.js";
import {
    getChallengeById,
    getProConById,
    getProsConsForSolution,
    getSolutionById,
    getSolutionsForChallenge,
    getSolutionVote
} from "../db/queries/solution_queries.js";
import {
    CreateProConDto,
    CreateProConSchema, CreateSolutionDto,
    CreateSolutionSchema, VoteOnSolutionDto,
    VoteOnSolutionSchema
} from "../dto/solution.dto.js";
import {posts, solutions, solutionsProsCons} from "../db/schema.js";
import {eq} from "drizzle-orm";
import {db} from "../db/index.js";
import {enforceSchema} from "../dto/common.dto.js";
import {NotificationType} from "../db/schema.js";
import { notifyUserSolution } from "./notifications_controller.js";

export const handleCreateSolution = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const data = enforceSchema<CreateSolutionDto>(CreateSolutionSchema, req.body, res);
        if (!data) return;

        const {challengeId, bodyMd, isAnonymous} = data;
        const user = req.user!;

        const challenge = await getChallengeById(challengeId);
        if (!challenge) {
            res.status(404).json({message: "Challenge not found."});
            return;
        }
        
        const newSolution = await createSolution({
            challengeId,
            authorId: user.userId,
            bodyMd,
            isAnonymous: isAnonymous ?? false,
        });

        res.status(201).json(newSolution);

        return notifyUserSolution(challengeId, newSolution.id, user.userId);
    } catch (error: any) {
        next(error);
    }
}

export const handleDeleteSolution = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const solutionId = parseInt(req.params.solutionId, 10);
        const user = req.user!;

        const solution = await getSolutionById(solutionId);
        if (!solution) {
            res.status(404).json({message: "Solution not found."});
            return;
        }

        if (solution.authorId !== user.userId && user.adminLevel === 0) {
            res.status(403).json({message: "You are not authorized to delete this solution."});
            return;
        }

        const success = await deleteSolution(solutionId);
        if (success) {
            res.status(204).send();
        } else {
            res.status(500).json({message: "Failed to delete solution."});
        }
    } catch (error: any) {
        next(error);
    }
}

export const handleGetSolutionsForChallenge = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const challengeId = parseInt(req.params.challengeId, 10);
        const solutions = await getSolutionsForChallenge(challengeId);
        res.status(200).json(solutions);
    } catch (error: any) {
        next(error);
    }
}

export const handleCreateProCon = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const solutionId = parseInt(req.params.solutionId, 10);
        const data = enforceSchema<CreateProConDto>(CreateProConSchema, req.body, res);
        if (!data) return;

        const {title, bodyMd, type, isAnonymous} = data;
        const user = req.user!;

        const solution = await getSolutionById(solutionId);
        if (!solution) {
            res.status(404).json({message: "Solution not found."});
            return;
        }

        const newProCon = await createProCon({
            solutionId,
            title,
            bodyMd,
            type,
            authorId: user.userId,
            isAnonymous: isAnonymous ?? false,
        });

        res.status(201).json(newProCon);
    } catch (error: any) {
        next(error);
    }
}

export const handleDeleteProCon = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const proConId = parseInt(req.params.proConId, 10);
        const user = req.user!;

        const proCon = await getProConById(proConId);
        if (!proCon) {
            res.status(404).json({message: "Pro/Con not found."});
            return;
        }

        if (proCon.authorId !== user.userId && user.adminLevel === 0) {
            res.status(403).json({message: "You are not authorized to delete this pro/con."});
            return;
        }

        const success = await deleteProCon(proConId);
        if (success) {
            res.status(204).send();
        } else {
            res.status(500).json({message: "Failed to delete pro/con."});
        }
    } catch (error: any) {
        next(error);
    }
}

export const handleGetProsConsForSolution = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const solutionId = parseInt(req.params.solutionId, 10);
        const prosCons = await getProsConsForSolution(solutionId);
        res.status(200).json(prosCons);
    } catch (error: any) {
        next(error);
    }
}

export const handleVoteOnSolution = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const solutionId = parseInt(req.params.solutionId, 10);
        const data = enforceSchema<VoteOnSolutionDto>(VoteOnSolutionSchema, req.body, res);
        if (!data) return;

        const {feedbackMd} = data;
        const user = req.user!;

        const solution = await getSolutionById(solutionId);
        if (!solution) {
            res.status(404).json({message: "Solution not found."});
            return;
        }

        const existingVote = await getSolutionVote(solutionId, user.userId);
        if (existingVote) {
            await removeVoteOnSolution(solutionId, user.userId);
            res.status(200).json({message: "Vote removed."});
            return;
        }

        await voteOnSolution({
            solutionId,
            voterId: user.userId,
            feedbackMd: feedbackMd || null,
        });

        res.status(201).json({message: "Vote cast successfully."});
    } catch (error: any) {
        next(error);
    }
} 