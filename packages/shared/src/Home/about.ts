import { z } from 'zod';

// Base fields: no defaults, so partial() is safe
const fields = {
  eyebrow: z.string().trim().min(1, 'Eyebrow is required').max(40),
  heading: z.string().trim().min(1, 'Heading is required').max(120),
  summary: z.string().trim().min(1, 'Summary is required').max(500),
  buttonText: z.string().trim().min(1).max(30),
  imgAlt: z.string().trim().max(150),
};

// CREATE: defaults apply here (first-time save)
export const createHomeAboutSectionSchema = z.object({
  ...fields,
  buttonText: fields.buttonText.default('Read Our Story'),
  imgAlt: fields.imgAlt.default(''),
});

// UPDATE: every field optional, no defaults, so omitted fields stay untouched
export const updateHomeAboutSectionSchema = z
  .object(fields)
  .partial()
  

export type CreateHomeAboutSectionInput = z.infer<typeof createHomeAboutSectionSchema>;
export type UpdateHomeAboutSectionInput = z.infer<typeof updateHomeAboutSectionSchema>;