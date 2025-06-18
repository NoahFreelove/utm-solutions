import { db } from "../index.js";
import { postCategories, postCategoryOptions, posts, postViews, challenges } from "../schema.js";
import { and, eq, exists, notExists } from "drizzle-orm";
/**
 * Gets a post by ID. Will return null if post with the provided ID does not exist.
 */
export const getPostById = async (postId) => {
    const postData = await db.select()
        .from(posts)
        .where(eq(posts.id, postId));
    return postData?.[0] ?? null;
};
/**
 * Get all posts by a user ID. Will return an empty array if no posts exist for the user.
 */
export const getPostsByUserId = async (userId) => {
    return db.select()
        .from(posts)
        .where(eq(posts.authorId, userId));
};
/**
 * Get posts by category. Will return an empty array if no posts exist for the category.
 */
export const getPostsByCategory = async (category, limit = 10, skip = 0) => {
    const postsData = await db.select()
        .from(posts)
        .innerJoin(postCategories, eq(posts.id, postCategories.postId))
        .innerJoin(postCategoryOptions, eq(postCategories.categoryId, postCategoryOptions.id))
        .where(eq(postCategoryOptions.name, category))
        .limit(limit)
        .offset(skip);
    // Map the results to Post type
    return postsData.map(post => ({
        ...post,
        categories: post.categories ? post.categories.split(',') : [],
    }));
};
/**
 * Get all posts. Will return an empty array if no posts exist.
 */
export const getAllPosts = async (limit = 10, skip = 0) => {
    return db.select()
        .from(posts)
        .limit(limit)
        .offset(skip);
};
/**
 * Get posts the user hasnt viewed yet.
 */
export const getUnviewedPostsByUserId = async (userId, limit = 10, skip = 0) => {
    const postsData = await db.select()
        .from(posts)
        .where(and(eq(posts.authorId, userId), notExists(db.select()
        .from(postViews)
        .where(and(eq(postViews.postId, posts.id), eq(postViews.userId, userId))))))
        .limit(limit)
        .offset(skip);
    return postsData;
};
/**
 * Get posts the user has viewed.
 */
export const getViewedPostsByUserId = async (userId, limit = 10, skip = 0) => {
    return db.select()
        .from(posts)
        .where(and(eq(posts.authorId, userId), exists(db.select()
        .from(postViews)
        .where(and(eq(postViews.postId, posts.id), eq(postViews.userId, userId))))))
        .limit(limit)
        .offset(skip);
};
// get challenge by post id
export const getChallengeByPostId = async (postId) => {
    const challengeData = await db.select()
        .from(challenges)
        .where(eq(challenges.postId, postId));
    return challengeData?.[0] ?? null;
};
export const getPostCategories = async (postId) => {
    // post categories refer to another table that has the name of the category
    const postCats = await db.select()
        .from(postCategories)
        .innerJoin(postCategoryOptions, eq(postCategories.categoryId, postCategoryOptions.id))
        .where(eq(postCategories.postId, postId));
    return postCats.map(cat => cat.post_category_options.name);
};
//returns a featured challenge
export const getFeaturedChallenge = async () => {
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
