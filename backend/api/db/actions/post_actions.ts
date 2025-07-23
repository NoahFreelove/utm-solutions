// DISCLAIMER: Select parts of this file were enhanced using Cursor with the gemini 2.5-pro model to make code more concise and clean it up.
// This file was edited, verified, and commented after AI usage to align with project requirements.
import {db} from "../index.js";
import {posts, postViews, reactions, postCategories, humanInterests, postDrafts, postFollows, challenges} from "../schema.js";
import {and, eq, inArray} from "drizzle-orm";
import {getPostById} from "../queries/post_queries.js";

enum PostType {
    IDEA = 'idea',
    CHALLENGE = 'challenge',
}

export enum ReactionType {
    UPVOTE = 'upvote',
    DOWNVOTE = 'downvote',
}

type Post = typeof posts.$inferSelect

// just delete a post
export const deletePost = async (postId: number): Promise<boolean> => {
    const deletedPosts: Post[] = await db.delete(posts)
        .where(eq(posts.id, postId)).returning();
    return deletedPosts.length > 0;
}

export const viewPost = async (postId: number, userId: number): Promise<boolean> => {
    const postRef: Post | null = await getPostById(postId);
    if (postRef === null || postRef.views === null) {
        return false; // Post does not exist
    }

    // Check if the post has already been viewed by the user
    const postViewExists = await db.select()
        .from(postViews)
        .where(and(eq(postViews.postId, postId), eq(postViews.userId, userId)))
        .limit(1);

    if (postViewExists.length === 0) {
        // If not, insert a new view record
        await db.insert(postViews).values({
            postId: postId,
            userId: userId,
            seenAt: new Date(),
        });

        // Increment the view count of the post
        await db.update(posts)
            .set({views: postRef.views + 1})
            .where(eq(posts.id, postId));
        return true; // Post viewed successfully
    }
    return false; // Post already viewed by the user - we dont re-record views
}

export const removeReaction = async (postId: number, userId: number): Promise<boolean> => {
    const postRef: Post | null = await getPostById(postId);
    if (postRef === null) {
        return false; // Post does not exist
    }
    return removeReactionPost(postRef, userId); // Call the helper function to remove the reaction
}

const removeReactionPost = async(postRef: Post, userId: number): Promise<boolean> => {
    if (postRef === null) {
        return false; // Post does not exist
    }
    const postId = postRef.id;
    // Check if the user has reacted to the post
    const existingReaction = await db.select()
        .from(reactions)
        .where(and(eq(reactions.postId, postId), eq(reactions.userId, userId)))
        .limit(1);
    if (existingReaction.length > 0) {
        // get reaction type
        const reactionType = existingReaction[0].kind;

        // If the user has reacted, delete the reaction
        await db.delete(reactions)
            .where(and(eq(reactions.postId, postId), eq(reactions.userId, userId)));

        // Update the post score based on the reaction type
        if (reactionType === ReactionType.UPVOTE) {
            await db.update(posts)
                .set({score: postRef.score - 1})
                .where(eq(posts.id, postId));
        } else if (reactionType === ReactionType.DOWNVOTE) {
            await db.update(posts)
                .set({score: postRef.score + 1})
                .where(eq(posts.id, postId));
        }
        // refresh the postRef score
        postRef.score = reactionType === ReactionType.UPVOTE ? postRef.score - 1 : postRef.score + 1;

        return true; // Reaction removed successfully
    }
    return false; // No reaction found to remove
}

export const reactToPost = async (postId: number, userId: number, voteType: ReactionType): Promise<boolean> => {
    const postRef: Post | null = await getPostById(postId);
    if (postRef === null) {
        console.log("Post does not exist");
        return false; // Post does not exist
    }

    // Check if the user has already reacted to the post
    const existingReaction = await db.select()
        .from(reactions)
        .where(and(eq(reactions.postId, postId), eq(reactions.userId, userId)))
        .limit(1);
    if (existingReaction.length > 0) {
        await removeReactionPost(postRef, userId); // Remove existing reaction
    }
    // Insert the new reaction
    await db.insert(reactions).values({
        postId: postId,
        userId: userId,
        kind: voteType,
        createdAt: new Date(),
    });
    // Update the post score based on the reaction type
    if (voteType === ReactionType.UPVOTE) {
        await db.update(posts)
            .set({score: postRef.score + 1})
            .where(eq(posts.id, postId));
    } else if (voteType === ReactionType.DOWNVOTE) {
        await db.update(posts)
            .set({score: postRef.score - 1})
            .where(eq(posts.id, postId));
    }
    return true; // Reaction added successfully
}

export const addAllCategoriesToPost = async (postId: number, categories: string[]): Promise<boolean> => {
    if (categories.length === 0) return true; // No categories to add, so return true

    categories = Array.from(new Set(categories)); // Remove duplicates
    // map category names to their IDs
    const categoryIds = await db.select({ id: humanInterests.id })
        .from(humanInterests)
        .where(inArray(humanInterests.name, categories));
    if (categoryIds.length !== categories.length) {
        console.log("One or more categories do not exist in the database.");
        return false; // One or more categories do not exist in the database
    }
    const categoriesToInsert = categoryIds.map(cat => ({
        postId: postId,
        categoryId: cat.id,
    }));
    await db.insert(postCategories).values(categoriesToInsert);
    return true; // All categories added successfully
}

export const createDraft = async (userId: number, title: string, body: string, postType: PostType): Promise<boolean> => {
    const existingDraft = await db.select()
        .from(postDrafts)
        .where(eq(postDrafts.authorId, userId))
        .limit(1);

    if (existingDraft.length > 0) {
        // If a draft already exists, update it
        await db.update(postDrafts)
            .set({
                title: title,
                bodyMd: body,
                type: postType,
            })
            .where(eq(postDrafts.authorId, userId));
    } else {
        // If no draft exists, create a new one
        await db.insert(postDrafts).values({
            authorId: userId,
            title: title,
            bodyMd: body,
            type: postType,
        });
    }
    return true; // Draft created or updated successfully
}
export const getDraft = async (userId: number): Promise<{ title: string, bodyMd: string, type: string } | null> => {
    const draft = await db.select()
        .from(postDrafts)
        .where(eq(postDrafts.authorId, userId))
        .limit(1);

    if (draft.length > 0) {
        return {
            title: draft[0].title,
            bodyMd: draft[0].bodyMd,
            type: draft[0].type,
        };
    }
    return null; // No draft found for the user
}

export const deleteDraft = async (userId: number): Promise<boolean> => {
    const deletedDrafts = await db.delete(postDrafts)
        .where(eq(postDrafts.authorId, userId)).returning();
    return deletedDrafts.length > 0; // Return true if a draft was deleted
}

export const followPostDb = async (userId: number, postId: number): Promise<boolean> => {
    const post = await getPostById(postId);
    if (!post) {
        return false;
    }

    const alreadyFollowing = await db.select().from(postFollows).where(
        and(
            eq(postFollows.userId, userId),
            eq(postFollows.postId, postId)
        )
    ).limit(1);

    if (alreadyFollowing.length > 0) {
        return true;
    }

    await db.insert(postFollows).values({userId, postId});
    return true;
}

export const unfollowPostDb = async (userId: number, postId: number): Promise<boolean> => {
    const result = await db.delete(postFollows).where(
        and(
            eq(postFollows.userId, userId),
            eq(postFollows.postId, postId)
        )
    );
    return (result.rowCount ?? 0) > 0;
}

export const getPostFollow = async (postId: number, userId: number): Promise<boolean> => {
    const alreadyFollowing = await db.select().from(postFollows).where(
        and(
            eq(postFollows.userId, userId),
            eq(postFollows.postId, postId)
        )
    ).limit(1);

    return alreadyFollowing.length > 0;
}

export const makeChallengeFeatured = async (
  postId: number,
): Promise<boolean> => {
  const post = await getPostById(postId);
  if (!post || post.type !== PostType.CHALLENGE) {
    return false;
  }

  try {
    await db.transaction(async (tx) => {
      // Unfeature the current featured challenge
      await tx.update(challenges)
        .set({ featured: false })
        .where(eq(challenges.featured, true));

      // Feature the selected challenge
      await tx.update(challenges)
        .set({ featured: true })
        .where(eq(challenges.postId, postId));
    });

    return true;
  } catch (error) {
    console.error("Failed to promote challenge to featured:", error);
    return false;
  }
};
