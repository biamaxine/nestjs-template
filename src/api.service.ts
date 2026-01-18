import { Injectable } from '@nestjs/common';
import { API_METADATA, ApiMetadata } from './api.metadata';

@Injectable()
export class ApiService {
  read(): ApiMetadata {
    return API_METADATA;
  }
}
