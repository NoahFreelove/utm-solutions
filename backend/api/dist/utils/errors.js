export const formatErrors = (errors) => {
    const formattedError = errors.flatten();
    const allErrors = [
        ...formattedError.formErrors,
        ...Object.values(formattedError.fieldErrors).flat()
    ];
    const errorMessage = allErrors.join(" and ");
    return errorMessage;
};
