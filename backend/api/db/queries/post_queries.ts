// DISCLAIMER: Select parts of this file were enhanced using Cursor with the gemini 2.5-pro model to make code more concise and clean it up.
// This file was edited, verified, and commented after AI usage to align with project requirements.

import { ReactionType } from "../actions/post_actions.js";
import {db} from "../index.js";
import {
    postCategories,
    humanInterests,
    posts,
    postViews,
    challenges,
    solutions,
    postFollows,
    users,
    userFollows,
    reactions,
    comments, userInterests
} from "../schema.js";
import {and, eq, exists, notExists, count, sql, notInArray, inArray, desc, ilike, asc, isNull} from "drizzle-orm";
import { alias } from 'drizzle-orm/pg-core';


export type PostWithAuthorAndVotes = {
    id: number;
    author: {
        id: number;
        first_name: string | null;
        last_name: string | null;
        avatarUrl: string | null;
    } | null;
    title: string;
    bodyMd: string;
    isAnonymous: boolean;
    type: "any" | "idea" | "challenge";
    createdAt: Date;
    updatedAt: Date | null;
    views: number;
    score: number;
    commentCount: number;
};


type Post = typeof posts.$inferSelect
type PostCategory = typeof postCategories.$inferSelect;
type PostCategoryOption = typeof humanInterests.$inferSelect;
type PostView = typeof postViews.$inferSelect;

type Challenge = typeof challenges.$inferSelect;


/**
 * Gets a post by ID. Will return null if post with the provided ID does not exist.
 */
export const getPostById = async (postId: number): Promise<Post | null> => {
    const postData: Post[] = await db.select()
        .from(posts)
        .where(eq(posts.id, postId));
    return postData?.[0] ?? null;
}

/**
 * Get all posts by a user ID. Will return an empty array if no posts exist for the user.
 */
export const getPostsByUserId = async (userId: number): Promise<Post[]> => {
    return db.select()
        .from(posts)
        .where(eq(posts.authorId, userId));
}

/**
 * Get posts by category. Will return an empty array if no posts exist for the category.
 */
export const getPostsByCategory = async (category: string, limit: number = 10, skip: number = 0): Promise<Post[]> => {
    const postsData: any[] = await db.select()
        .from(posts)
        .innerJoin(postCategories, eq(posts.id, postCategories.postId))
        .innerJoin(humanInterests, eq(postCategories.categoryId, humanInterests.id))
        .where(eq(humanInterests.name, category))
        .limit(limit)
        .offset(skip);
    // Map the results to Post type
    return postsData.map(post => ({
        ...post,
        categories: post.categories ? post.categories.split(',') : [],
    })) as Post[];
}

/**
 * Get all posts. Will return an empty array if no posts exist.
 */
export const getAllPosts = async (limit: number = 10, skip: number = 0, type: "any"| "idea"| "challenge", order: "recent" | "top"): Promise<Post[]> => {
    if (type !== "any") {
        return db.select()
            .from(posts)
            .where(eq(posts.type, type))
            .limit(limit)
            .offset(skip)
        // reverse the order
            .orderBy(order === "recent" ? sql`created_at DESC` : sql`score DESC`);
    }
    return db.select()
        .from(posts)
        .limit(limit)
        .offset(skip)
        // reverse the order
        .orderBy(order === "recent" ? sql`created_at DESC` : sql`score DESC`);

}

export const getInterestedPosts = async (userId: number, limit: number = 10, skip: number = 0, type: "any" | "idea" | "challenge", order: "recent" | "top" = "recent"): Promise<Post[]> => {

    const userInterestIdsQuery = db.select({interestId: userInterests.interestId})
        .from(userInterests)
        .where(eq(userInterests.userId, userId));

    const conditions = [
        inArray(postCategories.categoryId, userInterestIdsQuery)
    ];

    if (type !== "any") {
        conditions.push(eq(posts.type, type));
    }

    const interestedPostsQuery = db.selectDistinct({post: posts})
        .from(posts)
        .innerJoin(postCategories, eq(posts.id, postCategories.postId))
        .where(and(...conditions));

    const orderByCondition = order === 'recent' ? desc(posts.createdAt) : desc(posts.score);

    const interestedPosts = await interestedPostsQuery
        .limit(limit)
        .offset(skip)
        .orderBy(orderByCondition);

    return interestedPosts.map(p => p.post);
}


/**
 * Get posts the user hasnt viewed yet.
 */
export const getUnviewedPostsByUserId = async (userId: number, limit: number = 10, skip: number = 0): Promise<Post[]> => {
    const postsData: Post[] = await db.select()
        .from(posts)
        .where(and(eq(posts.authorId, userId)
            , notExists(
                db.select()
                    .from(postViews)
                    .where(and(eq(postViews.postId, posts.id),
                        eq(postViews.userId, userId)))
            )))
        .limit(limit)
        .offset(skip);
    return postsData;
}
/**
 * Get posts the user has viewed.
 */
export const getViewedPostsByUserId = async (userId: number, limit: number = 10, skip: number = 0): Promise<Post[]> => {
    return db.select()
        .from(posts)
        .where(and(eq(posts.authorId, userId)
            , exists(
                db.select()
                    .from(postViews)
                    .where(and(eq(postViews.postId, posts.id),
                        eq(postViews.userId, userId)))
            )))
        .limit(limit)
        .offset(skip);
}


// get challenge by post id
export const getChallengeByPostId = async (postId: number): Promise<Challenge | null> => {
    const challengeData: Challenge[] = await db.select()
        .from(challenges)
        .where(eq(challenges.postId, postId));
    return challengeData?.[0] ?? null;
}

export const getPostCategories = async (postId: number): Promise<string[]> => {
    // post categories refer to another table that has the name of the category
    const postCats = await db.select()
        .from(postCategories)
        .innerJoin(humanInterests, eq(postCategories.categoryId, humanInterests.id))
        .where(eq(postCategories.postId, postId));
    return postCats.map(cat => cat.human_interests.name);
}

export const doAllCategoriesExist = async (categories: string[]): Promise<boolean> => {
    if (categories.length === 0) return true; // No categories to check, so they all exist by default
    const existingCategories = await db.select()
        .from(humanInterests)
        .where(inArray(humanInterests.name, categories));

    return existingCategories.length === categories.length;
}

export const getSolutionCountByChallengeId = async (challengeId: number): Promise<number> => {
    const result = await db.select({
        count: count(solutions.id)
    }).from(solutions).where(eq(solutions.challengeId, challengeId));
    return result[0].count;
}


export const getUserInterestCategoryIds = async (userId: number): Promise<number[]> => {
    // This is a placeholder function for now
    return [1, 2, 3, 4];
};

//Returns the IDs of posts that are recommended to a user

export const getRecommendedPostIdsForUser = async (
    userId: number,
    count: number,
    seenPostIds: number[]
): Promise<number[]> => {

    const interestedCategories = await getUserInterestCategoryIds(userId);

    const recommended = await db
        .select()
        .from(posts)
        .where(
            and(
                notInArray(posts.id, seenPostIds),
                inArray(posts.id, db
                    .select({ postId: postCategories.postId })
                    .from(postCategories)
                    .where(inArray(postCategories.categoryId, interestedCategories)))
            )
        )
        .orderBy(desc(posts.createdAt))
        .limit(count);

    return recommended.map(p => p.id);
}
export const isFollowingPost = async (userId: number, postId: number): Promise<boolean> => {
    const result = await db.select()
        .from(postFollows)
        .where(and(eq(postFollows.userId, userId), eq(postFollows.postId, postId)))
        .limit(1);
    return result.length > 0;
};

export const getFollowedPosts = async (userId: number, limit: number = 10, skip: number = 0): Promise<Post[]> => {
    const result = await db.select()
        .from(posts)
        .innerJoin(postFollows, eq(posts.id, postFollows.postId))
        .where(eq(postFollows.userId, userId))
        .limit(limit)
        .offset(skip)
        .orderBy(sql`posts.created_at DESC`); // Order by creation date, most recent first
    return result.map(r => r.posts);
};

export const getPostsFromFollowedUsers = async (userId: number, limit: number = 10, skip: number = 0, order: "recent" | "top"): Promise<Post[]> => {
    // follows where followerId = userId and then use the followee id to get their posts. use userFollows table and posts table
    const orderByCondition = order === 'recent' ? sql`posts.created_at DESC` : sql`posts.score DESC`;

    const result = await db.select()
        .from(posts)
        .innerJoin(userFollows, eq(posts.authorId, userFollows.followeeId))
        .where(eq(userFollows.followerId, userId))
        .orderBy(orderByCondition)
        .limit(limit)
        .offset(skip);

    return result.map((r) => r.posts);
};

export const getPostFollowers = async (postId: number): Promise<{id: number, email: string, first_name: string | null, last_name: string | null}[]> => {
    const followers = await db.select({
        id: users.id,
        email: users.email,
        first_name: users.first_name,
        last_name: users.last_name,
    })
    .from(users)
    .innerJoin(postFollows, eq(users.id, postFollows.userId))
    .where(eq(postFollows.postId, postId));

    return followers;

};
//returns a featured challenge
export const getFeaturedChallenge = async (): Promise<Challenge> => {
    const result = await db
        .select()
        .from(challenges)
        .where(eq(challenges.featured, true))
        .limit(1);

    if (result.length === 0) {
        throw new Error("No featured challenge found");
    }

    return result[0];
};

export const getReactionForPost = async (postId: number, userId: number): Promise<any> => {
    const result = await db.select()
        .from(reactions)
        .where(and(eq(reactions.postId, postId), eq(reactions.userId, userId)));
    return result[0] ?? null;
};

export const getPostsByAuthorId = async (authorId: number): Promise<PostWithAuthorAndVotes[]> => {
    const postReactionsCount = db.$with('pr').as(
        db.select({
            postId: reactions.postId,
            upvotes: sql<number>`SUM(CASE WHEN ${reactions.kind} = 'upvote' THEN 1 ELSE 0 END)`.as('upvotes'),
            downvotes: sql<number>`SUM(CASE WHEN ${reactions.kind} = 'downvote' THEN 1 ELSE 0 END)`.as('downvotes')
        })
        .from(reactions)
        .groupBy(reactions.postId)
    );

    const commentsCount = db.$with('cc').as(
        db.select({
            postId: comments.postId,
            commentCount: count(comments.id).as('commentCount')
        })
        .from(comments)
        .where(isNull(comments.deletedAt))
        .groupBy(comments.postId)
    );
    
    const postsList = await db.with(postReactionsCount, commentsCount).select({
        id: posts.id,
        author: {
            id: users.id,
            first_name: users.first_name,
            last_name: users.last_name,
            avatarUrl: users.avatarUrl,
        },
        title: posts.title,
        bodyMd: posts.bodyMd,
        isAnonymous: posts.isAnonymous,
        type: posts.type,
        createdAt: posts.createdAt,
        updatedAt: posts.updatedAt,
        views: posts.views,
        upvotes: sql<number>`COALESCE(pr."upvotes", 0)::int`,
        downvotes: sql<number>`COALESCE(pr."downvotes", 0)::int`,
        commentCount: sql<number>`COALESCE(cc."commentCount", 0)::int`,
    })
    .from(posts)
    .where(and(eq(posts.authorId, authorId), eq(posts.isAnonymous, false)))
    .leftJoin(users, eq(posts.authorId, users.id))
    .leftJoin(postReactionsCount, eq(posts.id, postReactionsCount.postId))
    .leftJoin(commentsCount, eq(posts.id, commentsCount.postId))
    .orderBy(desc(posts.createdAt));

    return postsList.map(p => ({ ...p, score: p.upvotes - p.downvotes }));
}