import { NextRequest } from "next/server";
import { db } from "@/src/db/index"

// return data for game by id
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const parameters = await params;
    const id = Number(parameters.id);
    
    const data = await db.query.gamesTable.findFirst({where: {id : id}});
    
    if (data == undefined) {
        return Response.json({ error: "Error getting game." }, { status: 500 })
    } else {
        return Response.json(data);
    }
}