import { NextRequest } from "next/server";
import { db } from "@/src/db/index"
import { usersTable } from "@/src/db/schema";

// create new user with id
export async function POST(request: NextRequest) {
    const {id, username} = await request.json();

    const data = await db.insert(usersTable).values({id : id, username : username}).returning({id : usersTable.id});

    if (data == undefined) {
        return Response.json({ error: "Error adding user." }, { status: 500 });
    } else {
        return Response.json(data);
    }
}