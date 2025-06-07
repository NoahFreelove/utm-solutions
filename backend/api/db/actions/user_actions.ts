import { db } from "../index.js";
import { users } from "../schema.js";
import {UserCreateDto, UserProfileResponseDto} from "../../dto/user.dto.js";

/**
 * Creates a new user in the database.
 */
export const createUser = async (user: UserCreateDto): Promise<UserProfileResponseDto> => {
    const result = await db.insert(users)
                            .values(user)
                            .returning();
    return result[0] as UserProfileResponseDto;
};
    