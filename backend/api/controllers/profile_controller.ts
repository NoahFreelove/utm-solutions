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

type User = typeof users.$inferSelect;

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
 * PATCH /api/profile/:id - Updates the user's profile with the given data
 */
export const updateProfile = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const reqParams: IdRequestParams | null = tryParse<IdRequestParams>(idRequestParams, req.params, res);
        if (reqParams === null) {
            return;
        }

        const requestedUserId = reqParams.id;
        const authenticatedUserId = req.user.id;

        if (requestedUserId !== authenticatedUserId && req.user.adminLevel < 1) {
            return res.status(403).json({
                success: false,
                message: 'Unauthorized! You can only update your own profile',
            });
        }

        const body: UpdateUserProfileDto | null = tryParse<UpdateUserProfileDto>(UpdateUserProfileSchema, req.body, res);

        if (body === null) {
            return;
        }

        // if avatarUrl is being updated, we need to check if the user owns the current picture
        if (body.avatarUrl) {
            const existingPicture = await getOwnedProfilePicture(requestedUserId);
            if (existingPicture) {
                await deleteFromCloudinary(existingPicture.cloudinaryPublicId);
                await deleteOwnedProfilePicture(requestedUserId);
            }
        }

        const updatedUser = await updateUserAction(requestedUserId, body);

        return res.status(200).json({
            success: true,
            message: 'User profile updated successfully',
            data: updatedUser
        });
    } catch (error) {

        if ((error as any).code === '23505') {
            return res.status(409).json({
                success: false,
                message: 'Email already exists',
            });
        }

        next(error);
    }
}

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

export const updateUserProfile = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const userId = req.user.userId;
        const userProfileData = enforceSchema<UpdateUserProfileDto>(UpdateUserProfileSchema, req.body, res);
        if (!userProfileData) return;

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
        next(error);
    }
}


// get list of human interests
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
