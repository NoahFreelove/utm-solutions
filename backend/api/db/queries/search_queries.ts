import { db } from "../index.js";
import { posts, users, projects, teams } from "../schema.js";
import { alias } from "drizzle-orm/pg-core";
import { ilike, or, and, eq, desc } from "drizzle-orm";

// Helper to wrap the search term in %...% for ILIKE comparisons
const makePattern = (query: string) => `%${query}%`;

/**
 * Search posts (ideas & challenges) by title or author name.
 */
export const searchIdeasAndChallenges = async (query: string, limit = 10, skip = 0) => {
    const pattern = makePattern(query);
    const author = alias(users, "author");

    const results = await db.select({
        id: posts.id,
        title: posts.title,
        type: posts.type,
        isAnonymous: posts.isAnonymous,
        author: {
            id: author.id,
            first_name: author.first_name,
            last_name: author.last_name,
            anonAlias: author.anonAlias,
            avatarUrl: author.avatarUrl,
        },
    })
    .from(posts)
    .innerJoin(author, eq(posts.authorId, author.id))
    .where(
        and(
            // Restrict to ideas & challenges only
            or(eq(posts.type, "idea"), eq(posts.type, "challenge")),
            // Match either by title (always) OR by author name only when the post is NOT anonymous
            or(
                ilike(posts.title, pattern),
                and(
                    eq(posts.isAnonymous, false),
                    or(
                        ilike(author.first_name, pattern),
                        ilike(author.last_name, pattern)
                    )
                )
            )
        )
    )
    .orderBy(desc(posts.createdAt))
    .limit(limit)
    .offset(skip);

    // Hide author details for anonymous posts
    return results.map((r) => {
        if (r.isAnonymous) {
            return {
                id: r.id,
                title: r.title,
                type: r.type,
                author: {
                    id: null,
                    first_name: null,
                    last_name: null,
                    anonAlias: "Anonymous",
                    avatarUrl: null,
                },
            };
        }
        const { isAnonymous, ...rest } = r;
        return rest as Omit<typeof r, "isAnonymous">;
    });
};

/**
 * Search projects by project title or team creator's name.
 */
export const searchProjects = async (query: string, limit = 10, skip = 0) => {
    const pattern = makePattern(query);
    const t = alias(teams, "t");
    const u = alias(users, "u");

    const results = await db.select({
        id: projects.id,
        name: projects.name,
        description: projects.description,
        stage: projects.stage,
        author: {
            id: u.id,
            first_name: u.first_name,
            last_name: u.last_name,
            avatarUrl: u.avatarUrl,
        },
    })
    .from(projects)
    .leftJoin(t, eq(projects.teamId, t.id))
    .leftJoin(u, eq(t.createdBy, u.id))
    .where(
        or(
            ilike(projects.name, pattern),
            ilike(u.first_name, pattern),
            ilike(u.last_name, pattern)
        )
    )
    .orderBy(desc(projects.updatedAt))
    .limit(limit)
    .offset(skip);

    return results;
};

/**
 * Search people by first or last name.
 */
export const searchPeople = async (query: string, limit = 10, skip = 0) => {
    const pattern = makePattern(query);

    return db.select({
        id: users.id,
        first_name: users.first_name,
        last_name: users.last_name,
        anonAlias: users.anonAlias,
        avatarUrl: users.avatarUrl,
    })
    .from(users)
    .where(
        or(
            ilike(users.first_name, pattern),
            ilike(users.last_name, pattern)
        )
    )
    .orderBy(desc(users.createdAt))
    .limit(limit)
    .offset(skip);
}; 