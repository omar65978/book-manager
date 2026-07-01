import { z } from "zod";
import { GENRES } from "@/types";

const currentYear = new Date().getFullYear();

export const bookSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200, "Title is too long"),
  author: z.string().trim().min(1, "Author is required").max(120, "Author is too long"),
  year: z
    .coerce.number({ invalid_type_error: "Year is required" })
    .int("Year must be a whole number")
    .min(1450, "Year seems too early")
    .max(currentYear + 1, `Year can't be after ${currentYear + 1}`),
  genre: z.enum(GENRES, { message: "Select a genre" }),
  read: z.boolean(),
  cover: z
    .string()
    .trim()
    .url("Enter a valid image URL")
    .or(z.literal(""))
    .optional(),
  tags: z
    .array(z.object({ value: z.string().trim().min(1, "Tag can't be empty") }))
    .optional(),
});

export type BookFormValues = z.infer<typeof bookSchema>;
