import { defineRelations } from "drizzle-orm";
import * as schema from "./schema";

export const relations = defineRelations(schema, (r) => ({

  usersTable: {
    saves: r.many.savesTable({
      from: r.usersTable.id,
      to: r.savesTable.userId,
    }),
    favorites: r.many.gamesTable({
      from: r.usersTable.id.through(r.favoritesTable.userId),
      to: r.gamesTable.id.through(r.favoritesTable.gameId),
    }),
  },

  savesTable: {
    user: r.one.usersTable({
      from: r.savesTable.userId,
      to: r.usersTable.id,
    }),
    game: r.one.gamesTable({
      from: r.savesTable.gameId,
      to: r.gamesTable.id,
    }),
  },

  gamesTable: {
    saves: r.many.savesTable({
      from: r.gamesTable.id,
      to: r.savesTable.gameId,
    }),
    favorites: r.many.usersTable({
      from: r.gamesTable.id.through(r.favoritesTable.gameId),
      to: r.usersTable.id.through(r.favoritesTable.userId),
    }),
  },
}));
