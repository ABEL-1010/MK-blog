import { BadRequestException, Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/auth.decorators';
import { AuditAction } from '../generated/prisma/client';
import { AdminUsersService } from './admin-users.service';
import { AuditLogDto } from './dto/audit-log.dto';

const ACTIONS = Object.values(AuditAction);

// Append-only audit log — ADMIN only.
@ApiTags('Admin / Audit')
@Controller('v1/admin/audit-logs')
export class AdminAuditController {
  constructor(private readonly users: AdminUsersService) {}

  @Get()
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'List audit logs',
    description: 'Sign-in/out, role changes and article publishes. Admin only.',
  })
  @ApiQuery({ name: 'action', enum: AuditAction, required: false })
  @ApiOkResponse({ type: AuditLogDto, isArray: true, description: 'Audit entries, newest first' })
  list(@Query('action') action?: string) {
    if (action && !ACTIONS.includes(action as AuditAction)) {
      throw new BadRequestException(`Invalid action. Use one of: ${ACTIONS.join(', ')}`);
    }
    return this.users.listAuditLogs(action as AuditAction | undefined);
  }
}
