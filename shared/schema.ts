import { z } from "zod";

export const fileMetadataSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.string(),
  size: z.number(),
  data: z.string(), // base64 encoded file data
  timestamp: z.number(),
  userId: z.string(),
});

export type FileMetadata = z.infer<typeof fileMetadataSchema>;

export const insertFileMetadataSchema = fileMetadataSchema.omit({ id: true });
export type InsertFileMetadata = z.infer<typeof insertFileMetadataSchema>;

export const users = {
  id: "",
  username: "",
  password: "",
};

export type User = {
  id: string;
  username: string;
  password: string;
};

export type InsertUser = Omit<User, "id">;