import { Body, Controller, Get, Patch } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CurrentUser } from '../auth/auth.decorators';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { ProfileService } from './profile.service';
import { ProfileResponseDto } from './dto/profile-response.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

// No @Roles: any authenticated user manages their own profile.
@ApiTags('Profile')
@Controller('v1/profile')
export class ProfileController {
  constructor(private readonly profile: ProfileService) {}

  @Get()
  @ApiOperation({ summary: 'Get my profile', description: "The authenticated user's profile." })
  @ApiOkResponse({ type: ProfileResponseDto, description: 'Your profile' })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto, description: 'Authentication is required' })
  getMine(@CurrentUser('id') userId: string) {
    return this.profile.findProfile(userId);
  }

  @Patch()
  @ApiOperation({ summary: 'Update my profile', description: 'Edit your own profile fields.' })
  @ApiOkResponse({ type: ProfileResponseDto, description: 'Updated profile' })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Validation failed' })
  @ApiConflictResponse({ type: ErrorResponseDto, description: 'Username already taken' })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto, description: 'Authentication is required' })
  update(@CurrentUser('id') userId: string, @Body() dto: UpdateProfileDto) {
    return this.profile.updateProfile(userId, dto);
  }
}
