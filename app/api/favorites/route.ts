import { NextRequest } from "next/server";
import { db } from "@/src/db/index"
import { supabase } from "@/lib/supabase";
import { favoritesTable } from "@/src/db/schema";
import { eq } from "drizzle-orm";

// toggle favorite for authenticated user
export async function POST(request: NextRequest) {

    const {gameId, userId } = await request.json();

    const data = await db.query.favoritesTable.findFirst({where: {userId : userId, gameId : gameId}});

    if (data == undefined) {
        await db.insert(favoritesTable).values({userId : userId, gameId : gameId});
        return Response.json({});
    } else {
        await db.delete(favoritesTable).where(eq(favoritesTable.userId, userId) && eq(favoritesTable.gameId, gameId));
        return Response.json(data)
    }

}
