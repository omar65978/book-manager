import { z } from "zod";
import { GENRES } from "@/types";

const currentYear = new Date().getFullYear();

const imageUrl = z.string().trim().refine(
  (value) => {
    if (!value) return true;
    try {
      const url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  },
  "Enter a valid image URL",
);

export const bookSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200, "Title is too long"),
  author: z.string().trim().min(1, "Author is required").max(120, "Author is too long"),
  year: z.preprocess(
    (value) => {
      if (value === "" || value === null || value === undefined) return undefined;
      return typeof value === "string" ? Number(value) : value;
    },
    z
      .number({ invalid_type_error: "Year is required" })
      .int("Year must be a whole number")
      .min(1450, "Year seems too early")
      .max(currentYear + 1, `Year can't be after ${currentYear + 1}`),
  ),
  genre: z.enum(GENRES, { message: "Select a genre" }),
  read: z.boolean(),
  cover: imageUrl.optional(),
  tags: z
    .array(z.object({ value: z.string().trim().min(1, "Tag can't be empty") }))
    .optional(),
});

export const bookResponseSchema = z.object({
  id: z.coerce.number().int().positive(),
  title: z.string().trim().min(1),
  author: z.string().trim().min(1),
  year: z.coerce.number().int(),
  genre: z.enum(GENRES),
  read: z.boolean(),
  cover: imageUrl.optional(),
  tags: z.array(z.string().trim().min(1)).optional(),
});

export type BookFormValues = z.infer<typeof bookSchema>;
