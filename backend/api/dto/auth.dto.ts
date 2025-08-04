import { z } from "zod";

/**
 * Schema for user login request
 */
export const LoginRequestBody = z.object({
    email: z.string({
        required_error: "Email is required",
        invalid_type_error: "Invalid email",
    }).email(),
    password: z.string({
        required_error: "Password is required",
    }).nonempty(),
}).strict();

/**
 * Schema for new user registration
 */
export const RegisterRequestBody = z.object({
    email: z.string({
        required_error: "Email is required",
    }).email(),
    password: z.string({
        required_error: "Password is required",
    }).nonempty(),
    first_name: z.string({
        required_error: "First name is required",
    }).nonempty(),
    last_name: z.string({
        required_error: "Last name is required",
    }).nonempty(),
    anonAlias: z.string().optional(),
}).strict();

/**
 * Schema for email verification with code
 */
export const VerifyRequestBody = z.object({
    code: z.string({
        required_error: "Code is required",
    }).nonempty(),
}).strict();

/**
 * Schema for resending verification code to email
 */
export const ResendVerificationCodeRequestBody = z.object({
    email: z.string({
        required_error: "Email is required",
    }).email(),
}).strict();

/** Type for email verification request */
export type VerifyRequestBodyDto = z.infer<typeof VerifyRequestBody>;
/** Type for resend verification code request */
export type ResendVerificationCodeRequestBodyDto = z.infer<typeof ResendVerificationCodeRequestBody>;

