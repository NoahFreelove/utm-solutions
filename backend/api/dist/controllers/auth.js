import bcrypt from 'bcrypt';
import { createUser } from '../db/actions.js';
export const register = async (req, res) => {
    const { email, password, fullName, interests } = req.body;
    if (!email || !password || !fullName) {
        res.status(400).json({
            success: false,
            message: 'Missing required fields',
        });
    }
    else {
        const hashedPassword = bcrypt.hashSync(password, 10);
        try {
            await createUser({
                email,
                passwordHash: hashedPassword,
                fullName,
            });
            res.status(201).json({
                success: true,
                message: 'Register',
                result: {
                    email,
                    fullName,
                }
            });
        }
        catch (error) {
            console.error("Error creating user:", error);
            if (error.code === '23505') {
                res.status(409).json({
                    success: false,
                    message: 'User already exists',
                });
            }
            res.status(500).json({
                success: false,
                message: 'Error creating user',
            });
        }
    }
};
