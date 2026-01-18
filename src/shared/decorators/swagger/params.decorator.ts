import { applyDecorators } from '@nestjs/common';
import { ApiParam, ApiParamOptions } from '@nestjs/swagger';

export type SwaggerParamsInput<K extends string = string> = Record<
  K,
  Partial<ApiParamOptions>
>;

export function SwaggerParams(
  params: SwaggerParamsInput,
  defaults: Partial<ApiParamOptions> = {},
) {
  const decorators = Object.entries(params).map(([name, param]) =>
    ApiParam({
      ...defaults,
      ...param,
      name,
    }),
  );

  return applyDecorators(...decorators);
}
