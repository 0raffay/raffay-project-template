import { __slugCamel__Paths, type __Entity__, type __Entity__ListQuery, type __Entity__ListResponse } from '@__project__/contracts';
import { api } from '@/lib/api';

export const __slugCamel__Service = {
  list: (params: __Entity__ListQuery, signal?: AbortSignal) =>
    api.get<__Entity__ListResponse>(__slugCamel__Paths.list(), { params, signal }).then((r) => r.data),
  get: (id: string, signal?: AbortSignal) =>
    api.get<__Entity__>(__slugCamel__Paths.detail(id), { signal }).then((r) => r.data),
};
