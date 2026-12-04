import { NextRequest } from "next/server";
import { db } from "@/src/db/index"

// return data for user by id
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
    const { id } = await params;
    const data = await db.query.favoritesTable.findMany({where: {userId : id}});
    
    if (data == undefined) {
        return Response.json({ error: "Error getting favorites." }, { status: 500 })
    } else {
        return Response.json(data);
    }

}