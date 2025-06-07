import { getUserById } from "../db/queries.js";
import { idRequestParams } from "../dto/common.dto.js";
import { UpdateUserProfileSchema, UserProfileSchema } from "../dto/user.dto.js";
import { formatErrors } from "../utils/errors.js";
import { updateUserById } from "../db/actions.js";
/**
 * GET /api/profile/:id - Retrieves a user's profile
 */
export const getUserProfile = async (req, res) => {
    const result = idRequestParams.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({
            success: false,
            message: formatErrors(result.error),
        });
    }
    // add some sort of auth here to see if the user is allowed to view the profile
    // for e.x if the user is not the owner of the profile and not an admin, they should not be able to view it
    try {
        const userData = await getUserById(result.data.id);
        if (!userData) {
            return res.status(404).json({
                success: false,
                message: 'User not found',
            });
        }
        const userProfile = UserProfileSchema.parse(userData);
        return res.status(200).json({
            success: true,
            message: 'User profile retrieved successfully',
            data: userProfile
        });
    }
    catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: 'Error retrieving user profile',
        });
    }
};
/**
 * PUT /api/profile/ - Updates the logged in / authenticated user's profile
 */
export const updateUserProfile = async (req, res) => {
    const body = UpdateUserProfileSchema.safeParse(req.body);
    if (!body.success) {
        return res.status(400).json({
            success: false,
            message: formatErrors(body.error),
        });
    }
    try {
        const updatedUser = await updateUserById(req.user.userId, body.data);
        // remove passwordHash from updatedUser
        const updatedUserData = UserProfileSchema.parse(updatedUser);
        return res.status(200).json({
            success: true,
            message: 'User profile updated successfully',
            data: updatedUserData
        });
    }
    catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: 'Error updating user profile',
        });
    }
};
