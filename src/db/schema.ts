import {
  pgTable,
  serial,
  text,
  timestamp,
  integer,
  jsonb,
  boolean,
  varchar,
  pgEnum,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const userRoleEnum = pgEnum("user_role", [
  "student",
  "researcher",
  "professional",
  "admin",
]);

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  role: userRoleEnum("role").notNull().default("researcher"),
  avatarUrl: text("avatar_url"),
  storageUsed: integer("storage_used").notNull().default(0),
  storageLimit: integer("storage_limit").notNull().default(1073741824), // 1GB
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const documents = pgTable("documents", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 500 }).notNull(),
  filename: varchar("filename", { length: 500 }).notNull(),
  fileType: varchar("file_type", { length: 50 }).notNull(),
  fileSize: integer("file_size").notNull(),
  content: text("content").notNull(),
  summary: text("summary"),
  authors: text("authors"),
  year: integer("year"),
  keywords: text("keywords"),
  citations: jsonb("citations").$type<Citation[]>(),
  metadata: jsonb("metadata").$type<Record<string, unknown>>(),
  uploadedAt: timestamp("uploaded_at").notNull().defaultNow(),
});

export type Citation = {
  id: string;
  inText: string;
  full: string;
  format: "APA" | "IEEE" | "MLA" | "Chicago" | "Harvard";
};

export const conversations = pgTable("conversations", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 500 }).notNull().default("New Chat"),
  documentIds: jsonb("document_ids").$type<number[]>().notNull().default([]),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id")
    .notNull()
    .references(() => conversations.id, { onDelete: "cascade" }),
  role: varchar("role", { length: 50 }).notNull(), // user | assistant | system
  content: text("content").notNull(),
  citations: jsonb("citations").$type<number[]>().default([]),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const researchProjects = pgTable("research_projects", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 500 }).notNull(),
  topic: text("topic").notNull(),
  abstract: text("abstract"),
  introduction: text("introduction"),
  methodology: text("methodology"),
  results: text("results"),
  discussion: text("discussion"),
  conclusion: text("conclusion"),
  futureWork: text("future_work"),
  literatureReview: text("literature_review"),
  researchGaps: text("research_gaps"),
  references: jsonb("references").$type<Citation[]>().default([]),
  documentIds: jsonb("document_ids").$type<number[]>().default([]),
  status: varchar("status", { length: 50 }).notNull().default("draft"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const knowledgeNodes = pgTable("knowledge_nodes", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  documentId: integer("document_id").references(() => documents.id, {
    onDelete: "cascade",
  }),
  label: varchar("label", { length: 255 }).notNull(),
  type: varchar("type", { length: 50 }).notNull().default("concept"),
  x: integer("x").notNull().default(0),
  y: integer("y").notNull().default(0),
  size: integer("size").notNull().default(20),
  cluster: varchar("cluster", { length: 100 }),
});

export const knowledgeEdges = pgTable("knowledge_edges", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  sourceId: integer("source_id")
    .notNull()
    .references(() => knowledgeNodes.id, { onDelete: "cascade" }),
  targetId: integer("target_id")
    .notNull()
    .references(() => knowledgeNodes.id, { onDelete: "cascade" }),
  label: varchar("label", { length: 255 }),
  weight: integer("weight").notNull().default(1),
});

export const activityLog = pgTable("activity_log", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 50 }).notNull(),
  description: text("description").notNull(),
  metadata: jsonb("metadata").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const searchHistory = pgTable("search_history", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  query: text("query").notNull(),
  type: varchar("type", { length: 50 }).notNull().default("semantic"),
  results: jsonb("results"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const apiUsage = pgTable("api_usage", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, {
    onDelete: "set null",
  }),
  endpoint: varchar("endpoint", { length: 255 }).notNull(),
  model: varchar("model", { length: 100 }),
  promptTokens: integer("prompt_tokens").notNull().default(0),
  completionTokens: integer("completion_tokens").notNull().default(0),
  totalTokens: integer("total_tokens").notNull().default(0),
  cost: integer("cost").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Seed default user
export const seedDefaultUser = sql`
  INSERT INTO users (email, name, role)
  VALUES ('demo@research.ai', 'Demo Researcher', 'researcher')
  ON CONFLICT (email) DO NOTHING;
`;
