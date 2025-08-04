// DISCLAIMER: This file was enhanced or created using Cursor (specifically the gemini 2.5-pro model). Functions within this file were enhanced or generated using Cursor.
// This file was edited, verified, and commented after AI usage to align with project requirements.
import {db} from "../index.js";
import {and, eq} from "drizzle-orm";
import {solutions, solutionsProsCons, solutionVotes} from "../schema.js";

type NewSolution = typeof solutions.$inferInsert;
/**
 * Create a new solution for a challenge
 * @param solution - Solution data to insert
 * @returns Created solution object
 */
export const createSolution = async (solution: NewSolution) => {
    const newSolutions = await db.insert(solutions).values(solution).returning();
    return newSolutions[0];
}

/**
 * Delete a solution by ID
 * @param solutionId - The solution ID to delete
 * @returns true if deleted, false if not found
 */
export const deleteSolution = async (solutionId: number) => {
    const deletedSolutions = await db.delete(solutions).where(eq(solutions.id, solutionId)).returning();
    return deletedSolutions.length > 0;
}

/**
 * Update a solution's content and anonymity
 * @param solutionId - The solution ID to update
 * @param updateData - New body content and anonymity setting
 * @returns Updated solution object
 */
export const updateSolution = async (solutionId: number, updateData: { bodyMd: string; isAnonymous: boolean }) => {
    const updatedSolutions = await db.update(solutions)
        .set({
            bodyMd: updateData.bodyMd,
            isAnonymous: updateData.isAnonymous,
            editedAt: new Date(),
        })
        .where(eq(solutions.id, solutionId))
        .returning();
    return updatedSolutions[0];
}

type NewProCon = typeof solutionsProsCons.$inferInsert;
/**
 * Create a new pro or con for a solution
 * @param proCon - Pro/con data to insert
 * @returns Created pro/con object
 */
export const createProCon = async (proCon: NewProCon) => {
    const newProsCons = await db.insert(solutionsProsCons).values(proCon).returning();
    return newProsCons[0];
}

/**
 * Delete a pro/con entry by ID
 * @param proConId - The pro/con ID to delete
 * @returns true if deleted, false if not found
 */
export const deleteProCon = async (proConId: number) => {
    const deletedProsCons = await db.delete(solutionsProsCons).where(eq(solutionsProsCons.id, proConId)).returning();
    return deletedProsCons.length > 0;
}

/**
 * Update a pro/con entry
 * @param proConId - The pro/con ID to update
 * @param updateData - New title, body, type, and anonymity
 * @returns Updated pro/con object
 */
export const updateProCon = async (proConId: number, updateData: { title: string; bodyMd: string; type: 'pro' | 'con'; isAnonymous: boolean }) => {
    const updatedProsCons = await db.update(solutionsProsCons)
        .set({
            title: updateData.title,
            bodyMd: updateData.bodyMd,
            type: updateData.type,
            isAnonymous: updateData.isAnonymous,
        })
        .where(eq(solutionsProsCons.id, proConId))
        .returning();
    return updatedProsCons[0];
}

type NewVote = typeof solutionVotes.$inferInsert;
/**
 * Vote on a solution
 * @param vote - Vote data including solutionId, voterId, and optional feedback
 * @returns true on success
 */
export const voteOnSolution = async (vote: NewVote) => {
    await db.insert(solutionVotes).values(vote);
    return true;
}

/**
 * Remove a user's vote on a solution
 * @param solutionId - The solution ID
 * @param userId - The user ID
 * @returns true if removed, false if vote not found
 */
export const removeVoteOnSolution = async (solutionId: number, userId: number) => {
    const deletedVotes = await db.delete(solutionVotes).where(
        and(
            eq(solutionVotes.solutionId, solutionId),
            eq(solutionVotes.voterId, userId)
        )
    ).returning();
    return deletedVotes.length > 0;
} 