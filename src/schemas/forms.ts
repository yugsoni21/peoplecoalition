import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().min(2, "Please enter your name").max(120),
  email: z.string().email("Valid email required"),
  subject: z.string().max(200).optional(),
  message: z.string().min(10, "Please share a bit more detail").max(8000),
  website: z.string().max(0).optional(), // honeypot — must be empty
});

export const newsletterSchema = z.object({
  email: z.string().email("Valid email required"),
  source: z.string().max(100).optional(),
  company: z.string().max(0).optional(), // honeypot
});

export type ContactInput = z.infer<typeof contactSchema>;
export type NewsletterInput = z.infer<typeof newsletterSchema>;
