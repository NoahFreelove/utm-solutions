import { NextFunction, Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { createUser } from '../db/actions/user_actions.js';
import {getUserAttributes, getUserByEmail, getUserById, getUserInterests} from '../db/queries/user_queries.js';
import jwt from 'jsonwebtoken';
import dotenv from "dotenv";
import { LoginRequestBody, RegisterRequestBody } from '../dto/auth.dto.js';
import { UserProfileResponseDto, UserProfileSchema } from '../dto/user.dto.js';
import { formatErrors } from '../utils/errors.js';
import { toUserProfileResponse } from '../utils/user.js';

dotenv.config();

/*
 * @route POST /api/auth/register
 * @access Public
 * @desc Register a new user
 * */
export const register = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const result = RegisterRequestBody.safeParse(req.body);
        if(!result.success){
            return res.status(400).json(formatErrors(result.error));
        }

        const { email, password, first_name, last_name, anonAlias } = result.data;
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const userData = await createUser({
            email,
            passwordHash: hashedPassword,
            first_name: first_name,
            last_name: last_name,
            anonAlias: anonAlias
        });

        return res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: toUserProfileResponse(userData),
        });
    } catch (error) {

        if((error as any).code === '23505'){
            return res.status(409).json({
                success: false,
                message: 'Email already in use',
            });
        }
        next(error);
    }
};

/*
 * @route POST /api/auth/login
 * @access Public
 * @desc Login a user
 * */
export const login = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const result = LoginRequestBody.safeParse(req.body);

        if(!result.success){
            return res.status(400).json(formatErrors(result.error));
        }

        const { email, password } = result.data;

        const user = await getUserByEmail(email);
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials',
            });
        }
        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials',
            });
        }
        // filter out password from user object
        const attributes = await getUserAttributes(user.id)
        const interests = await getUserInterests(user.id)
        const userData: UserProfileResponseDto = toUserProfileResponse(user);

        const token = jwt.sign(
            { userId: user.id, adminLevel: user.adminLevel || 0 },
            process.env.JWT_SECRET as string,
            { expiresIn: '1week' }
        );

        res.cookie('accessToken', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
        });

        return res.status(200).json({
            success: true,
            message: 'User logged in successfully',
            data: userData,
        });
    } catch (error) {
        next(error);
    }
}

export const logout = (req: Request, res: Response, next: NextFunction) => {
    try {
        res.clearCookie("accessToken");
        res.status(200).json({message: "Logout successful"});
    } catch (error: any) {
        next(error);
    }
}

export const sendVerificationEmail = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const {email} = req.body;
        // ... existing code ...
        res.status(200).json({message: "Verification email sent."});
    } catch (error: any) {
        next(error);
    }
}

export const verifyEmail = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const {email, code} = req.body;
        // ... existing code ...
        res.status(200).json({message: "Email verified successfully."});
    } catch (error: any) {
        next(error);
    }
}

export const me = async (req: Request, res: Response): Promise<any> =>  {

    const user = req.user;

    try{
        const userFromDB = await getUserById(user.userId)
        const attributes = await getUserAttributes(user.userId)
        const interests = await getUserInterests(user.userId)

        if(!userFromDB) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'User profile fetched successfully',
            data: toUserProfileResponse(userFromDB, attributes, interests)
        });

        }
    catch {
        return res.status(500).json({
            success: true,
            message: 'Internal Server Error'
        })
    }

}