import {NextFunction, Request, Response} from "express";
import {
    getUserById,
    getUserAttributes,
    getFollowerCount,
    getFollowingCount,
    isFollowing,
    getOwnedProfilePicture,
} from "../db/queries/user_queries.js";
import {
    followUser,
    unfollowUser,
    setUserAttributes,
    updateUserAction,
    deleteOwnedProfilePicture,
    setOwnedProfilePicture
} from "../db/actions/user_actions.js";
import {IdRequestParams, idRequestParams, tryParse, enforceSchema} from "../dto/common.dto.js";
import {
    UserProfileResponseDto,
    UpdateUserAttributesDto,
    UpdateUserAttributesSchema,
    UserProfileSchema, UpdateUserProfileSchema, UpdateUserProfileDto
} from "../dto/user.dto.js";
import {deleteFromCloudinary, uploadToCloudinary} from "../utils/cloudinary.js";

export const getProfile = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const params = tryParse(idRequestParams, req.params, res);
        if (params === null) return;

        const profileUserId = (params as any).id;
        const requestingUserId = req.user?.userId;
        const userData = await getUserById(profileUserId);
        if (!userData) {
            return res.status(404).json({success: false, message: 'User not found'});
        }

        const [attributes, followersCount, followingCount, followingStatus] = await Promise.all([
            getUserAttributes(profileUserId),
            getFollowerCount(profileUserId),
            getFollowingCount(profileUserId),
            requestingUserId ? isFollowing(requestingUserId, profileUserId) : false,
        ]);

        const isOwner = requestingUserId === profileUserId;
        const isAdmin = (req.user?.adminLevel ?? 0) > 0;

        const userProfile: UserProfileResponseDto = {
            id: userData.id,
            email: isOwner || isAdmin ? userData.email : undefined,
            first_name: userData.first_name,
            last_name: userData.last_name,
            anonAlias: isOwner || isAdmin ? userData.anonAlias : undefined,
            avatarUrl: userData.avatarUrl,
            adminLevel: userData.adminLevel ?? 0,
            attributes,
            followersCount,
            followingCount,
            isFollowing: followingStatus,
        };

        return res.status(200).json({success: true, message: 'User profile retrieved successfully', data: userProfile});
    } catch (error) {
        next(error);
    }
};

export const followUserHandler = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const params = tryParse(idRequestParams, req.params, res);
        if (!params) return;

        const followerId = req.user.userId;
        const followeeId = (params as any).id;

        if (!followerId) return res.status(401).json({success: false, message: "Unauthorized"});
        const success = await followUser(followerId, followeeId);
        if (!success) {
            return res.status(400).json({success: false, message: "Already following or invalid operation."});
        }
        return res.status(200).json({success: true, message: `Successfully followed user ${followeeId}`});
    } catch (error: any) {
        next(error);
    }
};

export const unfollowUserHandler = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const params = tryParse(idRequestParams, req.params, res);
        if (!params) return;

        const followerId = req.user.userId;
        const followeeId = (params as any).id;

        if (!followerId) return res.status(401).json({success: false, message: "Unauthorized"});
        const success = await unfollowUser(followerId, followeeId);
        if (!success) {
            return res.status(404).json({success: false, message: "Not following this user."});
        }
        return res.status(200).json({success: true, message: `Successfully unfollowed user ${followeeId}`});
    } catch (error: any) {
        next(error);
    }
};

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

    const userId = req.user.userId;
    if (!userId) {
        return res.status(401).json({success: false, message: "Unauthorized!"});
    }

    if (!req.file) {
        return res.status(400).json({success: false, message: "No file uploaded"});
    }


    // Check if user has an existing owned profile picture
    const existingPicture = await getOwnedProfilePicture(userId);
    if (existingPicture) {
        await deleteFromCloudinary(existingPicture.cloudinaryPublicId);
        await deleteOwnedProfilePicture(userId);
    }

    const result = await uploadToCloudinary(req.file.buffer, {
        folder: 'profile_pictures',
        public_id: `user_${userId}`,
        overwrite: true,
    });

    await setOwnedProfilePicture(userId, result.public_id);

    const updatedUser = await updateUserAction(userId, {avatarUrl: result.secure_url});
    if (!updatedUser) {
        throw new Error("Failed to update user profile with new avatar URL");
    }
    // format the response to match UserProfileResponseDto
    const userProfile: UserProfileResponseDto = {
        id: updatedUser.id,
        email: updatedUser.email,
        first_name: updatedUser.first_name,
        last_name: updatedUser.last_name,
        anonAlias: updatedUser.anonAlias,
        avatarUrl: updatedUser.avatarUrl,
    };
    res.status(200).json({success: true, message: "Profile picture uploaded successfully", data: updatedUser});

};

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
