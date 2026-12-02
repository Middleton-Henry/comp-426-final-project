import { NextRequest } from "next/server";
import { db } from "@/src/db/index"
import { savesTable } from "@/src/db/schema";
import { supabase } from "@/lib/supabase";

// create new save
export async function POST(request: NextRequest) {
    const session = await supabase.auth.getSession()
        .then(({data}) => {
            return data.session
        });

    if (session == null) {
        return Response.json({ error: "Unauthorized user." }, { status: 401 })
    }

    const userId = session.user.id;
    const {description, gameId, uploadDate, fileUrl} = await request.json();

    const data = await db.insert(savesTable).values({description : description, userId : userId, gameId : gameId, uploadDate : uploadDate, fileUrl : fileUrl}).returning({id : savesTable.id});

    if (data == undefined) {
        return Response.json({ error: "Error adding save." }, { status: 500 });
    } else {
        return Response.json(data);
    }
}