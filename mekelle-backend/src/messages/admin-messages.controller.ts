import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser, Roles } from '../auth/auth.decorators';
import { MessagesService } from './messages.service';
import {
  MessageResponseDto,
  MessageThreadSummaryDto,
} from './dto/message-response.dto';
import { SendMessageDto } from './dto/send-message.dto';

// Admin inbox — every endpoint is ADMIN-only.
@ApiTags('Admin / Messages')
@Controller('v1/admin/messages')
export class AdminMessagesController {
  constructor(private readonly messages: MessagesService) {}

  @Get()
  @Roles('ADMIN')
  @ApiOperation({ summary: 'List threads', description: 'All writer threads with unread counts.' })
  @ApiOkResponse({ type: MessageThreadSummaryDto, isArray: true, description: 'Threads' })
  listThreads() {
    return this.messages.listThreads();
  }

  @Get(':userId')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Get a thread', description: "One writer's full conversation." })
  @ApiParam({ name: 'userId', type: String })
  @ApiOkResponse({ type: MessageResponseDto, isArray: true, description: 'Messages, oldest first' })
  async getThread(@Param('userId') userId: string) {
    await this.messages.markRead(userId, 'admin');
    return this.messages.getThread(userId);
  }

  @Post(':userId')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Reply to a writer', description: 'Send a reply in a writer thread.' })
  @ApiParam({ name: 'userId', type: String })
  @ApiCreatedResponse({ type: MessageResponseDto, description: 'Reply sent' })
  reply(
    @Param('userId') userId: string,
    @CurrentUser('id') adminId: string,
    @Body() dto: SendMessageDto,
  ) {
    return this.messages.replyAsAdmin(userId, adminId, dto.body);
  }
}
