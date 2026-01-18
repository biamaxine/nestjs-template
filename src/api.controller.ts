import { Controller, Get } from '@nestjs/common';

import { ApiMetadata } from './api.metadata';
import { ApiService } from './api.service';
import UserSwagger from './api.swagger';
import { SwaggerRoute } from './shared/decorators/swagger/route.decorator';

@Controller()
export class ApiController {
  constructor(private readonly service: ApiService) {}

  @Get()
  @SwaggerRoute(UserSwagger.READ)
  READ(): ApiMetadata {
    return this.service.read();
  }
}
