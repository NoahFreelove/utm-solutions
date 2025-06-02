import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { createUser } from '../db/actions.js';
import { getUserByEmail, getUserById } from '../db/queries.js';
import jwt from 'jsonwebtoken';
import dotenv from "dotenv";

dotenv.config();

/**
 * POST /api/auth/register - Registers a new user
 * 
 */
export const register = async (req: Request, res: Response): Promise<any> => {
    const { email, password, fullName } = req.body;
    
    if(!email || !password || !fullName ) {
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
    } catch (error) {

        if((error as any).code === '23505'){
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

/**
 * POST /api/auth/login - Logs in an existing user, sends JWT cookie to user for authentication
 * 
 */
export const login = async (req: Request, res: Response): Promise<any> => {
    const { email, password } = req.body;
    
    if(!email || !password) {
        return res.status(400).json({ 
            success: false,
            message: 'Missing required fields',
        });
    }

    try {
        const user = await getUserByEmail(email);
        if(!user){
            return res.status(401).json({ 
                success: false,
                message: 'User not found',
            });
        }

        const validatePassword = bcrypt.compareSync(password, user.passwordHash);
        if(!validatePassword){
            return res.status(401).json({ 
                success: false,
                message: 'Invalid password',
            });
        }

        const accessToken = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, { expiresIn: '7d' });

        // for me (ahsan): remember to look into accessToken + refreshToken logic tmrw
        res.cookie('accessToken', accessToken, { 
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) 
        });

        return res.status(200).json({ 
            success: true,
            message: 'Successfully logged user in',
            data: {
                email,
                fullName: user.fullName,
            }
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ 
            success: false,
            message: 'Error logging in user',
        });
    }
}

/**
 * GET /api/auth/me - Shows a user their own profile when they log on
 * 
 */

export const me = async (req: Request, res: Response): Promise<any> =>  {
    
    const user = req.user;

    // if (!user) {
    //     return res.status(401).json({
    //         success: false,
    //         message: 'Unauthorized',
    //     });
    // }
    try{
        const userFromDB = await getUserById(user.userId)
        
        
        return res.status(200).json({
            success: true,
            message: 'User profile fetched successfully',
            data: userFromDB
        });
    
        }
    catch {
        return res.status(500).json({
            success: true,
            message: 'Internal Server Error'
        })
    }

}