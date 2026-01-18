import { HttpStatus } from '@nestjs/common';

import { API_METADATA, ApiMetadata } from './api.metadata';
import { SwaggerResponsesInput } from './shared/decorators/swagger/responses.decorator';
import { SwaggerRouteInput } from './shared/decorators/swagger/route.decorator';

const READ: SwaggerRouteInput<{
  responses: SwaggerResponsesInput<'OK'>;
}> = {
  summary: 'Retorna os metadados da API',
  statusCode: HttpStatus.OK,
  responses: {
    OK: {
      description: 'Metadados da API foram retornados com sucesso',
      type: ApiMetadata,
      example: API_METADATA,
    },
  },
};

export default { READ };
