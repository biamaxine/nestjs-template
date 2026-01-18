import { applyDecorators, HttpCode, HttpStatus } from '@nestjs/common';
import {
  ApiOperation,
  ApiOperationOptions,
  ApiParamOptions,
  ApiQueryOptions,
  ApiResponseOptions,
} from '@nestjs/swagger';

import { SwaggerParams, SwaggerParamsInput } from './params.decorator';
import { SwaggerQueries, SwaggerQueriesInput } from './queries.decorator';
import { SwaggerReponses, SwaggerResponsesInput } from './responses.decorator';

interface ISwaggerRoute {
  params?: SwaggerParamsInput;
  queries?: SwaggerQueriesInput;
  responses?: SwaggerResponsesInput;
}

export type SwaggerRouteInput<T extends ISwaggerRoute> = Omit<
  ApiOperationOptions,
  'responses'
> & { statusCode?: HttpStatus } & T;

export interface SwaggerRouteDefaults {
  param?: Partial<ApiParamOptions>;
  query?: Partial<ApiQueryOptions>;
  response?: ApiResponseOptions;
}

export function SwaggerRoute<T extends ISwaggerRoute = {}>(
  route: SwaggerRouteInput<T>,
  defaults: SwaggerRouteDefaults = {},
) {
  const { statusCode, params, queries, responses, ...operation } = route;
  const decorators = [ApiOperation(operation)];

  if (statusCode) decorators.push(HttpCode(statusCode));

  if (params) decorators.push(SwaggerParams(params, defaults.param));
  if (queries) decorators.push(SwaggerQueries(queries, defaults.query));
  if (responses) decorators.push(SwaggerReponses(responses, defaults.response));

  return applyDecorators(...decorators);
}
