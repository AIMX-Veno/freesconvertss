import {
  bigint,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const conversions = pgTable(
  "conversions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    uid: text("uid").notNull(),
    ipHash: text("ip_hash").notNull(),
    url: text("url").notNull(),
    format: text("format").notNull(), // "mp3" | "mp4"
    quality: text("quality").notNull().default(""),
    title: text("title").notNull().default(""),
    status: text("status").notNull().default("processing"), // processing | done | error
    stage: text("stage").notNull().default("starting"),
    progress: integer("progress").notNull().default(0),
    error: text("error"),
    filePath: text("file_path"),
    fileName: text("file_name"),
    size: bigint("size", { mode: "number" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
  },
  (t) => [
    index("conversions_uid_idx").on(t.uid, t.format, t.createdAt),
    index("conversions_ip_idx").on(t.ipHash, t.format, t.createdAt),
  ],
);

export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject").notNull().default(""),
  message: text("message").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
