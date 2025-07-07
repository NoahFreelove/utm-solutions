import { NextFunction, Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { createUser, createVerificationCode, deleteVerificationCode, getVerificationStatus, updateVerificationCode, verifyUser } from '../db/actions/user_actions.js';
import {getCodeByEmail, getUserByEmail, getUserById, getUserAttributes, getUserInterests} from '../db/queries/user_queries.js';
import jwt from 'jsonwebtoken';
import dotenv from "dotenv";
import { LoginRequestBody, RegisterRequestBody, ResendVerificationCodeRequestBody, ResendVerificationCodeRequestBodyDto, VerifyRequestBody, VerifyRequestBodyDto } from '../dto/auth.dto.js';
import { UserProfileResponseDto } from '../dto/user.dto.js';
import { formatErrors } from '../utils/errors.js';
import { toUserProfileResponse } from '../utils/user.js';
import { sendVerificationEmail } from '../utils/email.js';
import { enforceSchema } from '../dto/common.dto.js';
import { updateUserAttributes } from './profile_controller.js';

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

        const verificationCode = Math.floor(100000 + Math.random() * 900000);
        await createVerificationCode(
            email,
            verificationCode.toString(),
            new Date(Date.now() + 60 * 60 * 1000)
        );

        const token = jwt.sign(
            { email: userData.email },
            process.env.JWT_SECRET as string,
            { expiresIn: '10m' }
        );

        res.cookie('email_verification_token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 60 * 60 * 1000
        });

        await sendVerificationEmail(
            email, 
            verificationCode.toString(), 
            first_name,
            last_name,
        );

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
        res.status(200).json({
            success: true,
            message: "Logout successful"
        });
    } catch (error: any) {
        next(error);
    }
}

/*
 * Not called on the initial send, will be called when the user clicks on the resend button
 * if the user has not verified their email in time or the code didn't send for some reason
 */
export const resendVerificationCode = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const result = enforceSchema<ResendVerificationCodeRequestBodyDto>(ResendVerificationCodeRequestBody, req.body, res);
        if (!result) return;
        const { email } = result;
        const user = await getUserByEmail(email);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        if(user.verified){
            return res.status(401).json({
                success: false,
                message: 'You have already verified your email'
            });
        }

        const verificationCode = Math.floor(100000 + Math.random() * 900000);
        await updateVerificationCode(
            email,
            verificationCode.toString(),
            new Date(Date.now() + 60 * 60 * 1000)
        );

        const token = jwt.sign(
            { email: email },
            process.env.JWT_SECRET as string,
            { expiresIn: '10m' }
        );
        res.cookie('email_verification_token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 60 * 60 * 1000
        });
        await sendVerificationEmail(
            email, 
            verificationCode.toString(), 
            user.first_name!,
            user.last_name!,
        );
        return res.status(200).json({
            success: true,
            message: "Verification email sent successfully."
        });
    } catch (error: any) {
        next(error);
    }
}

export const verifyEmail = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {

        const email_token = req.cookies.email_verification_token;
        if (!email_token) {
            return res.status(401).json({
                success: false,
                message: 'Your verification code has expired. Please request a new one.'
            });
        }

        const decoded = jwt.verify(email_token, process.env.JWT_SECRET as string);
        const email = (decoded as any).email;

        const userVerified = await getVerificationStatus(email);
        if(userVerified){
            return res.status(401).json({
                success: false,
                message: 'User already verified'
            });
        }

        const result = enforceSchema<VerifyRequestBodyDto>(VerifyRequestBody, req.body, res);
        if (!result) return;
        const { code } = result;

        const codeData = await getCodeByEmail(email);
        if (!codeData) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        if (codeData.expires < new Date()) {
            return res.status(401).json({
                success: false,
                message: 'Code has expired'
            });
        }

        if (codeData.code !== code) {
            return res.status(401).json({
                success: false,
                message: 'Invalid code'
            });
        }

        await verifyUser(email);
        res.clearCookie('email_verification_token');
        res.status(200).json({
            success: true,
            message: "Email verified successfully."
        });

        // delete after sending response, no need to block user for this
        await deleteVerificationCode(email);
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