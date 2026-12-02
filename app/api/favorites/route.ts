import { NextRequest } from "next/server";
import { db } from "@/src/db/index"
import { supabase } from "@/lib/supabase";
import { favoritesTable } from "@/src/db/schema";
import { eq } from "drizzle-orm";

// return all games favorited by authorized user
export async function GET(request: NextRequest) {
    const session = await supabase.auth.getSession()
        .then(({data}) => {
            return data.session
        });

    if (session == null) {
        return Response.json({ error: "Unauthorized user." }, { status: 401 })
    }

    const userId = session.user.id

    const data = await db.query.favoritesTable.findMany({where: {userId : userId}});

    if (data == undefined) {
        return Response.json({ error: "Error getting favorites." }, { status: 500 })
    } else {
         return Response.json(data);
    }
}

// toggle favorite for authenticated user
export async function POST(request: NextRequest) {
    const session = await supabase.auth.getSession()
        .then(({data}) => {
            return data.session
        });

    if (session == null) {
        return Response.json({ error: "Unauthorized user." }, { status: 401 })
    }

    const userId = session.user.id
    const { gameId } = await request.json()

    const data = await db.query.favoritesTable.findFirst({where: {userId : userId, gameId : gameId}});

    if (data == undefined) {
        await db.delete(favoritesTable).where(eq(favoritesTable.userId, userId) && eq(favoritesTable.gameId, gameId));
    } else {
        await db.insert(favoritesTable).values({userId : userId, gameId : gameId});
    }

    return Response.json(data)
}
