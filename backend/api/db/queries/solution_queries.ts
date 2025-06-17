// DISCLAIMER: This file was enhanced or created using Cursor (specifically the gemini 2.5-pro model). Functions within this file were enhanced or generated using Cursor.
// This file was edited, verified, and commented after AI usage to align with project requirements.
import {db} from "../index.js";
import {and, eq} from "drizzle-orm";
import {challenges, solutions, solutionsProsCons, solutionVotes, users} from "../schema.js";
import {alias} from "drizzle-orm/pg-core";

export const getSolutionById = async (solutionId: number) => {
    return db.query.solutions.findFirst({
        where: eq(solutions.id, solutionId),
    });
}

export const getChallengeById = async (challengeId: number) => {
    return db.query.challenges.findFirst({
        where: eq(challenges.postId, challengeId),
    });
}

export const getProConById = async (proConId: number) => {
    return db.query.solutionsProsCons.findFirst({
        where: eq(solutionsProsCons.id, proConId),
    });
}

export const getSolutionVote = async (solutionId: number, userId: number) => {
    return db.query.solutionVotes.findFirst({
        where: and(
            eq(solutionVotes.solutionId, solutionId),
            eq(solutionVotes.voterId, userId)
        ),
    });
}

export const getSolutionsForChallenge = async (challengeId: number) => {
    const author = alias(users, "author");
    const results = await db.select({
        id: solutions.id,
        authorId: solutions.authorId,
        author: {
            id: author.id,
            firstName: author.first_name,
            lastName: author.last_name,
            anonAlias: author.anonAlias,
            avatarUrl: author.avatarUrl,
        },
        bodyMd: solutions.bodyMd,
        createdAt: solutions.createdAt,
        editedAt: solutions.editedAt,
        isAnonymous: solutions.isAnonymous,
    })
        // we do a join to get the author details without a whole separate query
        // i think this is perfomant? idk
        .from(solutions)
        .innerJoin(author, eq(solutions.authorId, author.id))
        .where(eq(solutions.challengeId, challengeId)); // further filter by challengeId because authors can have multiple solutions for different challenges

    return results.map(s => {
        if (s.isAnonymous) {
            return {
                ...s,
                authorId: null,
                author: {
                    id: null,
                    firstName: null,
                    lastName: null,
                    anonAlias: "Anonymous",
                    avatarUrl: null,
                }
            }
        }
        const { anonAlias, ...authorWithoutAlias } = s.author;
        return {
            ...s,
            author: authorWithoutAlias
        };
    });
}

export const getProsConsForSolution = async (solutionId: number) => {
    return db.query.solutionsProsCons.findMany({
        where: eq(solutionsProsCons.solutionId, solutionId),
    });
} 