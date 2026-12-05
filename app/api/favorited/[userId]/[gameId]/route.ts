import { NextRequest } from "next/server";
import { db } from "@/src/db/index"

// return data for user by id
export async function GET(request: NextRequest, { params }: { params: { userId: string, gameId: string } }) {
    const {userId, gameId} = await params;

    console.log("hello there");
    
    const data = await db.query.favoritesTable.findFirst({where: 
        {
            userId : userId,
            gameId: parseInt(gameId)
        }
    });
    
    
    if (data == undefined) {
        return Response.json({result: false})
    } else {
        return Response.json({result: true});
    }
}