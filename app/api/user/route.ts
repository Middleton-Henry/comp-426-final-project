import { NextRequest } from "next/server";
import { db } from "@/src/db/index"
import { usersTable } from "@/src/db/schema";

// create new user with id
export async function POST(request: NextRequest) {
    try {
        const data = await request.json()

        const [returnValue] = await db.insert(usersTable).values({id : data.id, username : data.username}).returning({id : usersTable.id});

        return Response.json({id : returnValue.id,});
    } catch (err) {
        return Response.json({ error: "Failed to create user." }, { status: 500 });
    }
}