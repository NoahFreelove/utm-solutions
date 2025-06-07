import { Request, Response } from "express";
import { IdRequestParams, idRequestParams, tryParse } from "../dto/common.dto.js";
import { UpdateUserProfileDto, UpdateUserProfileSchema } from "../dto/user.dto.js";
import { updateUserAction } from "../db/actions/user_actions.js";


/*
 * PATCH /api/users/:id - Updates any user's profile (admin only)
 */
export const updateUserProfile = async (req: Request, res: Response): Promise<any> => {
    const reqParams: IdRequestParams | null = tryParse<IdRequestParams>(idRequestParams, req.params, res);
    
    if (reqParams === null) {
        return;
    }
    const body: UpdateUserProfileDto | null = tryParse<UpdateUserProfileDto>(UpdateUserProfileSchema, req.body, res);

    if (body === null) {
        return;
    }

    const userId = req.user.userId;
    if (!userId || req.user.adminLevel < 1) {
        return res.status(403).json({
            success: false,
            message: 'Unauthorized You can only update your own profile',
        });
    }
    
    try {

        const updatedUser = await updateUserAction(reqParams.id, body);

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