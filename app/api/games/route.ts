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

// POST /api/games
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const title = String(body.title || "").trim();
    const platform = body.platform ? String(body.platform).trim() : null;

    if (!title) {
      return Response.json(
        { error: "Title is required." },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(gamesTable)
      .values({
        title: title,
        platform: platform,
      })
      .returning({
        id: gamesTable.id,
        title: gamesTable.title,
        platform: gamesTable.platform,
      });

    return Response.json(
      {
        ...created,
        saveCount: 0,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/games:", error);

    return Response.json(
      { error: "Failed to create game." },
      { status: 500 }
    );
  }
}