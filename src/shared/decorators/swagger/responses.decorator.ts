import { applyDecorators, HttpStatus } from '@nestjs/common';
import { ApiResponse, ApiResponseOptions } from '@nestjs/swagger';

export type SwaggerResponsesInput<
  R extends keyof typeof HttpStatus = keyof typeof HttpStatus,
> = keyof typeof HttpStatus extends R
  ? Partial<Record<R, ApiResponseOptions>>
  : Record<R, ApiResponseOptions>;

export function SwaggerReponses(
  responses: SwaggerResponsesInput,
  defaults: ApiResponseOptions = {},
) {
  const decorators = Object.entries(responses).map(([statusName, response]) =>
    ApiResponse({
      ...defaults,
      ...response,
      status: HttpStatus[statusName],
      description: response.description
        ? `${statusName} - ${response.description}`
        : statusName,
    }),
  );

  return applyDecorators(...decorators);
}
