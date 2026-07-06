import { Controller, Delete, Get, HttpCode, Param } from '@nestjs/common';
import {
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../auth/auth.decorators';
import { AdminUsersService } from './admin-users.service';
import { AdminSessionDto } from './dto/admin-session.dto';

// Admin session log — ADMIN only.
@ApiTags('Admin / Sessions')
@Controller('v1/admin/sessions')
export class AdminSessionsController {
  constructor(private readonly users: AdminUsersService) {}

  @Get()
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'List sessions',
    description: 'All active login sessions with user, IP and device. Admin only.',
  })
  @ApiOkResponse({ type: AdminSessionDto, isArray: true, description: 'Sessions, newest first' })
  list() {
    return this.users.listSessions();
  }

  @Delete(':id')
  @Roles('ADMIN')
  @HttpCode(204)
  @ApiOperation({ summary: 'Revoke session', description: 'Sign out a session. Admin only.' })
  @ApiParam({ name: 'id', type: String })
  @ApiNoContentResponse({ description: 'Session revoked' })
  revoke(@Param('id') id: string) {
    return this.users.revokeSession(id);
  }
}
