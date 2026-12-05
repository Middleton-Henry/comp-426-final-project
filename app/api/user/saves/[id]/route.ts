import { NextRequest } from "next/server";
import { db } from "@/src/db/index"

// return data for save by user id
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const data = await db.query.savesTable.findMany({
        where: {userId : id},
        with: {
            game: true
        }
    });
    
    if (data == undefined) {
        return Response.json({ error: "Error getting saves." }, { status: 500 })
    } else {
        return Response.json(data);
    }
}