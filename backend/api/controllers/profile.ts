import { Request, Response } from "express";
import { getUserById } from "../db/queries/user_queries.js";
import {IdRequestParams, idRequestParams, tryParse} from "../dto/common.dto.js";
import { UserProfileResponseDto, UserProfileSchema, UpdateUserProfileSchema, UpdateUserProfileDto } from "../dto/user.dto.js";
import { formatErrors } from "../utils/errors.js";
import { updateUserAction } from "../db/actions/user_actions.js";

export const getProfile = async (req: Request, res: Response): Promise<any> => {

    const reqParams: IdRequestParams | null = tryParse<IdRequestParams>(idRequestParams, req.params, res);
    if ( reqParams === null) {
        return; // already handled in tryParse
    }
    // get user from json web token (JWT) or session
    const userId = req.user.userId;
    let hiddenMode = false;
    if (!userId || userId !== reqParams.id) {
        hiddenMode = true; // if user is not authenticated or trying to access another user's profile
    }
    try {
        const userData = await getUserById(reqParams.id);

        if(!userData){
            return res.status(404).json({
                success: false,
                message: 'User not found',
            });
        }

        const userProfile: UserProfileResponseDto = {
            id: userData.id,
            email: hiddenMode? "Hidden" : userData.email,
            first_name: userData.first_name,
            last_name: userData.last_name,
            anonAlias: hiddenMode? "Hidden" : userData.anonAlias,
            avatarUrl: userData.avatarUrl,
        };
        
        
        return res.status(200).json({
            success: true,
            message: 'User profile retrieved successfully',
            data: userProfile
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: 'Error retrieving user profile',
        });
    }
}

/**
 * PATCH /api/profile/:id - Updates the authenticated user's profile
 */
export const updateProfile = async (req: Request, res: Response): Promise<any> => {

    const reqParams: IdRequestParams | null = tryParse<IdRequestParams>(idRequestParams, req.params, res);
    if (reqParams === null) {
        return;
    }

    const requestedUserId = reqParams.id;
    const authenticatedUserId = req.user.userId;

    if (requestedUserId !== authenticatedUserId || req.user.adminLevel < 1) {
        return res.status(403).json({
            success: false,
            message: 'Unauthorized! You can only update your own profile',
        });
    }

    const body: UpdateUserProfileDto | null = tryParse<UpdateUserProfileDto>(UpdateUserProfileSchema, req.body, res);

    if (body === null) {
        return;
    }

    try {

        const updatedUser = await updateUserAction(requestedUserId, body);

        return res.status(200).json({
            success: true,
            message: 'User profile updated successfully',
            data: updatedUser
        });
    } catch (error) {
        
        if((error as any).code === '23505'){
            return res.status(409).json({ 
                success: false,
                message: 'Email already exists',
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Error updating user profile',
        });
    }
}


