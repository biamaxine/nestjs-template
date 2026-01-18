import { ApiProperty } from '@nestjs/swagger';

import * as meta from '../package.json';

export class ApiMetadata {
  private static instance?: ApiMetadata;

  @ApiProperty() title: string = meta.name;
  @ApiProperty() description: string = meta.description;
  @ApiProperty() version: string = meta.version;
  @ApiProperty() author: string = meta.author;
  @ApiProperty() email: string = meta.email;
  @ApiProperty() github: string = meta.github;

  private constructor() {}

  static getInstance(): ApiMetadata {
    if (!ApiMetadata.instance) ApiMetadata.instance = new ApiMetadata();
    return ApiMetadata.instance;
  }
}

export const API_METADATA = ApiMetadata.getInstance();
