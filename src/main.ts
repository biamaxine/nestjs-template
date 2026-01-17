import { NestFactory } from '@nestjs/core';
import { ApiModule } from './api.module';

async function bootstrap() {
  const api = await NestFactory.create(ApiModule);
  await api.listen(process.env.PORT ?? 3000);
}

bootstrap().catch(console.error);
