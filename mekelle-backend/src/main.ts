import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { fromNodeHeaders, toNodeHandler } from 'better-auth/node';
import * as express from 'express';
import { AppModule } from './app.module';
import { BETTER_AUTH, type Auth } from './auth/auth';
import { AuditAction } from './generated/prisma/client';
import { PrismaService } from './prisma/prisma.service';

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  // Better Auth needs the raw request stream, so disable Nest's body parser and
  // mount the auth handler before we add express.json() below.
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false,
  });

  const frontendUrl = process.env.FRONTEND_URL ?? 'http://localhost:3000';
  const port = Number(process.env.PORT ?? 3006);

  app.enableCors({ origin: [frontendUrl], credentials: true });

  // Route everything under /api/auth/* to Better Auth, untouched by Nest.
  const auth = app.get<Auth>(BETTER_AUTH);
  const prisma = app.get(PrismaService);
  const authHandler = toNodeHandler(auth);
  app.use((req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (req.originalUrl.startsWith('/api/auth')) {
      // Record SIGN_OUT before the session is destroyed (the cookie is still
      // valid at this point). Fire-and-forget so it never blocks the response.
      if (req.originalUrl.includes('/sign-out')) {
        void auth.api
          .getSession({ headers: fromNodeHeaders(req.headers) })
          .then((session) => {
            if (!session?.user) return;
            return prisma.auditLog.create({
              data: {
                action: AuditAction.SIGN_OUT,
                actorId: session.user.id,
                actorName: session.user.name ?? null,
                ip: req.ip ?? null,
              },
            });
          })
          .catch(() => undefined);
      }
      return authHandler(req, res);
    }
    next();
  });

  // Body parsing for the rest of the API (Nest controllers).
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.setGlobalPrefix('api');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Mekelle Blog API')
    .setDescription('Articles, reviews, categories and events API')
    .setVersion('1.0')
    .addServer(`http://localhost:${port}`, 'Local Development')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/swagger', app, document);

  await app.listen(port);
  logger.log(`Mekelle Blog API on http://localhost:${port}/api`);
  logger.log(`Swagger UI         http://localhost:${port}/api/swagger`);
  logger.log(`Better Auth        http://localhost:${port}/api/auth`);
}

void bootstrap();
