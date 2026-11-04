import dotenv from "dotenv";
import { ServiceResponse, SeatStatus } from "../../types";
import { v4 as uuidv4 } from "uuid";
import { db } from "../prisma/db";

dotenv.config();


export async function getSeatsService(
    flightId: string,
): Promise<ServiceResponse<any[]>> {
    try {
        const seats = await db.orm.public.Seat.where({ flightId: flightId }).all();
        return {
            success: true,
            data: seats,
            error: null,
        };
    } catch (error) {
        console.error("Error fetching seats from database:", error);
        return {
            success: false,
            error: "Error fetching seats",
        };
    }
}

export async function reserveSeatService(
    flightId: string,
    seatId: string,
    action: string,
    currentVersion: number,
): Promise<ServiceResponse<any>> {
    try {
        let newStatus;

        if (action === "reserve") {
            newStatus = "RESERVED";
        } else if (action === "cancel") {
            newStatus = "FREE";
        } else if (action === "take") {
            newStatus = "TAKEN";
        }

        // Reihenfolge muss exakt zu den Platzhaltern $1, $2, $3, $4 passen
        const values = [newStatus, flightId, seatId, currentVersion];
        console.log("Values:", values);
        console.log("Query:", query);
        // const result = await pool.query(query, values);
        
        return {
            success: true,
            data: null,
            error: null,
        };
    } catch (error) {
        return {
            success: false,
            error: "Error updating seat status",
        };
    }
}

module.exports = {
    getSeatsService,
    reserveSeatService,
};
