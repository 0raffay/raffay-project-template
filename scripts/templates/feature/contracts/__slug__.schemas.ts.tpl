import { z } from 'zod';
import { idSchema, timestampSchema } from '../common/primitives';
import { paginatedResponse, paginationQuerySchema } from '../common/pagination.schema';

// The resource as the API returns it. Add fields from feature-plan.md §4 / database-schema.md.
export const __entityCamel__Schema = z.object({
  id: idSchema,
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
});

export const create__Entity__Schema = __entityCamel__Schema.pick({});
export const update__Entity__Schema = create__Entity__Schema.partial();

export const __entityCamel__ListQuerySchema = paginationQuerySchema.extend({
  q: z.string().trim().max(100).optional(),
});
export const __entityCamel__ListResponseSchema = paginatedResponse(__entityCamel__Schema);

export type __Entity__ = z.infer<typeof __entityCamel__Schema>;
export type Create__Entity__Input = z.infer<typeof create__Entity__Schema>;
export type Update__Entity__Input = z.infer<typeof update__Entity__Schema>;
export type __Entity__ListQuery = z.infer<typeof __entityCamel__ListQuerySchema>;
export type __Entity__ListResponse = z.infer<typeof __entityCamel__ListResponseSchema>;
