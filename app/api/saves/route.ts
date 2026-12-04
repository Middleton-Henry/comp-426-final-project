import { NextRequest } from "next/server";
import { db } from "@/src/db/index";
import { savesTable } from "@/src/db/schema";
import { supabase } from "@/lib/supabase";

// create new save
export async function POST(request: NextRequest) {
    const authHeader = request.headers.get("authorization");
    const token = authHeader?.replace(/^Bearer\s+/i, "");

    if (!token) {
        return Response.json({ error: "Unauthorized user." }, { status: 401 });
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
        return Response.json({ error: "Unauthorized user." }, { status: 401 });
    }

    const userId = user.id;
    const formData = await request.formData();

    const description = String(formData.get("description") || "");
    const gameId = Number(formData.get("gameId"));
    const gameVersion = String(formData.get("gameVersion") || "");
    const uploadDate = new Date();
    const file = formData.get("file");

    if (!description || !gameId || !file || typeof file === "string") {
        return Response.json({ error: "Missing required fields or file." }, { status: 400 });
    }

    const filePath = `${userId}/${gameId}/${Date.now()}-${file.name}`;
    const { error: uploadError } = await supabase.storage
        .from("save-files")
        .upload(filePath, file);

    if (uploadError) {
        return Response.json({ error: uploadError.message }, { status: 500 });
    }

    const { data: urlData } = supabase.storage
        .from("save-files")
        .getPublicUrl(filePath);

    const fileUrl = urlData.publicUrl;

    const data = await db.insert(savesTable).values({
        description: description,
        userId: userId,
        gameId: gameId,
        gameVersion: gameVersion || null,
        uploadDate: uploadDate,
        fileUrl: fileUrl
    }).returning({ id: savesTable.id });

    if (data == undefined || data.length === 0) {
        return Response.json({ error: "Error adding save." }, { status: 500 });
    } else {
        return Response.json(data[0]);
    }
}