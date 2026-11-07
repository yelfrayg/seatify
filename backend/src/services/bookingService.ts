import dotenv from "dotenv";
import { ServiceResponse, SeatStatus } from "../../types";
import { v4 as uuidv4 } from "uuid";
import { db } from "../prisma/db";

dotenv.config();