import dotenv from "dotenv";
import { ServiceResponse, SeatStatus } from "../../types";
import { v4 as uuidv4 } from "uuid";
import { db } from "../prisma/db";

dotenv.config();

export async function getFlightsService(): Promise<ServiceResponse<any[]>> {
    try {
        const flights = await db.orm.public.Flight.all()
        return {
            success: true,
            data: flights,
            error: null,
        };
    }
    catch (error) {
        return {
            success: false,
            data: [],
            error: "Error fetching flights",
        };
    }
}