// DISCLAIMER: This file was enhanced or created using Cursor (specifically the gemini 2.5-pro model). Functions within this file were enhanced or generated using Cursor.
// This file was edited, verified, and commented after AI usage to align with project requirements.
import {db} from "../index.js";
import {and, eq} from "drizzle-orm";
import {solutions, solutionsProsCons, solutionVotes} from "../schema.js";

type NewSolution = typeof solutions.$inferInsert;
export const createSolution = async (solution: NewSolution) => {
    const newSolutions = await db.insert(solutions).values(solution).returning();
    return newSolutions[0];
}

export const deleteSolution = async (solutionId: number) => {
    const deletedSolutions = await db.delete(solutions).where(eq(solutions.id, solutionId)).returning();
    return deletedSolutions.length > 0;
}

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
export const createProCon = async (proCon: NewProCon) => {
    const newProsCons = await db.insert(solutionsProsCons).values(proCon).returning();
    return newProsCons[0];
}

export const deleteProCon = async (proConId: number) => {
    const deletedProsCons = await db.delete(solutionsProsCons).where(eq(solutionsProsCons.id, proConId)).returning();
    return deletedProsCons.length > 0;
}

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
export const voteOnSolution = async (vote: NewVote) => {
    await db.insert(solutionVotes).values(vote);
    return true;
}

export const removeVoteOnSolution = async (solutionId: number, userId: number) => {
    const deletedVotes = await db.delete(solutionVotes).where(
        and(
            eq(solutionVotes.solutionId, solutionId),
            eq(solutionVotes.voterId, userId)
        )
    ).returning();
    return deletedVotes.length > 0;
} 