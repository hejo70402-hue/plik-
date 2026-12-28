import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const users = pgTable(
  "users",
  {
    id: serial("id").primaryKey(),
    username: text("username").notNull(),
    usernameLower: text("username_lower").notNull(),
    passwordHash: text("password_hash").notNull(),
    salt: text("salt").notNull(),
    avatar: text("avatar").notNull().default("♞"),
    bio: text("bio").notNull().default(""),
    trainerId: text("trainer_id"),
    bullet: integer("bullet").notNull().default(100),
    blitz: integer("blitz").notNull().default(100),
    rapid: integer("rapid").notNull().default(100),
    peak: integer("peak").notNull().default(100),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("users_username_lower_idx").on(t.usernameLower)],
);

export const sessions = pgTable("sessions", {
  token: text("token").primaryKey(),
  userId: integer("user_id").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const games = pgTable("games", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  botId: text("bot_id").notNull(),
  botElo: integer("bot_elo").notNull(),
  color: text("color").notNull(), // w | b
  result: text("result").notNull(), // win | loss | draw
  reason: text("reason").notNull().default(""),
  category: text("category").notNull().default("rapid"), // bullet | blitz | rapid | unrated
  timeControl: text("time_control").notNull().default("10+0"),
  pgn: text("pgn").notNull().default(""),
  startFen: text("start_fen"),
  finalFen: text("final_fen").notNull().default(""),
  moveCount: integer("move_count").notNull().default(0),
  ratingBefore: integer("rating_before").notNull().default(100),
  ratingAfter: integer("rating_after").notNull().default(100),
  analyzed: boolean("analyzed").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const ratingHistory = pgTable("rating_history", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  category: text("category").notNull(),
  rating: integer("rating").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const friends = pgTable("friends", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(), // requester
  friendId: integer("friend_id").notNull(), // receiver
  status: text("status").notNull().default("pending"), // pending | accepted
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const clubs = pgTable(
  "clubs",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    nameLower: text("name_lower").notNull(),
    emblem: text("emblem").notNull().default("♛"),
    description: text("description").notNull().default(""),
    isPrivate: boolean("is_private").notNull().default(false),
    ownerId: integer("owner_id").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("clubs_name_lower_idx").on(t.nameLower)],
);

export const clubMembers = pgTable("club_members", {
  id: serial("id").primaryKey(),
  clubId: integer("club_id").notNull(),
  userId: integer("user_id").notNull(),
  role: text("role").notNull().default("member"), // owner | member
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const clubInvites = pgTable("club_invites", {
  id: serial("id").primaryKey(),
  clubId: integer("club_id").notNull(),
  userId: integer("user_id").notNull(), // invited user
  invitedBy: integer("invited_by").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const puzzleProgress = pgTable("puzzle_progress", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  key: text("key").notNull(), // e.g. daily-2026-01-01 or q-<puzzleId>
  attempts: integer("attempts").notNull().default(0),
  solved: boolean("solved").notNull().default(false),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const activity = pgTable("activity", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  type: text("type").notNull(), // opening | analysis | lesson | checkers_win | fourp_win | dummies_win
  ref: text("ref").notNull().default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
