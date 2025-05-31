import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { UserInsert } from '../db/schema.js';
import { createUser } from '../db/actions.js';

/**
 * POST /register - Registers a new user
 * 
 */
export const register = async (req: Request, res: Response) => {
    const { email, password, fullName } = req.body;
    
    if(!email || !password || !fullName ) {
        res.status(400).json({ 
            success: false,
            message: 'Missing required fields',
        });
    } else{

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
                data: {
                    email,
                    fullName,
                }
            });
        } catch (error) {
            console.error("Error creating user:", error);

            if((error as any).code === '23505'){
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