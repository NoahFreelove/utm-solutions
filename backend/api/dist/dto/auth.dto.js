import { z } from "zod";
export const LoginSchemaRequestBody = z.object({
    email: z.string({
        required_error: "Email is required",
        invalid_type_error: "Invalid email",
    }).email(),
    password: z.string({
        required_error: "Password is required",
    }).nonempty(),
});
export const RegisterSchemaRequestBody = z.object({
    email: z.string({
        required_error: "Email is required",
        invalid_type_error: "Invalid email",
    }).email(),
    password: z.string({
        required_error: "Password is required",
    }).nonempty(),
    fullName: z.string({
        required_error: "Full name is required",
    }).nonempty(),
});
