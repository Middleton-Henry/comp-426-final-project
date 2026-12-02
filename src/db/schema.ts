
import {
  integer, pgTable, primaryKey, serial, text, timestamp,
} from "drizzle-orm/pg-core";

export const usersTable = pgTable("users", {
  id: text("id").primaryKey(),
  username: text("username").notNull(),
});

export const gamesTable = pgTable("games", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  platform: text("platform")
});

export const savesTable = pgTable("saves", {
  id: serial("id").primaryKey(),
  description: text("description").notNull(),
  userId: text("user_id").notNull().references(() => usersTable.id, {
    onDelete: "cascade",
  }),
  gameId: integer("game_id").notNull().references(() => gamesTable.id, {
    onDelete: "cascade",
  }),
  gameVersion: text("game_version"),
  uploadDate: timestamp("upload_date").notNull(),
  fileUrl: timestamp("file_url").notNull(),
});

export const favoritesTable = pgTable("favorites", {
    gameId: integer("game_id")
      .notNull()
      .references(() => gamesTable.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.gameId, t.userId] })],
);