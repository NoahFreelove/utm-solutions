import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config();

// print out all env data
console.log("Environment Variables:");
Object.entries(process.env).forEach(([key, value]) => {
    console.log(`${key}: ${value}`);
});
const pool: Pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

export const db = drizzle({ client: pool });
 