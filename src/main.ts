import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './cart/http-exception.filter';

// Application bootstrap — wires global validation, error envelope, cookies, OpenAPI.
// ref: knowledge/07-architecture/api-naming-convention.md
async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  // Guest cart session cookie parsing (cart_session — ADR-001)
  app.use(cookieParser());

  // DTO validation at the boundary (coding-standard: validate at controller)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Contract error envelope { error: { code, message, request_id } }
  app.useGlobalFilters(new HttpExceptionFilter());

  // OpenAPI — single source of truth synced with decorators (@nestjs/swagger)
  const config = new DocumentBuilder()
    .setTitle('ecommerce-api — Cart')
    .setDescription('Guest cart API (FR-001, FR-002, FR-003)')
    .setVersion('1.0.0')
    .addTag('cart')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/v1/docs', app, document);

  await app.listen(process.env.PORT ?? 3000);
}

void bootstrap();
