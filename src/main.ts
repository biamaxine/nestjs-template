import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import morgan from 'morgan';

import { API_METADATA } from './api.metadata';
import { ApiModule } from './api.module';
import { ExceptionsFilter } from './shared/filters/exceptions.filter';
import { ClearCacheMiddleware } from './shared/middlewares/clear-cache.middleware';

async function bootstrap() {
  const api = await NestFactory.create(ApiModule);

  api.useGlobalFilters(new ExceptionsFilter());

  api.use(ClearCacheMiddleware);

  const config = new DocumentBuilder()
    .setTitle(API_METADATA.title)
    .setDescription(API_METADATA.description)
    .setVersion(API_METADATA.version)
    .setContact(API_METADATA.email, API_METADATA.github, API_METADATA.email)
    .build();
  const documentFactory = () => SwaggerModule.createDocument(api, config);
  SwaggerModule.setup('api', api, documentFactory);

  api.use(morgan('dev'));

  await api.listen(process.env.PORT ?? 3000);
}

bootstrap().catch(console.error);
