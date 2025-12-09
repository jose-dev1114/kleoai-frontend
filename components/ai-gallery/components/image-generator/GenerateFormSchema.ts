import { z } from "zod";

export const generateFormSchema = z.object({
  inspirationImage: z.any().optional(),
  contextUrl: z.string().optional(),
  instructions: z.string().optional(),
  numberOfImages: z.string().min(1, "Please select the number of images to generate"),
  quality: z.string()
}).refine(data => data.inspirationImage || data.contextUrl || data.instructions, {
  message: "Please provide at least one of the following: Context URL, Inspiration Image, or Instructions.",
  path: ["root"]
});

export type GenerateFormValues = z.infer<typeof generateFormSchema>;
