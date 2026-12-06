import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query';
import type { __Entity__ListQuery } from '@__project__/contracts';
import { __slugCamel__Keys } from './__slug__.keys';
import { __slugCamel__Service } from './__slug__.service';

export const __entityCamel__ListOptions = (params: __Entity__ListQuery) =>
  queryOptions({
    queryKey: __slugCamel__Keys.list(params),
    queryFn: ({ signal }) => __slugCamel__Service.list(params, signal),
    placeholderData: keepPreviousData,
  });

export const __entityCamel__Options = (id: string) =>
  queryOptions({
    queryKey: __slugCamel__Keys.detail(id),
    queryFn: ({ signal }) => __slugCamel__Service.get(id, signal),
  });

export const use__Slug__ = (params: __Entity__ListQuery) => useQuery(__entityCamel__ListOptions(params));
export const use__Entity__ = (id: string) => useQuery(__entityCamel__Options(id));
