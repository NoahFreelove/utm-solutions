import {NextFunction, Request, Response} from "express";
import {
    CreatePostDto, CreatePostSchema, DraftCreateDto, DraftCreateSchema,
    PostChallengeResponseDto,
    PostChallengeUpdateDto, PostChallengeUpdateSchema,
    PostResponseDto,
    PostUpdateDto, PostUpdateSchema, ReactToPostDto, ReactToPostSchema
} from "../dto/post.dto.js"
import {UserProfileResponseDto} from "../dto/user.dto.js";
import {
    bulkRequestParams,
    BulkRequestParams, postBulkRequestParams, PostBulkRequestParams,
    enforceEitherSchema,
    enforceSchema,
    idRequestParams,
    IdRequestParams,
    tryParse
} from "../dto/common.dto.js";
import {
    doAllCategoriesExist,
    getAllPosts,
    getChallengeByPostId,
    getFollowedPosts, getInterestedPosts,
    getPostById,
    getPostCategories,
    getPostsFromFollowedUsers,
    getRecommendedPostIdsForUser,
    getFeaturedChallenge,
    getReactionForPost
} from "../db/queries/post_queries.js";
import { getSolutionsForChallenge } from "../db/queries/solution_queries.js";
import { getCommentCountByPostId } from "../db/queries/comment_queries.js";
import {posts, challenges, postCategories, NotificationType} from "../db/schema.js";
import {getUserById} from "../db/queries/user_queries.js";
import {db} from "../db/index.js";
import {eq} from "drizzle-orm";
import {
    addAllCategoriesToPost,
    reactToPost,
    ReactionType,
    removeReaction,
    createDraft, getDraft, deleteDraft,
    viewPost,
    followPostDb,
    unfollowPostDb,
    getPostFollow
} from "../db/actions/post_actions.js";
import { notifyUserPost, removeNotificationPost } from "./notifications_controller.js";
import { EnhanceAccessibilityRequestDTO, EnhanceAccessibilitySchema, EnhanceAccessibilityResponseDTO } from "../dto/post.dto.js";
import { getGptResponse } from "../services/openai_service.js";

type Post = typeof posts.$inferSelect
type Challenge = typeof challenges.$inferSelect;
type PostInsert = typeof posts.$inferInsert;
type ChallengeInsert = typeof challenges.$inferInsert;
/**
 * Posts are complex, they can be ideas or challenges.
 * Ideas are simple posts with a title and body.
 * Challenges require data from a whole other table and a different response type.
 * This function fills the post information based on the type of post.
 */
const fillPostInfo = async (post: Post): Promise<PostResponseDto | PostChallengeResponseDto | null> => {

    const author = post.authorId ? await getUserById(post.authorId) : null;
    let authorDto: UserProfileResponseDto;

    if (author === null) {
        authorDto = {
            id: -1,
            first_name: "Deleted",
            last_name: "User",
            avatarUrl: null,
        };
    } else {
        if (post.isAnonymous) {
            authorDto = {
                id: -1,
                first_name: "Anonymous",
                last_name: "",
                anonAlias: author.anonAlias,
                avatarUrl: null,
                adminLevel: author.adminLevel ?? 0
            };
        } else { // not anonymous
            authorDto = {
                id: author.id,
                first_name: author.first_name,
                last_name: author.last_name,
                avatarUrl: author.avatarUrl,
                adminLevel: author.adminLevel ?? 0
            };
        }
    }
    const postCats = await getPostCategories(post.id);
    const commentCount = await getCommentCountByPostId(post.id);


    if (post.type == "challenge") {
        const challenge: Challenge | null = await getChallengeByPostId(post.id);
        if (challenge === null) {
            return null
        }

        const solutions = await getSolutionsForChallenge(post.id);
        const solutionsDto = solutions.map(s => ({
            id: s.id,
            author: s.author,
            bodyMd: s.bodyMd,
            createdAt: s.createdAt.toISOString(),
            editedAt: s.editedAt?.toISOString() ?? null,
            isAnonymous: s.isAnonymous,
            prosCons: s.prosCons ?? [],
        }));

        const postChallengeResponse: PostChallengeResponseDto = {
            id: post.id,
            title: post.title,
            bodyMd: post.bodyMd,
            isAnonymous: post.isAnonymous,
            author: authorDto,
            createdAt: post.createdAt.toISOString(),
            updatedAt: post.updatedAt?.toISOString() || "",
            score: post.score,
            views: post.views,
            commentCount: commentCount,
            type: post.type,
            solutions: solutionsDto,
            acceptedSolutionId: challenge.acceptedSolutionId ?? undefined,
            featured: challenge.featured ?? false,
            categories: postCats
        }
        return postChallengeResponse;
    } else {
        const postResponse: PostResponseDto = {
            id: post.id,
            title: post.title,
            bodyMd: post.bodyMd,
            isAnonymous: post.isAnonymous,
            author: authorDto,
            createdAt: post.createdAt.toISOString(),
            updatedAt: post.updatedAt?.toISOString() || "",
            score: post.score,
            views: post.views,
            commentCount: commentCount,
            type: post.type,
            categories: postCats,
        };
        return postResponse;
    }
}


export const getPost = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const reqParams: IdRequestParams | null = tryParse<IdRequestParams>(idRequestParams, req.params, res);
        if (reqParams === null) {
            return;
        }
        const postId = reqParams.id;
        const post: Post | null = await getPostById(postId);
        if (post === null) {
            return res.status(404).json({
                success: false,
                message: 'Post not found',
            });
        }

        const postResponse: PostResponseDto | PostChallengeResponseDto | null = await fillPostInfo(post);
        if (postResponse === null) {
            return res.status(404).json({
                success: false,
                message: 'Post not found or challenge not found',
            });
        }
        return res.status(200).json({
            success: true,
            message: 'Post retrieved successfully',
            data: postResponse,
        });
    } catch (error) {
        next(error);
    }
}


export const getBulkPosts = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        // use bulk params
        const bulkParams: PostBulkRequestParams | null = tryParse<PostBulkRequestParams>(postBulkRequestParams, req.query, res);
        if (bulkParams === null) {
            return;
        }

        let posts: Post[];
        if (bulkParams.form === 'interests') {
            const userId = req.user.userId;
            posts = await getInterestedPosts(userId, bulkParams?.limit ?? 10, bulkParams?.skip ?? 0, bulkParams?.type ?? "any", bulkParams.interestSort);
        } else {
            // Ensure we only pass valid order values ("recent" | "top") to getAllPosts
            const order: "recent" | "top" = bulkParams.form === "top" ? "top" : "recent";
            posts = await getAllPosts(bulkParams?.limit ?? 10, bulkParams?.skip ?? 0, bulkParams?.type ?? "any", order);
        }
        
        // convert posts to PostResponseDto
        const postResponses = await Promise.all(posts.map(async (post) => {
            return await fillPostInfo(post);
        }));
        return res.status(200).json({
            success: true,
            message: 'Posts retrieved successfully',
            data: postResponses,
        });
        
    } catch (error) {
        next(error);
    }
}

// getFollowedPeoplePosts get posts from users that the current user follows sort by recent
export const getFollowedPeoplePosts = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const userId = req.user.userId;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized',
            });
        }
        const bulkParams: PostBulkRequestParams | null = tryParse<PostBulkRequestParams>(postBulkRequestParams, req.query, res);
        if (bulkParams === null) {
            return;
        }

        const order: "recent" | "top" = bulkParams.form === "top" ? "top" : "recent";
        const posts = await getPostsFromFollowedUsers(userId, bulkParams.limit, bulkParams.skip, order);
        const postResponses = await Promise.all(posts.map(async (post) => {
            return await fillPostInfo(post);
        }));
        return res.status(200).json({
            success: true,
            message: 'Posts retrieved successfully',
            data: postResponses,
        });
    } catch (error) {
        next(error);
    }
}


export const deletePost = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const reqParams: IdRequestParams | null = tryParse<IdRequestParams>(idRequestParams, req.params, res);
        if (reqParams === null) {
            return;
        }
        const postId = reqParams.id;
        const userId = req.user.userId; // 
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized',
            });
        }

        const post: Post | null = await getPostById(postId);
        if (post === null) {
            return res.status(404).json({
                success: false,
                message: 'Post not found',
            });
        }

        if (post.authorId !== userId && req.user.adminLevel === 0) {
            return res.status(403).json({
                success: false,
                message: 'Forbidden: You can only delete your own posts',
            });
        }

        // Delete the post
        const deleted = await db.delete(posts).where(eq(posts.id, postId)).returning();
        if (deleted.length === 0) {
            return res.status(500).json({
                success: false,
                message: 'Error deleting post',
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Post deleted successfully',
        });
    } catch (error) {
        next(error);
    }
}

export const createPost = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const authorId = req.user.userId;
        const postData: CreatePostDto | null = enforceSchema<CreatePostDto>(CreatePostSchema, req.body, res);
        // basic validation
        if (postData === null) {
            return;
        }

        // run everything in one transaction
        const createdPost = await db.transaction(async (tx) => {
            if (!await doAllCategoriesExist(postData.categories)) {
                throw new Error('One or more categories do not exist');
            }
            const [post] = await tx.insert(posts).values({
                title: postData.title,
                bodyMd: postData.bodyMd,
                authorId: authorId,
                isAnonymous: postData.isAnonymous || false,
                type: postData.type,
                createdAt: new Date(),
                updatedAt: new Date(),
                score: 0,
                views: 0,
            }).returning();
            if (!post) throw new Error('Error creating post');


            if (postData.type === 'challenge') {
                const [challenge] = await tx.insert(challenges).values({
                    postId: post.id,
                    acceptedSolutionId: null,
                    featured: false,
                }).returning();
                if (!challenge) throw new Error('Error creating challenge');
            }

            return post;
        });
        
        const addedCategories = await addAllCategoriesToPost(createdPost.id, postData.categories);
        if (!addedCategories) {
            return res.status(500). json({
                success: false,
                message: 'Error adding categories to post',
            });
        }

        // fill and send response
        const postResponse = await fillPostInfo(createdPost);
        return res.status(201).json({
            success: true,
            message: 'Post created successfully',
            data: postResponse,
        });
    } catch (error) {
        next(error);
    }
};

export const updatePost = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const reqParams: IdRequestParams | null = tryParse<IdRequestParams>(idRequestParams, req.params, res);
        if (reqParams === null) {
            return;
        }

        // we check challenge first, as it has more specific fields
        // if it fails, we check for idea
        const postUpdate: PostUpdateDto | PostChallengeUpdateDto | null = enforceEitherSchema<PostChallengeUpdateDto, PostUpdateDto>(PostChallengeUpdateSchema, PostUpdateSchema, req.body, res);
        if (postUpdate === null) {
            return;
        }

        const postId = reqParams.id;
        const userId = req.user.userId;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized',
            });
        }
        // get post
        const post: Post | null = await getPostById(postId);
        if (post === null) {
            return res.status(404).json({
                success: false,
                message: 'Post not found',
            });
        }

        if (post.authorId !== userId && req.user.adminLevel === 0) {
            return res.status(403).json({
                success: false,
                message: 'Forbidden: You can only delete your own posts',
            });
        }

        const updatedPost = await db.transaction(async (tx) => {

            // first ensure categories are valid
            if (postUpdate.categories && !await doAllCategoriesExist(postUpdate.categories)) {
                throw new Error('One or more categories do not exist');
            }

            const postUpdateData: any = {};
            if (postUpdate.title) postUpdateData.title = postUpdate.title;
            if (postUpdate.bodyMd) postUpdateData.bodyMd = postUpdate.bodyMd;
            if (postUpdate.isAnonymous !== undefined) postUpdateData.isAnonymous = postUpdate.isAnonymous;
            if(Object.keys(postUpdateData).length > 0) postUpdateData.updatedAt = new Date();


            let row: any = post;
            // update post content
            if (Object.keys(postUpdateData).length > 0) {
                 [row] = await tx.update(posts)
                    .set(postUpdateData)
                    .where(eq(posts.id, postId))
                    .returning();
                if (!row) throw new Error('Error updating post');
            }


            if (postUpdate.categories) {
                const oldCategories = await getPostCategories(postId);
                // clear old categories
                await tx.delete(postCategories).where(eq(postCategories.postId, postId));
                // add new categories
                // we union the old categories with the new ones to avoid duplicates
                const union = [...new Set([...oldCategories, ...(postUpdate.categories ?? [])])];
                const added = await addAllCategoriesToPost(postId, union);
                if (!added) throw new Error('Error updating categories');
            }


            // if it's a challenge post, update the challenge
            if (post.type == "challenge") {
                // ensure its PostChallengeUpdateDto
                const postChallenge = postUpdate as PostChallengeUpdateDto;

                const challengeUpdateData: any = {};
                if (postChallenge.acceptedSolutionId !== undefined) challengeUpdateData.acceptedSolutionId = postChallenge.acceptedSolutionId;
                if (postChallenge.featured !== undefined) challengeUpdateData.featured = postChallenge.featured;

                if (Object.keys(challengeUpdateData).length > 0) {
                    const [challengeRow] = await tx.update(challenges)
                        .set(challengeUpdateData)
                        .where(eq(challenges.postId, postId))
                        .returning();

                    if (!challengeRow) {
                        throw new Error('Error updating challenge');
                    }

                    row = {
                        ...row,
                        ...challengeRow
                    };
                }
            }
            return row;
        });

        const result = await fillPostInfo(updatedPost);
        return res.status(200).json({
            success: true,
            message: 'Post updated successfully',
            data: result,
        });
    } catch (error) {
        next(error);
    }
}


export const getMyReactionForPost = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const reqParams: IdRequestParams | null = tryParse<IdRequestParams>(idRequestParams, req.params, res);
        if (reqParams === null) {
            return;
        }
        const postId = reqParams.id;
        const userId = req.user.userId;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized',
            });
        }
        const reaction = await getReactionForPost(postId, userId);
        return res.status(200).json({
            success: true,
            message: 'Reaction retrieved successfully',
            data: reaction,
        });
    } catch (error) {   
        next(error);
    }
}

export const reactPost = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        // get id
        const reqParams: IdRequestParams | null = tryParse<IdRequestParams>(idRequestParams, req.params, res);
        if (reqParams === null) {
            return;
        }
        // enforce ReactToPostSchema
        const reactionData: ReactToPostDto | null = enforceSchema<ReactToPostDto>(ReactToPostSchema, req.body, res);
        if (reactionData === null) {
            return;
        }
        const postId = reqParams.id;
        const userId = req.user.userId;
        const reaction: ReactionType = (reactionData.reaction == "upvote" ? ReactionType.UPVOTE : ReactionType.DOWNVOTE);
        const result: boolean = await reactToPost(postId, userId, reaction);

        if (!result) {
            return res.status(500).json({
                success: false,
                message: 'Error reacting to post',
            });
        }

        // send the response so the client knows the reaction was successful
        // but don't wait for the notification to be created
        res.status(200).json({
            success: true,
            message: 'Post reacted successfully',
        });

        notifyUserPost(postId, userId, NotificationType.REACTION);
    } catch (error) {
        next(error);
    }
}

export const unreactPost = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        // get id
        const reqParams: IdRequestParams | null = tryParse<IdRequestParams>(idRequestParams, req.params, res);
        if (reqParams === null) {
            return;
        }
        const postId = reqParams.id;
        const userId = req.user.userId;

        const result: boolean = await removeReaction(postId, userId);

        if (!result) {
            return res.status(500).json({
                success: false,
                message: 'Error unreacting to post',
            });
        }
         
        res.status(200).json({
            success: true,
            message: 'Post unreacted successfully',
        });

        // silently remove the notification from the receipient id
        removeNotificationPost(postId, userId);
    } catch (error) {
        next(error);
    }
}

export const getMyFollowForPost = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const reqParams: IdRequestParams | null = tryParse<IdRequestParams>(idRequestParams, req.params, res);
        if (reqParams === null) {
            return;
        }
        const postId = reqParams.id;
        const userId = req.user.userId;

        const result: boolean = await getPostFollow(postId, userId);

        if (!result) {
            return res.status(200).json({
                success: true,
                data: false,
                message: 'Post not followed',
            });
        }
         
        res.status(200).json({
            success: true,
            data: true,
            message: 'Post follow retrieved successfully',
        });
    } catch (error) {
        next(error);
    }
}

export const followPost = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const reqParams: IdRequestParams | null = tryParse<IdRequestParams>(idRequestParams, req.params, res);
        if (reqParams === null) {
            return;
        }
        const postId = reqParams.id;
        const userId = req.user.userId;

        const result = await followPostDb(userId, postId);

        if (!result) {
            return res.status(500).json({
                success: false,
                message: 'Error following post',
            });
        }
         
        res.status(200).json({
            success: true,
            message: 'Post followed successfully',
        });
    } catch (error) {
        next(error);
    }
}

export const unfollowPost = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const reqParams: IdRequestParams | null = tryParse<IdRequestParams>(idRequestParams, req.params, res);
        if (reqParams === null) {
            return;
        }
        const postId = reqParams.id as number;
        const userId = req.user.userId as number;

        const result = await unfollowPostDb(userId, postId);
        if (!result) {
            
            return res.status(500).json({
                success: false,
                message: 'Error unfollowing post',
            });
        }
         
        res.status(200).json({
            success: true,
            message: 'Post unfollowed successfully',
        });
    } catch (error) {
        next(error);
    }
}

export const createDraftPost = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const draftData: DraftCreateDto | null = enforceSchema<DraftCreateDto>(DraftCreateSchema, req.body, res);
        if (draftData === null) {
            return;
        }

        enum PostType {
            IDEA = 'idea',
            CHALLENGE = 'challenge',
        }

        const authorId = req.user.userId;
        let postType: PostType = draftData.type == "challenge" ? PostType.CHALLENGE : PostType.IDEA;

        const result = await createDraft(authorId, draftData.title, draftData.bodyMd, postType)
        if (!result) {
            return res.status(500).json({
                success: false,
                message: 'Error creating draft post',
            });
        }
        return res.status(200).json({
            success: true,
            message: 'Draft post created successfully'
        });
    } catch (error) {
        next(error);
    }
}

export const getDraftPost = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const userId = req.user.userId;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized',
            });
        }
        const draft = await getDraft(userId);
        if (draft === null) {
            return res.status(404).json({
                success: false,
                message: 'No draft found',
            });
        }
        return res.status(200).json({
            success: true,
            message: 'Draft retrieved successfully',
            data: draft
        });
    } catch (error) {
        next(error);
    }
}

export const deleteDraftPost = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const userId = req.user.userId;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized',
            });
        }
        const result = await deleteDraft(userId);
        if (!result) {
            return res.status(500).json({
                success: false,
                message: 'Error deleting draft post',
            });
        }
        return res.status(200).json({
            success: true,
            message: 'Draft post deleted successfully',
        });
    } catch (error) {
        next(error);
    }
}

export const recommendPosts = async (req: Request, res: Response): Promise<any> => {
    const userId = req.user.userId;
    const { count = 10 } = req.query;
    const seenPostIds: number[] = req.body.seenPostIds || []; // Passed by frontend

    if (!userId) {
        return res.status(401).json({
            success: false,
            message: 'Unauthorized',
        });
    }

    try {
        const recommendedPostIds = await getRecommendedPostIdsForUser(userId, Number(count), seenPostIds);

        const posts: (PostResponseDto | PostChallengeResponseDto | null)[] = [];
        for (const postId of recommendedPostIds) {
            const post = await getPostById(postId);
            if (post) {
                const filled = await fillPostInfo(post);
                if (filled) posts.push(filled);
            }
        }

        return res.status(200).json({
            success: true,
            message: 'Recommended posts fetched successfully',
            data: posts,
        });

    } catch (err) {
        console.error("Error fetching recommendations:", err);
        return res.status(500).json({
            success: false,
            message: 'Error generating post recommendations',
        });
    }
};

export const getFeaturedChallengeRoute = async (req: Request, res: Response): Promise<any> => {
    try {
        const challenge = await getFeaturedChallenge();
        // get post info and merge with challenge
        const post = await getPostById(challenge.postId);
        if (post) {
            const postInfo = await fillPostInfo(post);

            // i dont care enough to type this properly
            const challengeResponse: any = {
                ...challenge,
                ...postInfo,
            }
            return res.status(200).json({
                success: true,
                message: "Featured challenge retrieved successfully",
                data: challengeResponse,
            });
        } else {
            return res.status(404).json({
                success: false,
                message: "Featured challenge not found",
            });
        }
    } catch (error) {
        return res.status(404).json({
            success: false,
            message: error instanceof Error ? error.message : "Unknown error",
        });
    }
};

export const logPostView = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const reqParams: IdRequestParams | null = tryParse<IdRequestParams>(idRequestParams, req.params, res);
        if (reqParams === null) {
            return;
        }
        const postId = reqParams.id;
        const userId = req.user.userId;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized',
            });
        }

        const viewed = await viewPost(postId, userId);
        if (viewed) {
            return res.status(200).json({
                success: true,
                message: 'Post view logged successfully',
            });
        } else {
            return res.status(200).json({
                success: false,
                message: 'Post already viewed or does not exist',
            });
        }
    } catch (error) {
        return res.status(200).json({
            success: false,
            message: 'Post already viewed or does not exist',
        });
    }
}

const createPrompt = (title: string, bodyMd: string): string => {
    return `
        You are a helpful assistant that rewrites user-generated posts to make them more accessible and inclusive.

        Given a post, which has a title and body, your goal is to:
        - Use plain, simple, and clear English
        - Reformat long or complex sentences to improve readability and flow
        - Remove any insensitive, offensive, or derogatory language
        - Remove any sentences with a tone that is not appropriate for a professional public forum
        - Preserve the original meaning and tone
        - Maintain proper Markdown formatting in the body.

        Important rules:
        - Do NOT add emojis, slang, or symbols
        - Do NOT add any new ideas or content that wasn't in the original
        - Do NOT include explanations or commentary in your response
        - Do NOT change the structure beyond what's necessary for clarity and accessibility
        - Only use the following Markdown formatting elements:
            - Paragraphs / New lines
            - **Bold**
            - <u>Underline</u>
            - [Links](https://example.com)
            - Ordered lists (1., 2., 3.)
            - Unordered lists (- or *)
        - The response should look exactly like the following format: Title:\n[Title]\n\nBody:\n[Body] 
        
        Below is the original post to be enhanced:
        ---

        Title:
        ${title}

        Body:
        ${bodyMd}
            `.trim();
};

export const enhanceWithAI = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const reqBody: EnhanceAccessibilityRequestDTO | null = enforceSchema<EnhanceAccessibilityRequestDTO>(EnhanceAccessibilitySchema, req.body, res);
        if (reqBody === null) {
            return;
        }
        
        const prompt = createPrompt(reqBody.title, reqBody.bodyMd);

        const rawResponse: string | null = await getGptResponse(prompt);

        if (!rawResponse) {
            return res.status(500).json({
                success: false,
                message: 'Error enhancing post with AI',
            });
        }
        const regex = /Title:\s*\n([\s\S]*?)\n\nBody:\s*\n([\s\S]*)/;

        const match = rawResponse.match(regex);

        if (match) {
            const title = match[1].trim();
            const bodyMd = match[2].trim();
            const response: EnhanceAccessibilityResponseDTO = {
                title,
                bodyMd,
            }
            return res.status(200).json({
                success: true,
                message: 'Post enhanced with AI successfully',
                data: response,
            });
        } else {
            const lenientRegex = /Title:\s*([\s\S]*?)(?=Body:|$)[\s\S]*Body:\s*([\s\S]*)/;
            const match = rawResponse.match(lenientRegex);
            if (match) {
                const title = match[1].trim();
                const bodyMd = match[2].trim();
                const response: EnhanceAccessibilityResponseDTO = {
                    title,
                    bodyMd,
                }
                return res.status(200).json({
                    success: true,
                    message: 'Post enhanced with AI successfully',
                    data: response,
                });
            }
        }
    } catch (error) {
        return res.status(200).json({
            success: false,
            message: 'Post enhanced with AI failed',
        });
    }
}
