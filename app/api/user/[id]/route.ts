import { NextRequest } from "next/server";
import { db } from "@/src/db/index"

// return data for user by id
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
    const param = await params;
    const data = await db.query.usersTable.findFirst({where: {id : param.id}});
    console.log(data)

    return Response.json({id: data?.id, username: data?.username});
}