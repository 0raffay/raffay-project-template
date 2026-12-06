import { createZodDto } from 'nestjs-zod';
import {
  __entityCamel__ListQuerySchema,
  __entityCamel__ListResponseSchema,
  __entityCamel__Schema,
} from '@__project__/contracts';

export class __Entity__Dto extends createZodDto(__entityCamel__Schema) {}
export class __Entity__ListQueryDto extends createZodDto(__entityCamel__ListQuerySchema) {}
export class __Entity__ListResponseDto extends createZodDto(__entityCamel__ListResponseSchema) {}
