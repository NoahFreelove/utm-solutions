import { Request, Response } from "express";
import { getUserById } from "../db/queries.js";
import { idRequestParams } from "../dto/common.dto.js";
import { UserProfileResponseDto } from "../dto/user.dto.js";
import { formatErrors } from "../utils/errors.js";

export const getUserProfile = async (req: Request, res: Response): Promise<any> => {
    const result = idRequestParams.safeParse(req.params);

    if(!result.success){
        return res.status(400).json({
            success: false,
            message: formatErrors(result.error),
        });
    }

    // add some sort of auth here to see if the user is allowed to view the profile
    // for e.x if the user is not the owner of the profile and not an admin, they should not be able to view it

    try {
        const userData = await getUserById(result.data.id);

        if(!userData){
            return res.status(404).json({
                success: false,
                message: 'User not found',
            });
        }

        const userProfile: UserProfileResponseDto = {
            id: userData.id,
            email: userData.email,
            first_name: userData.first_name,
            last_name: userData.last_name,
            anonAlias: userData.anonAlias,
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

