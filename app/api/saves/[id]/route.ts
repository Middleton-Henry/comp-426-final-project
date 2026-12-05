import { NextRequest } from "next/server";
import { db } from "@/src/db/index"
import { savesTable } from "@/src/db/schema";
import { supabase } from "@/lib/supabase";
import { eq } from "drizzle-orm";

// return data for save by id
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const parameters = await params;
    const id = Number(parameters.id);
    const data = await db.query.savesTable.findFirst({where: {id : id}});
    if (data == undefined) {
        return Response.json({ error: "Error getting save." }, { status: 500 })
    } else {
        return Response.json(data);
    }
}


// delete new save
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const session = await supabase.auth.getSession()
        .then(({data}) => {
            return data.session;
        });

    if (session == null) {
        return Response.json({ error: "Unauthorized user." }, { status: 401 });
    }

    const parameters = await params;
    const id = Number(parameters.id);
    const saveData = await db.query.savesTable.findFirst({where: {id : id}});

    if (saveData?.userId != session.user.id) {
        return Response.json({ error: "Unauthorized user." }, { status: 401 });
    }

    const data = await db.delete(savesTable).where(eq(savesTable.id, id)).returning({id : savesTable.id});

    if (data == undefined) {
        return Response.json({ error: "Error removing save." }, { status: 500 });
    } else {
        return Response.json(data);
    }
}