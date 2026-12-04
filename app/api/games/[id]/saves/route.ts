import { NextRequest } from "next/server";
import { db } from "@/src/db/index";
import { savesTable, usersTable } from "@/src/db/schema";
import { eq } from "drizzle-orm";

// return data for save by game id
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const gameId = Number(id);

        const rows = await db
            .select({
                id: savesTable.id,
                description: savesTable.description,
                userId: savesTable.userId,
                username: usersTable.username,
                gameId: savesTable.gameId,
                gameVersion: savesTable.gameVersion,
                uploadDate: savesTable.uploadDate,
                fileUrl: savesTable.fileUrl,
            })
            .from(savesTable)
            .leftJoin(usersTable, eq(savesTable.userId, usersTable.id))
            .where(eq(savesTable.gameId, gameId));

        return Response.json(rows);
    } catch (error) {
        console.error("GET saves by game id:", error);
        return Response.json({ error: "Error getting saves." }, { status: 500 });
    }
}