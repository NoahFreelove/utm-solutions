import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { createUser } from '../db/actions/user_actions.js';
import { getUserByEmail } from '../db/queries/user_queries.js';
import jwt from 'jsonwebtoken';
import dotenv from "dotenv";
import { LoginRequestBody, RegisterRequestBody } from '../dto/auth.dto.js';
import { UserProfileResponseDto, UserProfileSchema } from '../dto/user.dto.js';
import { formatErrors } from '../utils/errors.js';

dotenv.config();
/**
 * POST /api/auth/register - Registers a new user
 * 
 */
export const register = async (req: Request, res: Response): Promise<any> => {
    const result = RegisterRequestBody.safeParse(req.body);
    
    if(!result.success) {
        return res.status(400).json({ 
            success: false,
            message: formatErrors(result.error),
        });
    }

    const { email, password, first_name, last_name } = result.data;

    const hashedPassword = bcrypt.hashSync(password, 10);
        
    try {
        const newUser = await createUser({
            email: email,
            passwordHash: hashedPassword,
            first_name: first_name,
            last_name: last_name,
        }); 
        
        const userData: UserProfileResponseDto = {
            id: newUser.id,
            email: newUser.email,
            first_name: newUser.first_name,
            last_name: newUser.last_name,
            anonAlias: newUser.anonAlias,
            avatarUrl: newUser.avatarUrl,
        }
        
        return res.status(201).json({ 
            success: true,
            message: 'Successfully registered user',
            data: userData,
        });
    } catch (error) {

        if((error as any).code === '23505'){
            return res.status(409).json({ 
                success: false,
                message: 'User already exists',
            });
        }
        console.log(error)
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
    const result = LoginRequestBody.safeParse(req.body);
    
    if(!result.success) {
        return res.status(400).json({ 
            success: false,
            message: formatErrors(result.error),
        });
    }

    try {
        const user = await getUserByEmail(result.data.email);
        if(!user){
            return res.status(401).json({ 
                success: false,
                message: 'User not found',
            });
        }

        const validatePassword = bcrypt.compareSync(result.data.password, user.passwordHash);
        if(!validatePassword){
            return res.status(401).json({ 
                success: false,
                message: 'Invalid password',
            });
        }

        const accessToken = jwt.sign({ userId: user.id, adminLevel: user.adminLevel }, process.env.JWT_SECRET!, { expiresIn: '7d' });

        // for me (ahsan): remember to look into accessToken + refreshToken logic tmrw
        res.cookie('accessToken', accessToken, { 
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) 
        });

        const userData: UserProfileResponseDto = {
            id: user.id,
            email: user.email,
            first_name: user.first_name,
            last_name: user.last_name,
            anonAlias: user.anonAlias,
            avatarUrl: user.avatarUrl,
            adminLevel: user.adminLevel ?? 0
        }

        return res.status(200).json({ 
            success: true,
            message: 'Successfully logged user in',
            data: userData,
        });
    } catch (error) {
        return res.status(500).json({ 
            success: false,
            message: 'Error logging in user',
        });
    }
}