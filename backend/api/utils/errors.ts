import z from "zod";

export const formatErrors = (errors: z.ZodError) => {
    const formattedError = errors.flatten();
    const allErrors = [
        ...formattedError.formErrors,
        ...Object.values(formattedError.fieldErrors).flat()
      ];
    const errorMessage = allErrors.join(" and ");       
    return errorMessage;
}
    