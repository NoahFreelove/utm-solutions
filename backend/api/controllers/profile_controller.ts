import { Request, Response } from "express";
import { 
    getUserById, 
    getUserAttributes, 
    getFollowerCount, 
    getFollowingCount, 
    isFollowing 
} from "../db/queries/user_queries.js";
import { 
    followUser, 
    unfollowUser, 
    setUserAttributes 
} from "../db/actions/user_actions.js";
import { IdRequestParams, idRequestParams, tryParse, enforceSchema } from "../dto/common.dto.js";
import { 
    UserProfileResponseDto, 
    UpdateUserAttributesDto, 
    UpdateUserAttributesSchema 
} from "../dto/user.dto.js";

export const getProfile = async (req: Request, res: Response): Promise<any> => {
    const params = tryParse(idRequestParams, req.params, res);
    if (params === null) return;

    const profileUserId = (params as any).id;
    const requestingUserId = req.user?.userId;

    try {
        const userData = await getUserById(profileUserId);
        if (!userData) {
            return res.status(404).json({ success: false, message: 'User not found' });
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
        
        return res.status(200).json({ success: true, message: 'User profile retrieved successfully', data: userProfile });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: 'Error retrieving user profile' });
    }
};

export const followUserHandler = async (req: Request, res: Response): Promise<any> => {
    const params = tryParse(idRequestParams, req.params, res);
    if (!params) return;

    const followerId = req.user.userId;
    const followeeId = (params as any).id;

    if (!followerId) return res.status(401).json({ success: false, message: "Unauthorized" });

    try {
        const success = await followUser(followerId, followeeId);
        if (!success) {
            return res.status(400).json({ success: false, message: "Already following or invalid operation." });
        }
        return res.status(200).json({ success: true, message: `Successfully followed user ${followeeId}` });
    } catch (error: any) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const unfollowUserHandler = async (req: Request, res: Response): Promise<any> => {
    const params = tryParse(idRequestParams, req.params, res);
    if (!params) return;

    const followerId = req.user.userId;
    const followeeId = (params as any).id;

    if (!followerId) return res.status(401).json({ success: false, message: "Unauthorized" });

    try {
        const success = await unfollowUser(followerId, followeeId);
        if (!success) {
            return res.status(404).json({ success: false, message: "Not following this user." });
        }
        return res.status(200).json({ success: true, message: `Successfully unfollowed user ${followeeId}` });
    } catch (error: any) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const updateAttributesHandler = async (req: Request, res: Response): Promise<any> => {
    const data = enforceSchema<UpdateUserAttributesDto>(UpdateUserAttributesSchema, req.body, res);
    if (!data) return;

    const userId = req.user.userId;
    if (!userId) return res.status(401).json({ success: false, message: "Unauthorized" });

    try {
        await setUserAttributes(userId, data.attributes);
        return res.status(200).json({ success: true, message: "Attributes updated successfully" });
    } catch (error: any) {
        return res.status(400).json({ success: false, message: error.message });
    }
};

