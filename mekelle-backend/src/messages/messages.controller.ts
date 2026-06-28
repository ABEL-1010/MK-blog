import { Body, Controller, Get, Post } from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CurrentUser } from '../auth/auth.decorators';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { MessagesService } from './messages.service';
import { MessageResponseDto } from './dto/message-response.dto';
import { SendMessageDto } from './dto/send-message.dto';

// Any signed-in user's own thread with the admins. No @Roles.
@ApiTags('Messages')
@Controller('v1/messages')
export class MessagesController {
  constructor(private readonly messages: MessagesService) {}

  @Get()
  @ApiOperation({ summary: 'My messages', description: 'My conversation thread with the admins.' })
  @ApiOkResponse({ type: MessageResponseDto, isArray: true, description: 'Messages, oldest first' })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto, description: 'Authentication is required' })
  async getMyThread(@CurrentUser('id') userId: string) {
    await this.messages.markRead(userId, 'writer');
    return this.messages.getThread(userId);
  }

  @Post()
  @ApiOperation({ summary: 'Message the admins', description: 'Send a message to the admins.' })
  @ApiCreatedResponse({ type: MessageResponseDto, description: 'Message sent' })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto, description: 'Authentication is required' })
  send(@CurrentUser('id') userId: string, @Body() dto: SendMessageDto) {
    return this.messages.sendAsWriter(userId, dto.body);
  }
}
