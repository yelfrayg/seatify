import { defineContract, now } from "@prisma/orm-postgres/contract-builder";

export const contract = defineContract(
    {},
    ({ field, model, rel, gen, type }) => {
        const User = model("User", {
            fields: {
                id: field.column(type.String()).id().column("id"),
                firstName: field.column(type.String()).column("first_name"),
                lastName: field.column(type.String()).column("last_name"),
                email: field.column(type.String()).unique(),
                passwordHash: field
                    .column(type.String())
                    .column("password_hash"),
            },
        }).sql({ table: "users" });

        const Seat = model("Seat", {
            fields: {
                id: field.column(type.String()).id().onCreate(gen.uuid()),
                flightId: field.column(type.String()).column("flight_id"),
                seatNumber: field.column(type.String()).column("seat_number"),
                status: field
                    .column(type.String())
                    .default("FREE")
                    .column("status"),
                version: field.column(type.Int()).default(0).column("version"),
                userId: field
                    .column(type.String())
                    .optional()
                    .column("user_id"),
                reservedAt: field
                    .column(type.DateTime())
                    .optional()
                    .column("reserved_at"),
            },
        }).sql({ table: "seats" });

        const IdempotentKey = model("IdempotentKey", {
            fields: {
                id: field.column(type.String()).id().onCreate(gen.uuid()),
                user_id: field.column(type.String()).column("user_id"),
                key_value: field.column(type.String()).column("key_value"),
                request_hash: field
                    .column(type.String())
                    .column("request_hash"),
                status: field
                    .column(type.String())
                    .default("PROCESSING")
                    .column("status"),
                status_code: field
                    .column(type.Int())
                    .optional()
                    .column("status_code"),
                created_at: field
                    .column(type.DateTime())
                    .default(now())
                    .column("created_at"),
                expires_at: field.column(type.DateTime()).column("expires_at"),
            },
        }).sql({ table: "idempotency_keys" });

        const Flight = model("Flight", {
            fields: {
                id: field.column(type.String()).id(),
                flightNumber: field
                    .column(type.String())
                    .column("flight_number"),
                startIATA: field.column(type.String()).column("start_short"),
                endIATA: field.column(type.String()).column("end_short"),
                startFull: field.column(type.String()).column("start_full"),
                endFull: field.column(type.String()).column("end_full"),
                departureTime: field
                    .column(type.TimestampString(3))
                    .column("departure_time"),
                arrivalTime: field
                    .column(type.TimestampString(3))
                    .column("arrival_time"),
            },
        }).sql({ table: "flights" });

        return {
            models: {
                Seat: Seat.relations({
                    user: rel.belongsTo(User, {
                        from: "userId",
                        to: "id",
                        optional: true,
                    }),
                    flight: rel.belongsTo(Flight, {
                        from: "flightId",
                        to: "id",
                    }),
                }),

                User: User.relations({
                    seats: rel.hasMany(Seat, { by: "userId" }),
                    idempotentKeys: rel.hasMany(IdempotentKey, {
                        by: "user_id",
                    }),
                }),

                Flight: Flight.relations({
                    seats: rel.hasMany(Seat, { by: "flightId" }),
                }),

                IdempotentKey: IdempotentKey.relations({
                    user: rel.belongsTo(User, {
                        from: "user_id",
                        to: "id",
                    }),
                }).sql({
                    table: "idempotency_keys",
                    indexes: [
                        {
                            name: "idx_user_key",
                            unique: true,
                            kind: "index",
                            type: "btree",
                            fields: ["user_id", "key_value"] as const,
                        },
                    ],
                }),
            },
        };
    },
);
