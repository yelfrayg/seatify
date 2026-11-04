import { Pool } from "pg";
import dotenv from "dotenv";
import { ServiceResponse, SeatStatus } from "../../types";

dotenv.config();

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: Number(process.env.DB_PORT),
});

export async function checkKeyExists(key: string): Promise<boolean> {
    try {
        const query = "SELECT COUNT(*) FROM idempotency_keys WHERE key_value = $1;";
        const values = [key];
        const result = await pool.query(query, values);
        return parseInt(result.rows[0].count, 10) == 1;
    } catch (error) {
        console.error("Error checking key existence:", error);
        return false;
    }
}