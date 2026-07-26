import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Enter your name."),
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

export const campaignSchema = z.object({
  title: z.string().trim().min(1, "Give your campaign a title.").max(120),
});

export const MAX_RIBBON_BYTES = 5 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];

export function validateImageFile(file: File): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return "File must be a PNG, JPG, or WEBP image.";
  }
  if (file.size > MAX_RIBBON_BYTES) {
    return "Image must be 5MB or smaller.";
  }
  return null;
}
