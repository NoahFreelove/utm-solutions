import {db} from "../index.js";
import {posts, postViews, reactions, reactionType, challenges} from "../schema.js";
import {
    PostResponseDto,
    PostUpdateDto,
    CreatePostDto,
    PostResponseSchema,
    PostChallengeUpdateDto, PostChallengeResponseSchema, PostChallengeResponseDto
} from "../../dto/post.dto.js";
import {and, eq} from "drizzle-orm";
import {getPostById} from "../queries/post_queries.js";
import {getUserById} from "../queries/user_queries.js";

enum PostType {
    IDEA = 'idea',
    CHALLENGE = 'challenge',
}

enum ReactionType {
    UPVOTE = 'upvote',
    DOWNVOTE = 'downvote',
}

type Post = typeof posts.$inferSelect

// Update an existing post
export const updatePostAction = async (postData: PostUpdateDto, authorId: number): Promise<PostResponseDto | null> => {
    // only set fields that are provided in postData
    const postRef: Post | null = await getPostById(postData.id);
    if (postRef === null || postRef.authorId !== authorId) {
        console.log(`Post with ID ${postData.id} does not exist or user with ID ${authorId} is not the author.`);
        return null; // Post does not exist or user is not the author
    }
    const updatedAt = new Date();
    const updatedPost: Post = {
        ...postRef,
        title: postData.title ?? postRef.title,
        bodyMd: postData.bodyMd ?? postRef.bodyMd,
        isAnonymous: postData.isAnonymous ?? postRef.isAnonymous,
        updatedAt: updatedAt,
    };
    const [result] = await db.update(posts)
        .set(updatedPost)
        .where(eq(posts.id, postData.id))
        .returning();
    if (!result) {
        console.log(`Failed to update post with ID ${postData.id}.`);
        return null; // Post update failed
    }
    const fullPost = await getPostById(postData.id)
    if (!fullPost) return null
    const author = await getUserById(authorId)
    const payload = {
        ...fullPost,
        createdAt: fullPost.createdAt.toISOString(),
        updatedAt: updatedAt.toISOString(),
        authorName: author ? `${author.first_name} ${author.last_name}` : "Unknown",
    }
    return PostResponseSchema.parse(payload)
}

export const updateChallengePost = async (postData: PostChallengeUpdateDto, authorId: number): Promise<PostChallengeResponseDto | null> => {
    // update post first then challenge
    const postRef: Post | null = await getPostById(postData.id);
    if (postRef === null || postRef.authorId !== authorId) {
        console.log(`Post with ID ${postData.id} does not exist or user with ID ${authorId} is not the author.`);
        return null; // Post does not exist or user is not the author
    }
    const updatedAt = new Date();
    const updatedPost: Post = {
        ...postRef,
        title: postData.title ?? postRef.title,
        bodyMd: postData.bodyMd ?? postRef.bodyMd,
        isAnonymous: postData.isAnonymous ?? postRef.isAnonymous,
        updatedAt: updatedAt,
    };
    const [result] = await db.update(posts)
        .set(updatedPost)
        .where(eq(posts.id, postData.id))
        .returning();
    if (!result) {
        console.log(`Failed to update post with ID ${postData.id}.`);
        return null; // Post update failed
    }
    // Now update the challenge
    const challengeUpdate = {
        status: postData.status ?? 'not_started',
        acceptedSolutionId: postData.acceptedSolutionId ?? null,
        featured: postData.featured ?? false,
    };
    const [challengeResult] = await db.update(challenges)
        .set(challengeUpdate)
        .where(eq(challenges.postId, postData.id))
        .returning();
    if (!challengeResult) {
        console.log(`Failed to update challenge for post with ID ${postData.id}.`);
        return null; // Challenge update failed
    }
    const fullPost = await getPostById(postData.id)
    if (!fullPost) return null

    const author = await getUserById(authorId)
    const payload = {
        ...fullPost,
        createdAt: fullPost.createdAt.toISOString(),
        updatedAt: updatedAt.toISOString(),
        authorName: author ? `${author.first_name} ${author.last_name}` : "Unknown",
        status: challengeResult.status,
        acceptedSolutionId: challengeResult.acceptedSolutionId ?? undefined,
        featured: challengeResult.featured,
    }

    return PostChallengeResponseSchema.parse(payload)
}

// Delete a post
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
    return false; // Post already viewed by the user
}

export const removeReaction = async (postId: number, userId: number): Promise<boolean> => {
    const postRef: Post | null = await getPostById(postId);
    if (postRef === null) {
        return false; // Post does not exist
    }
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
        return true; // Reaction removed successfully
    }
    return false; // No reaction found to remove
}

export const reactToPost = async (postId: number, userId: number, voteType: ReactionType): Promise<boolean> => {
    const postRef: Post | null = await getPostById(postId);
    if (postRef === null) {
        return false; // Post does not exist
    }
    // Check if the user has already reacted to the post
    const existingReaction = await db.select()
        .from(reactions)
        .where(and(eq(reactions.postId, postId), eq(reactions.userId, userId)))
        .limit(1);
    if (existingReaction.length > 0) {
        await removeReaction(postId, userId); // Remove existing reaction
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