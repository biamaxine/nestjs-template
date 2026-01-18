import { Test, TestingModule } from '@nestjs/testing';

import { ApiController } from './api.controller';
import { API_METADATA } from './api.metadata';
import { ApiService } from './api.service';

describe('AppController', () => {
  let apiController: ApiController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [ApiController],
      providers: [ApiService],
    }).compile();

    apiController = app.get<ApiController>(ApiController);
  });

  describe('root', () => {
    it('Simulação deve estar definida', () => {
      expect(apiController).toBeDefined();
    });

    it('Simulação deve retornar os metadados da API', () => {
      expect(apiController.READ()).toBe(API_METADATA);
    });
  });
});
