import {
  boolean,
  date,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  unique,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  clerkId: text("clerk_id").notNull().unique(),
  email: text("email"),
  preferredName: text("preferred_name"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const userPreferences = pgTable("user_preferences", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  studyDuration: integer("study_duration").default(25).notNull(),
  breakType: text("break_type").default("choice").notNull(),
  musicPreference: text("music_preference").default("ambient").notNull(),
  aiPersonalization: boolean("ai_personalization").default(true).notNull(),
  notifications: boolean("notifications").default(true).notNull(),
  theme: text("theme").default("light").notNull(),
}, (table) => ({ userUnique: unique().on(table.userId) }));

export const aiMemory = pgTable("ai_memory", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  memoryKey: text("memory_key").notNull(),
  memoryValue: text("memory_value").notNull(),
  approved: boolean("approved").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({ memoryUnique: unique().on(table.userId, table.memoryKey) }));

export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  dueAt: timestamp("due_at"),
  status: text("status").default("todo").notNull(),
  priority: text("priority").default("medium").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const exams = pgTable("exams", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  subject: text("subject").notNull(),
  examAt: timestamp("exam_at"),
  difficulty: text("difficulty").default("medium").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const examTopics = pgTable("exam_topics", {
  id: serial("id").primaryKey(),
  examId: integer("exam_id").notNull().references(() => exams.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  detail: text("detail"),
  priority: integer("priority").default(1).notNull(),
  completed: boolean("completed").default(false).notNull(),
  difficulty: text("difficulty").default("medium").notNull(),
});

export const checkIns = pgTable("check_ins", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  activity: text("activity").notNull(),
  mood: text("mood").notNull(),
  availableMinutes: integer("available_minutes").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const studySessions = pgTable("study_sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  examId: integer("exam_id").references(() => exams.id, { onDelete: "set null" }),
  topicId: integer("topic_id").references(() => examTopics.id, { onDelete: "set null" }),
  plannedMinutes: integer("planned_minutes").notNull(),
  actualMinutes: integer("actual_minutes"),
  status: text("status").default("active").notNull(),
  xpEarned: integer("xp_earned").default(0).notNull(),
  startedAt: timestamp("started_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

export const breakSessions = pgTable("break_sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  studySessionId: integer("study_session_id").references(() => studySessions.id, { onDelete: "set null" }),
  type: text("type").notNull(),
  plannedMinutes: integer("planned_minutes").notNull(),
  actualMinutes: integer("actual_minutes"),
  feedbackMood: text("feedback_mood"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

export const musicSongs = pgTable("music_songs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  artist: text("artist").notNull(),
  durationSeconds: integer("duration_seconds").notNull(),
  audioUrl: text("audio_url").notNull(),
  isFavorite: boolean("is_favorite").default(false).notNull(),
});

export const musicPlaylists = pgTable("music_playlists", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
});

export const musicPlaylistSongs = pgTable("music_playlist_songs", {
  playlistId: integer("playlist_id").notNull().references(() => musicPlaylists.id, { onDelete: "cascade" }),
  songId: integer("song_id").notNull().references(() => musicSongs.id, { onDelete: "cascade" }),
}, (table) => ({ pairUnique: unique().on(table.playlistId, table.songId) }));

export const progress = pgTable("progress", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  totalXp: integer("total_xp").default(0).notNull(),
  currentStreak: integer("current_streak").default(0).notNull(),
  lastActiveDate: date("last_active_date"),
  studyMinutes: integer("study_minutes").default(0).notNull(),
  tasksCompleted: integer("tasks_completed").default(0).notNull(),
  wellnessCompleted: integer("wellness_completed").default(0).notNull(),
  scenariosCompleted: integer("scenarios_completed").default(0).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({ userUnique: unique().on(table.userId) }));

export const achievements = pgTable("achievements", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  key: text("key").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  earnedAt: timestamp("earned_at").defaultNow().notNull(),
}, (table) => ({ keyUnique: unique().on(table.userId, table.key) }));

export const aiConversations = pgTable("ai_conversations", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  status: text("status").default("active").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const sessionMessages = pgTable("session_messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id").notNull().references(() => aiConversations.id, { onDelete: "cascade" }),
  role: text("role").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const wellnessActivities = pgTable("wellness_activities", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  kind: text("kind").notNull(),
  active: boolean("active").default(true).notNull(),
});

export const wellnessCompletions = pgTable("wellness_completions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  activityId: integer("activity_id").notNull().references(() => wellnessActivities.id, { onDelete: "cascade" }),
  feedbackMood: text("feedback_mood"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const scenarios = pgTable("scenarios", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  situation: text("situation").notNull(),
  choices: jsonb("choices").notNull(),
  feedbackByChoice: jsonb("feedback_by_choice").notNull(),
  xpReward: integer("xp_reward").default(10).notNull(),
  active: boolean("active").default(true).notNull(),
});

export const scenarioCompletions = pgTable("scenario_completions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  scenarioId: integer("scenario_id").notNull().references(() => scenarios.id, { onDelete: "cascade" }),
  choice: text("choice").notNull(),
  feedback: text("feedback"),
  xpEarned: integer("xp_earned").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
// Export your models here. Add one export per file
// export * from "./posts";
//
// Each model/table should ideally be split into different files.
// Each model/table should define a Drizzle table, insert schema, and types:
//
//   import { pgTable, text, serial } from "drizzle-orm/pg-core";
//   import { createInsertSchema } from "drizzle-zod";
//   import { z } from "zod/v4";
//
//   export const postsTable = pgTable("posts", {
//     id: serial("id").primaryKey(),
//     title: text("title").notNull(),
//   });
//
//   export const insertPostSchema = createInsertSchema(postsTable).omit({ id: true });
//   export type InsertPost = z.infer<typeof insertPostSchema>;
//   export type Post = typeof postsTable.$inferSelect;

export {}