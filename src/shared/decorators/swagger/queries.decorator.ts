import { applyDecorators } from '@nestjs/common';
import { ApiQuery, ApiQueryOptions } from '@nestjs/swagger';

export type SwaggerQueriesInput<K extends string = string> = Record<
  K,
  Partial<ApiQueryOptions>
>;

export function SwaggerQueries(
  queries: SwaggerQueriesInput,
  defaults: Partial<ApiQueryOptions> = {},
) {
  const decorators = Object.entries(queries).map(([name, query]) =>
    ApiQuery({
      ...defaults,
      ...query,
      name,
    }),
  );

  return applyDecorators(...decorators);
}
