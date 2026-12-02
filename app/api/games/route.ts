import { NextRequest } from "next/server";
import { db } from "@/src/db/index"
import { gamesTable } from "@/src/db/schema";
import { supabase } from "@/lib/supabase";

// get all games
export async function GET(request: NextRequest) {

    const data = await db.query.gamesTable.findMany();

    if (data == undefined) {
        return Response.json({ error: "Error getting games." }, { status: 500 });
    } else {
        return Response.json(data);
    }
}

// create new game
export async function POST(request: NextRequest) {
    const session = await supabase.auth.getSession()
        .then(({data}) => {
            return data.session
        });

    if (session == null) {
        return Response.json({ error: "Unauthorized user." }, { status: 401 })
    }

    const {title, platform} = await request.json();

    const data = await db.insert(gamesTable).values({title : title, platform : platform}).returning({id : gamesTable.id});

    if (data == undefined) {
        return Response.json({ error: "Error adding game." }, { status: 500 });
    } else {
        return Response.json(data);
    }
}