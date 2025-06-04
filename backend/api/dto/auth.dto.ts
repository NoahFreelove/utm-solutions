import { z } from "zod";

export const LoginRequestBody = z.object({
    email: z.string({
        required_error: "Email is required",
        invalid_type_error: "Invalid email",
    }).email(),
    password: z.string({
        required_error: "Password is required",
    }).nonempty(),
});

export const RegisterRequestBody = z.object({
    email: z.string({
        required_error: "Email is required",
    }).email(),
    password: z.string({
        required_error: "Password is required",
    }).nonempty(),
    fullName: z.string({
        required_error: "Full name is required",
    }).nonempty(),
});

