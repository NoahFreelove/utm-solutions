import { z } from "zod";

export const LoginRequestBody = z.object({
    email: z.string({
        required_error: "Email is required",
        invalid_type_error: "Invalid email",
    }).email(),
    password: z.string({
        required_error: "Password is required",
    }).nonempty(),
}).strict();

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

export const VerifyRequestBody = z.object({
    code: z.string({
        required_error: "Code is required",
    }).nonempty(),
}).strict();

export const ResendVerificationCodeRequestBody = z.object({
    email: z.string({
        required_error: "Email is required",
    }).email(),
}).strict();

export type VerifyRequestBodyDto = z.infer<typeof VerifyRequestBody>;
export type ResendVerificationCodeRequestBodyDto = z.infer<typeof ResendVerificationCodeRequestBody>;

