import { Controller, Get } from '@nestjs/common';

import { ApiMetadata } from './api.metadata';
import { ApiService } from './api.service';

@Controller()
export class ApiController {
  constructor(private readonly service: ApiService) {}

  @Get()
  READ(): ApiMetadata {
    return this.service.read();
  }
}
