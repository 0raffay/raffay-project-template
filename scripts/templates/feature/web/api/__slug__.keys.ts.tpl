import type { __Entity__ListQuery } from '@__project__/contracts';

export const __slugCamel__Keys = {
  all: ['__slug__'] as const,
  lists: () => [...__slugCamel__Keys.all, 'list'] as const,
  list: (params: __Entity__ListQuery) => [...__slugCamel__Keys.lists(), params] as const,
  details: () => [...__slugCamel__Keys.all, 'detail'] as const,
  detail: (id: string) => [...__slugCamel__Keys.details(), id] as const,
};
