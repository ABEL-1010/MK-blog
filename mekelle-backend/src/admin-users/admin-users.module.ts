import { Module } from '@nestjs/common';
import { AdminAuditController } from './admin-audit.controller';
import { AdminSessionsController } from './admin-sessions.controller';
import { AdminUsersController } from './admin-users.controller';
import { AdminUsersService } from './admin-users.service';

@Module({
  controllers: [AdminUsersController, AdminSessionsController, AdminAuditController],
  providers: [AdminUsersService],
})
export class AdminUsersModule {}
