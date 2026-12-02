import { NextRequest } from "next/server";
import { db } from "@/src/db/index"

// return data for game by id
export async function GET(request: NextRequest, { params }: { params: { id: number } }) {
    const parameters = await params;
    const data = await db.query.gamesTable.findFirst({where: {id : parameters.id}});
    console.log(data)
    
    if (data == undefined) {
        return Response.json({ error: "Error getting game." }, { status: 500 })
    } else {
        return Response.json(data);
    }
}