import { Body, Controller, Delete, Get, HttpCode, Param, Patch } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../auth/auth.decorators';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { AdminUsersService } from './admin-users.service';
import { AdminUserResponseDto } from './dto/admin-user-response.dto';
import { UpdateUserDto } from './dto/update-user.dto';

// Every endpoint is ADMIN-only.
@ApiTags('Admin / Users')
@Controller('v1/admin/users')
export class AdminUsersController {
  constructor(private readonly users: AdminUsersService) {}

  @Get()
  @Roles('ADMIN')
  @ApiOperation({ summary: 'List users', description: 'Returns all users with their roles. Admin only.' })
  @ApiOkResponse({ type: AdminUserResponseDto, isArray: true, description: 'All users' })
  findAll() {
    return this.users.findAll();
  }

  @Patch(':id')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Update a user', description: 'Assign a role and/or ban status. Admin only.' })
  @ApiParam({ name: 'id', type: String, example: 'cm9user000u8s8p2h9a1bc' })
  @ApiOkResponse({ type: AdminUserResponseDto, description: 'User updated' })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Invalid role' })
  update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.users.update(id, dto);
  }

  @Delete(':id')
  @Roles('ADMIN')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete a user', description: 'Removes a user and their articles. Admin only.' })
  @ApiParam({ name: 'id', type: String, example: 'cm9user000u8s8p2h9a1bc' })
  @ApiNoContentResponse({ description: 'User deleted' })
  remove(@Param('id') id: string) {
    return this.users.remove(id);
  }
}
