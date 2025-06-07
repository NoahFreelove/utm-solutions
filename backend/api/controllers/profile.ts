import { Request, Response } from "express";
import { getUserById } from "../db/queries/user_queries.js";
import {IdRequestParams, idRequestParams, tryParse} from "../dto/common.dto.js";
import { UserProfileResponseDto, UserProfileSchema, UpdateUserProfileSchema } from "../dto/user.dto.js";
import { formatErrors } from "../utils/errors.js";
import { updateUserById } from "../db/actions/user_actions.js";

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
 * PUT /api/profile/ - Updates the logged in / authenticated user's profile
 */
export const updateProfile = async (req: Request, res: Response): Promise<any> => {
    const body = UpdateUserProfileSchema.safeParse(req.body);

    if(!body.success){
        return res.status(400).json({
            success: false,
            message: formatErrors(body.error),
        });
    } 
    
    try {

        const updatedUser = await updateUserById(req.user.userId, body.data);

        // remove passwordHash from updatedUser
        const updatedUserData: UserProfileResponseDto = UserProfileSchema.parse(updatedUser);

        return res.status(200).json({
            success: true,
            message: 'User profile updated successfully',
            data: updatedUserData
        });
    } catch (error) {
        
        // email is unique key so user entered email that already exists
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


