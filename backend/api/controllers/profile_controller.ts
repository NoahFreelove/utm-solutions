/**
 * @file profile_controller.ts
 * @description Controller for handling user profile routes including viewing, updating, and managing
 * user profiles. This controller interacts with the database to perform operations related to user profiles,
 * followers/following, user attributes, interests, profile pictures, posts, and projects.
 */

import {NextFunction, Request, Response} from "express";
import {
    getUserById,
    getUserAttributes,
    getFollowerCount,
    getFollowingCount,
    isFollowing,
    getOwnedProfilePicture,
    getUserInterests,
    getFollowers,
    getFollowing
} from "../db/queries/user_queries.js";
import {
    followUser,
    unfollowUser,
    setUserAttributes,
    updateUserAction,
    deleteOwnedProfilePicture,
    setOwnedProfilePicture,
    setUserInterests
} from "../db/actions/user_actions.js";
import {IdRequestParams, idRequestParams, tryParse, enforceSchema} from "../dto/common.dto.js";
import {
    UserProfileResponseDto,
    UpdateUserAttributesDto,
    UpdateUserAttributesSchema,
    UserProfileSchema, UpdateUserProfileSchema, UpdateUserProfileDto,
    UpdateUserInterestsDto,
    UpdateUserInterestsSchema
} from "../dto/user.dto.js";
import {deleteFromCloudinary, uploadToCloudinary} from "../utils/cloudinary.js";
import {humanInterests, users, humanAttributes} from "../db/schema.js";
import { db } from "../db/index.js";
import {
    getPostsByAuthorId
} from "../db/queries/post_queries.js";
import {
    getProjectsByUserId
} from "../db/queries/project_queries.js";
import {eq} from "drizzle-orm";

/**
 * @typedef {typeof users.$inferSelect} User
 * @description Represents a user entity from the database schema
 */
type User = typeof users.$inferSelect;

/**
 * @function getUserProfile
 * @description Retrieves a user profile by their ID, including attributes, interests, follower counts,
 * and following status relative to the current authenticated user.
 * 
 * @route GET /api/profile/:id
 * @access Private - Only for authenticated users
 * 
 * @param {Request} req - Express request object with user ID in params
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with user profile data
 */
export const getUserProfile = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const {id} = req.params;
        const userId = parseInt(id, 10);
        const currentUserId = req.user.userId;

        const user: User | null = await getUserById(userId);
        if (user === null) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        const attributes = await getUserAttributes(userId);
        const interests = await getUserInterests(userId);
        const followersCount = await getFollowerCount(userId);
        const followingCount = await getFollowingCount(userId);
        const isFollowingUser = currentUserId ? await isFollowing(currentUserId, userId) : false;


        const userProfile: UserProfileResponseDto = {
            id: user.id,
            email: user.email,
            first_name: user.first_name,
            last_name: user.last_name,
            avatarUrl: user.avatarUrl,
            attributes: attributes,
            interests: interests,
            language: user.language ?? undefined,
            region: user.region ?? undefined,
            followersCount: followersCount,
            followingCount: followingCount,
            isFollowing: isFollowingUser,
        }

        return res.status(200).json({
            success: true,
            data: userProfile,
        });

    } catch (error) {
        next(error);
    }
}

/**
 * @function getProfile
 * @description Retrieves the profile of the currently authenticated user.
 * 
 * @route GET /api/profile/me
 * @access Private - Requires authentication
 * 
 * @param {Request} req - Express request object with authenticated user information
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with user profile data
 */
export const getProfile = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const userId = req.user.userId;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }
        const user = await getUserById(userId);
        if (user === null) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        return res.status(200).json({
            success: true,
            data: user,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * @function follow
 * @description Allows the authenticated user to follow another user by their ID.
 * 
 * @route POST /api/profile/follow/:id
 * @access Private - Requires authentication
 * 
 * @param {Request} req - Express request object with target user ID in params
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response indicating success or failure of the follow action
 */
export const follow = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const reqParams = tryParse<IdRequestParams>(idRequestParams, req.params, res);
        if (!reqParams) return;

        const followerId = req.user.userId;
        const followeeId = reqParams.id;

        const success = await followUser(followerId, followeeId);
        if (success) {
            return res.status(200).json({
                success: true,
                message: "User followed successfully"
            });
        } else {
            return res.status(400).json({
                success: false,
                message: "User already followed or invalid operation"
            });
        }
    } catch (error) {
        next(error);
    }
}

/**
 * @function unfollow
 * @description Allows the authenticated user to unfollow another user they are currently following.
 * 
 * @route DELETE /api/profile/unfollow/:id
 * @access Private - Requires authentication
 * 
 * @param {Request} req - Express request object with target user ID in params
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response indicating success or failure of the unfollow action
 */
export const unfollow = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const reqParams = tryParse<IdRequestParams>(idRequestParams, req.params, res);
        if (!reqParams) return;

        const followerId = req.user.userId;
        const followeeId = reqParams.id;

        const success = await unfollowUser(followerId, followeeId);
        if (success) {
            return res.status(200).json({
                success: true,
                message: "User unfollowed successfully"
            });
        } else {
            return res.status(400).json({
                success: false,
                message: "User not followed or invalid operation"
            });
        }
    } catch (error) {
        next(error);
    }
}

/**
 * @function updateAttributesHandler
 * @description Updates the attributes of the authenticated user. This is a legacy handler that
 * delegates to updateUserAttributes.
 * 
 * @route PUT /api/profile/attributes
 * @access Private - Requires authentication
 * 
 * @param {Request} req - Express request object with attribute data in the body
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response indicating success or failure of the attribute update
 */
export const updateAttributesHandler = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const data = enforceSchema<UpdateUserAttributesDto>(UpdateUserAttributesSchema, req.body, res);
        if (!data) return;

        const userId = req.user.userId;
        if (!userId) return res.status(401).json({success: false, message: "Unauthorized"});
        await setUserAttributes(userId, data.attributes);
        return res.status(200).json({success: true, message: "Attributes updated successfully"});
    } catch (error: any) {
        next(error);
    }
};

/**
 * @function uploadProfilePicture
 * @description Uploads a new profile picture for the authenticated user to Cloudinary.
 * The image is stored in Cloudinary and the URL is saved to the user's profile.
 * 
 * @route POST /api/profile/upload-profile-picture
 * @access Private - Requires authentication
 * 
 * @param {Request} req - Express request object with image data in the body
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with the uploaded image URL
 */
export const uploadProfilePicture = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const userId = req.user.userId;
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded.',
            });
        }

        const currentPicture = await getOwnedProfilePicture(userId);
        if (currentPicture) {
            await deleteFromCloudinary(currentPicture.cloudinaryPublicId);
        }

        const result = await uploadToCloudinary(req.file.buffer, {
            folder: 'profile_pictures',
            public_id: `user_${userId}`,
            overwrite: true,
        });
        await setOwnedProfilePicture(userId, result.public_id);
        // Update the user's avatar URL in the database
        await updateUserAction(userId, {avatarUrl: result.secure_url});

        return res.status(201).json({
            success: true,
            message: 'Profile picture uploaded successfully.',
            data: {
                url: result.secure_url,
            }
        });
    } catch (error) {
        next(error);
    }
}

/**
 * @function deleteProfilePicture
 * @description Deletes the current profile picture of the authenticated user from Cloudinary
 * and removes the reference from the user's profile.
 * 
 * @route DELETE /api/profile/delete-profile-picture
 * @access Private - Requires authentication
 * 
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response indicating success of the deletion
 */
export const deleteProfilePicture = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const userId = req.user.id;
        if (!userId) {
            return res.status(401).json({success: false, message: "Unauthorized"});
        }

        const existingPicture = await getOwnedProfilePicture(userId);
        if (existingPicture) {
            await deleteFromCloudinary(existingPicture.cloudinaryPublicId);
            await deleteOwnedProfilePicture(userId);
            await updateUserAction(userId, {avatarUrl: null});
            return res.status(200).json({success: true, message: "Profile picture deleted successfully"});
        } else {
            // If they don't own the picture, just remove the URL
            await updateUserAction(userId, {avatarUrl: null});
            return res.status(200).json({success: true, message: "Profile picture URL removed"});
        }
    } catch (error) {
        next(error);
    }
}


/**
 * @function updateUserAttributes
 * @description Updates the custom attributes of the authenticated user's profile.
 * 
 * @route PUT /api/profile/attributes
 * @access Private - Requires authentication
 * 
 * @param {Request} req - Express request object with attribute data in the body
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response indicating success of the attribute update
 */
export const updateUserAttributes = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const userId = req.user.userId;
        const attributesData = enforceSchema<UpdateUserAttributesDto>(UpdateUserAttributesSchema, req.body, res);
        if (!attributesData) return;
        await setUserAttributes(userId, attributesData.attributes);
        return res.status(200).json({
            success: true,
            message: "Attributes updated successfully"
        });
    } catch (error) {
        next(error);
    }
}

/**
 * @function updateUserInterests
 * @description Updates the interests of the authenticated user's profile.
 * 
 * @route PUT /api/profile/interests
 * @access Private - Requires authentication
 * 
 * @param {Request} req - Express request object with interest data in the body
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response indicating success of the interests update
 */
export const updateUserInterests = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const userId = req.user.userId;
        const interestsData = enforceSchema<UpdateUserInterestsDto>(UpdateUserInterestsSchema, req.body, res);
        if (!interestsData) return;
        await setUserInterests(userId, interestsData.interests);
        return res.status(200).json({
            success: true,
            message: "Interests updated successfully"
        });
    } catch (error) {
        next(error);
    }
}

/**
 * @function updateUserProfile
 * @description Updates the core profile information of the authenticated user, such as name, email, etc.
 * 
 * @route PUT /api/profile/update
 * @access Private - Requires authentication
 * 
 * @param {Request} req - Express request object with profile data in the body
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with updated user data
 */
export const updateUserProfile = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const userId = req.user.userId;
        const userProfileData = enforceSchema<UpdateUserProfileDto>(UpdateUserProfileSchema, req.body, res);
        if (!userProfileData) return;

        // if they set an email, validate its in email format
        if (userProfileData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userProfileData.email)) {
            return res.status(400).json({
                success: false,
                message: "Invalid format for email address"
            });
        }

        // if they set an email make sure it is not already taken
        if (userProfileData.email) {
            const existingUser = await getUserById(userId);
            if (existingUser && existingUser.email !== userProfileData.email) {
                const userWithEmail = await db.select().from(users).where(eq(users.email, userProfileData.email)).limit(1);
                if (userWithEmail) {
                    return res.status(400).json({
                        success: false,
                        message: "Email already exists. Please use a different email."
                    });
                }
            }
        }

        const { interests, ...coreProfileData } = userProfileData;

        if (interests) {
            await setUserInterests(userId, interests);
        }

        let updatedUser = null;
        if (Object.keys(coreProfileData).length > 0) {
            updatedUser = await updateUserAction(userId, coreProfileData);
        }

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: updatedUser,
        });

    } catch (error) {
        // @ts-ignore
        if(error.message.includes("duplicate key")) {
            return res.status(400).json({
                success: false,
                message: "Email already exists. Please use a different email."
            });
        }
        next(error);
    }
}


/**
 * @function getHumanInterests
 * @description Retrieves the list of all available human interests from the database.
 * These are predefined interests that users can select for their profiles.
 * 
 * @route GET /api/profile/valid-interests
 * @access Public
 * 
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with list of available interests
 */
export const getHumanInterests = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const interests = await db.select().from(humanInterests);
        return res.status(200).json({
            success: true,
            data: interests
        });
    } catch (error) {
        next(error);
    }
}

/**
 * @function getHumanAttributes
 * @description Retrieves the list of all available human attributes from the database.
 * These are predefined attributes that users can set for their profiles.
 * 
 * @route GET /api/profile/valid-attributes
 * @access Public
 * 
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with list of available attributes
 */
export const getHumanAttributes = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const attributes = await db.select().from(humanAttributes);
        return res.status(200).json({
            success: true,
            data: attributes
        });
    } catch (error) {
        next(error);
    }
}

/**
 * @function getUserFollowerCount
 * @description Gets the count of followers for a specified user by their ID.
 * 
 * @route GET /api/profile/:id/follower-count
 * @access Public
 * 
 * @param {Request} req - Express request object with user ID in params
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with follower count
 */
export const getUserFollowerCount = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const userId = parseInt(req.params.id);
        if (isNaN(userId)) {
            return res.status(400).json({success: false, message: "Invalid user ID"});
        }
        const count = await getFollowerCount(userId);
        res.status(200).json({ success: true, data: { count } });
    } catch (error) {
        next(error);
    }
};

/**
 * @function getUserFollowingCount
 * @description Gets the count of users that a specified user is following.
 * 
 * @route GET /api/profile/:id/following-count
 * @access Public
 * 
 * @param {Request} req - Express request object with user ID in params
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with following count
 */
export const getUserFollowingCount = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const userId = parseInt(req.params.id);
        if (isNaN(userId)) {
            return res.status(400).json({success: false, message: "Invalid user ID"});
        }
        const count = await getFollowingCount(userId);
        res.status(200).json({ success: true, data: { count } });
    } catch (error) {
        next(error);
    }
};

/**
 * @function getFollowersList
 * @description Gets the list of users who follow a specified user by their ID.
 * 
 * @route GET /api/profile/:id/followers
 * @access Public
 * 
 * @param {Request} req - Express request object with user ID in params
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with list of followers
 */
export const getFollowersList = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const userId = parseInt(req.params.id);
        if (isNaN(userId)) {
            return res.status(400).json({success: false, message: "Invalid user ID"});
        }
        const followers = await getFollowers(userId);
        res.status(200).json({ success: true, data: followers });
    } catch (error) {
        next(error);
    }
};

/**
 * @function getFollowingList
 * @description Gets the list of users that a specified user is following.
 * 
 * @route GET /api/profile/:id/following
 * @access Public
 * 
 * @param {Request} req - Express request object with user ID in params
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with list of users being followed
 */
export const getFollowingList = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const userId = parseInt(req.params.id);
        if (isNaN(userId)) {
            return res.status(400).json({success: false, message: "Invalid user ID"});
        }
        const following = await getFollowing(userId);
        res.status(200).json({ success: true, data: following });
    } catch (error) {
        next(error);
    }
};

/**
 * @function getUserPosts
 * @description Retrieves all posts created by a specified user by their ID.
 * 
 * @route GET /api/profile/:id/posts
 * @access Public
 * 
 * @param {Request} req - Express request object with user ID in params
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with list of user's posts
 */
export const getUserPosts = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const userId = parseInt(req.params.id);
        if (isNaN(userId)) {
            return res.status(400).json({success: false, message: "Invalid user ID"});
        }
        const posts = await getPostsByAuthorId(userId);
        return res.status(200).json({
            success: true,
            data: posts,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * @function getUserProjects
 * @description Retrieves all projects associated with a specified user by their ID.
 * 
 * @route GET /api/profile/:id/projects
 * @access Public
 * 
 * @param {Request} req - Express request object with user ID in params
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with list of user's projects
 */
export const getUserProjects = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const userId = parseInt(req.params.id);
        if (isNaN(userId)) {
            return res.status(400).json({success: false, message: "Invalid user ID"});
        }
        const projects = await getProjectsByUserId(userId);
        return res.status(200).json({
            success: true,
            data: projects,
        });
    } catch (error) {
        next(error);
    }
}
