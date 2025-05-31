import bcrypt from 'bcrypt';
import { createUser } from '../db/actions.js';
/**
 * POST /register - Registers a new user
 *
 */
export const register = async (req, res) => {
    const { email, password, fullName } = req.body;
    if (!email || !password || !fullName) {
        return res.status(400).json({
            success: false,
            message: 'Missing required fields',
        });
    }
    const hashedPassword = bcrypt.hashSync(password, 10);
    try {
        await createUser({
            email,
            passwordHash: hashedPassword,
            fullName,
        });
        return res.status(201).json({
            success: true,
            message: 'Register',
            data: {
                email,
                fullName,
            }
        });
    }
    catch (error) {
        console.error("Error creating user:", error);
        if (error.code === '23505') {
            return res.status(409).json({
                success: false,
                message: 'User already exists',
            });
        }
        return res.status(500).json({
            success: false,
            message: 'Error creating user',
        });
    }
};
