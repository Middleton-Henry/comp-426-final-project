
import { NextRequest } from "next/server";
import { db } from "@/src/db/index";
import { gamesTable, savesTable } from "@/src/db/schema";
import { count, eq } from "drizzle-orm";

// GET /api/games
export async function GET() {
  try {
    const games = await db
      .select({
        id: gamesTable.id,
        title: gamesTable.title,
        platform: gamesTable.platform,
        saveCount: count(savesTable.id),
      })
      .from(gamesTable)
      .leftJoin(savesTable, eq(gamesTable.id, savesTable.gameId))
      .groupBy(
        gamesTable.id,
        gamesTable.title,
        gamesTable.platform
      );

    return Response.json(games);
  } catch (error) {
    console.error("GET /api/games:", error);

    return Response.json(
      { error: "Failed to retrieve games." },
      { status: 500 }
    );
  }
}
