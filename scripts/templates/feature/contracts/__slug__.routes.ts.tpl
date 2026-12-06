// Path segments shared by the api controller (decorators) and the web service (full paths).
export const __SLUG___ROUTES = {
  base: '__slug__',
  byId: ':id',
} as const;

export const __slugCamel__Paths = {
  list: () => '/v1/__slug__',
  detail: (id: string) => `/v1/__slug__/${id}`,
};
