/**
 * @file solution_controller.ts
 * @description Controller for handling solution-related routes including creation, deletion,
 * voting, and pro/con management. This controller interacts with the database to perform
 * operations related to solutions for challenges and their associated pros and cons.
 */

import {NextFunction, Request, Response} from "express";
import {
    createProCon,
    createSolution,
    deleteProCon,
    deleteSolution,
    removeVoteOnSolution,
    updateProCon,
    updateSolution,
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
    CreateSolutionSchema, UpdateProConDto,
    UpdateProConSchema, UpdateSolutionDto,
    UpdateSolutionSchema, VoteOnSolutionDto,
    VoteOnSolutionSchema
} from "../dto/solution.dto.js";
import {posts, solutions, solutionsProsCons} from "../db/schema.js";
import {eq} from "drizzle-orm";
import {db} from "../db/index.js";
import {enforceSchema} from "../dto/common.dto.js";
import {NotificationType} from "../db/schema.js";
import { notifyUserSolution } from "./notifications_controller.js";

/**
 * @function handleCreateSolution
 * @description Creates a new solution for a specific challenge with the provided content.
 * 
 * @route POST /api/solution
 * @access Private - Requires authentication
 * 
 * @param {Request} req - Express request object with solution data in body
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with newly created solution or error message
 */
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

/**
 * @function handleDeleteSolution
 * @description Deletes an existing solution if the user is the author or an admin.
 * 
 * @route DELETE /api/solution/:solutionId
 * @access Private - Requires authentication and ownership/admin rights
 * 
 * @param {Request} req - Express request object with solution ID in params
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} Empty response on success or error message
 */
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

/**
 * @function handleUpdateSolution
 * @description Updates an existing solution if the user is the author or an admin.
 * 
 * @route PUT /api/solution/:solutionId
 * @access Private - Requires authentication and ownership/admin rights
 * 
 * @param {Request} req - Express request object with solution ID in params and update data in body
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with updated solution or error message
 */
export const handleUpdateSolution = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const solutionId = parseInt(req.params.solutionId, 10);
        const data = enforceSchema<UpdateSolutionDto>(UpdateSolutionSchema, req.body, res);
        if (!data) return;

        const {bodyMd, isAnonymous} = data;
        const user = req.user!;

        const solution = await getSolutionById(solutionId);
        if (!solution) {
            res.status(404).json({message: "Solution not found."});
            return;
        }

        if (solution.authorId !== user.userId && user.adminLevel === 0) {
            res.status(403).json({message: "You are not authorized to update this solution."});
            return;
        }

        const updatedSolution = await updateSolution(solutionId, {
            bodyMd,
            isAnonymous: isAnonymous ?? solution.isAnonymous,
        });

        res.status(200).json(updatedSolution);
    } catch (error: any) {
        next(error);
    }
}

/**
 * @function handleGetSolutionsForChallenge
 * @description Retrieves all solutions associated with a specific challenge.
 * 
 * @route GET /api/solution/challenge/:challengeId
 * @access Public
 * 
 * @param {Request} req - Express request object with challenge ID in params
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with array of solutions for the challenge
 */
export const handleGetSolutionsForChallenge = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const challengeId = parseInt(req.params.challengeId, 10);
        const solutions = await getSolutionsForChallenge(challengeId);
        res.status(200).json(solutions);
    } catch (error: any) {
        next(error);
    }
}

/**
 * @function handleCreateProCon
 * @description Creates a new pro or con entry for a specific solution.
 * 
 * @route POST /api/solution/:solutionId/procon
 * @access Private - Requires authentication
 * 
 * @param {Request} req - Express request object with pro/con data in body and solution ID in params
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with newly created pro/con or error message
 */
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

/**
 * @function handleDeleteProCon
 * @description Deletes an existing pro/con entry if the user is the author or an admin.
 * 
 * @route DELETE /api/solution/procon/:proConId
 * @access Private - Requires authentication and ownership/admin rights
 * 
 * @param {Request} req - Express request object with pro/con ID in params
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} Empty response on success or error message
 */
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

/**
 * @function handleUpdateProCon
 * @description Updates an existing pro/con entry if the user is the author or an admin.
 * 
 * @route PUT /api/solution/procon/:proConId
 * @access Private - Requires authentication and ownership/admin rights
 * 
 * @param {Request} req - Express request object with pro/con ID in params and update data in body
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with updated pro/con or error message
 */
export const handleUpdateProCon = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const proConId = parseInt(req.params.proConId, 10);
        const data = enforceSchema<UpdateProConDto>(UpdateProConSchema, req.body, res);
        if (!data) return;

        const {title, bodyMd, type, isAnonymous} = data;
        const user = req.user!;

        const proCon = await getProConById(proConId);
        if (!proCon) {
            res.status(404).json({message: "Pro/Con not found."});
            return;
        }

        if (proCon.authorId !== user.userId && user.adminLevel === 0) {
            res.status(403).json({message: "You are not authorized to update this pro/con."});
            return;
        }

        const updatedProCon = await updateProCon(proConId, {
            title,
            bodyMd,
            type,
            isAnonymous: isAnonymous ?? proCon.isAnonymous,
        });

        res.status(200).json(updatedProCon);
    } catch (error: any) {
        next(error);
    }
}

/**
 * @function handleGetProsConsForSolution
 * @description Retrieves all pro and con entries associated with a specific solution.
 * 
 * @route GET /api/solution/:solutionId/procon
 * @access Public
 * 
 * @param {Request} req - Express request object with solution ID in params
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with array of pro/con entries for the solution
 */
export const handleGetProsConsForSolution = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const solutionId = parseInt(req.params.solutionId, 10);
        const prosCons = await getProsConsForSolution(solutionId);
        res.status(200).json(prosCons);
    } catch (error: any) {
        next(error);
    }
}

/**
 * @function handleVoteOnSolution
 * @description Toggles a user's vote on a solution. If the user has already voted, the vote is removed.
 * Otherwise, a new vote is cast. Optional feedback can be provided with the vote.
 * 
 * @route POST /api/solution/:solutionId/vote
 * @access Private - Requires authentication
 * 
 * @param {Request} req - Express request object with solution ID in params and optional feedback in body
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response confirming vote action or error message
 */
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