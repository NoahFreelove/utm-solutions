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
    const solutionRows = await db.select({
        id: solutions.id,
        author: {
            id: author.id,
            first_name: author.first_name,
            last_name: author.last_name,
            anonAlias: author.anonAlias,
            avatarUrl: author.avatarUrl,
        },
        bodyMd: solutions.bodyMd,
        createdAt: solutions.createdAt,
        editedAt: solutions.editedAt,
        isAnonymous: solutions.isAnonymous,
    })
        .from(solutions)
        .innerJoin(author, eq(solutions.authorId, author.id))
        .where(eq(solutions.challengeId, challengeId));

    // Attach pro/cons to each solution in parallel
    const solutionsWithProsCons = await Promise.all(solutionRows.map(async (s) => {
        const prosCons = await getProsConsForSolution(s.id);

        // Apply anonymity transformations to author
        if (s.isAnonymous) {
            return {
                ...s,
                author: {
                    id: s.author.id,
                    first_name: null,
                    last_name: null,
                    anonAlias: "Anonymous",
                    avatarUrl: null,
                },
                prosCons,
            };
        }
        const { anonAlias, ...authorNoAlias } = s.author as any;
        return {
            ...s,
            author: authorNoAlias,
            prosCons,
        };
    }));

    return solutionsWithProsCons;
}

export const getProsConsForSolution = async (solutionId: number) => {
    const author = alias(users, "author");
    const rows = await db.select({
        id: solutionsProsCons.id,
        author: {
            id: author.id,
            first_name: author.first_name,
            last_name: author.last_name,
            anonAlias: author.anonAlias,
            avatarUrl: author.avatarUrl,
        },
        title: solutionsProsCons.title,
        bodyMd: solutionsProsCons.bodyMd,
        type: solutionsProsCons.type,
        isAnonymous: solutionsProsCons.isAnonymous,
    })
        .from(solutionsProsCons)
        .innerJoin(author, eq(solutionsProsCons.authorId, author.id))
        .where(eq(solutionsProsCons.solutionId, solutionId));

    return rows.map(p => {
        if (p.isAnonymous) {
            return {
                ...p,
                author: {
                    id: null,
                    first_name: null,
                    last_name: null,
                    anonAlias: "Anonymous",
                    avatarUrl: null,
                },
            };
        }
        const { anonAlias, ...authorNoAlias } = p.author as any;
        return {
            ...p,
            author: authorNoAlias,
        };
    });
} 