import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Public, Roles } from '../auth/auth.decorators';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { ConfessionsService } from './confessions.service';
import {
  ConfessionCommentDto,
  ConfessionResponseDto,
} from './dto/confession-response.dto';
import { CreateConfessionDto } from './dto/create-confession.dto';
import { CreateConfessionCommentDto } from './dto/create-confession-comment.dto';

@ApiTags('Confessions')
@Controller('v1/confessions')
export class ConfessionsController {
  constructor(private readonly confessions: ConfessionsService) {}

  @Get()
  @Public()
  @ApiOperation({
    summary: 'List confessions',
    description: 'The anonymous confession wall, newest first, with comments.',
  })
  @ApiOkResponse({ type: ConfessionResponseDto, isArray: true })
  list() {
    return this.confessions.list();
  }

  @Post()
  @Public()
  @ApiOperation({
    summary: 'Post a confession',
    description: 'Anonymously share a confession. No account required.',
  })
  @ApiCreatedResponse({ type: ConfessionResponseDto })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Validation failed' })
  create(@Body() dto: CreateConfessionDto) {
    return this.confessions.create(dto);
  }

  @Post(':id/comments')
  @Public()
  @ApiOperation({
    summary: 'Comment on a confession',
    description: 'Anonymously add a comment to a confession.',
  })
  @ApiParam({ name: 'id', type: String })
  @ApiCreatedResponse({ type: ConfessionCommentDto })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Validation failed' })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Confession not found' })
  addComment(
    @Param('id') id: string,
    @Body() dto: CreateConfessionCommentDto,
  ) {
    return this.confessions.addComment(id, dto);
  }

  @Patch('comments/:commentId')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Edit a confession comment', description: 'Admin only.' })
  @ApiParam({ name: 'commentId', type: String })
  @ApiOkResponse({ type: ConfessionCommentDto })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Comment not found' })
  updateComment(
    @Param('commentId') commentId: string,
    @Body() dto: CreateConfessionCommentDto,
  ) {
    return this.confessions.updateComment(commentId, dto);
  }

  @Delete('comments/:commentId')
  @Roles('ADMIN')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete a confession comment', description: 'Admin only.' })
  @ApiParam({ name: 'commentId', type: String })
  @ApiNoContentResponse({ description: 'Comment deleted' })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Comment not found' })
  removeComment(@Param('commentId') commentId: string) {
    return this.confessions.removeComment(commentId);
  }

  @Patch(':id')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Edit a confession', description: 'Admin only.' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ type: ConfessionResponseDto })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Confession not found' })
  update(@Param('id') id: string, @Body() dto: CreateConfessionDto) {
    return this.confessions.update(id, dto);
  }

  @Delete(':id')
  @Roles('ADMIN')
  @HttpCode(204)
  @ApiOperation({
    summary: 'Delete a confession',
    description: 'Admin only. Its comments are deleted too.',
  })
  @ApiParam({ name: 'id', type: String })
  @ApiNoContentResponse({ description: 'Confession deleted' })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Confession not found' })
  remove(@Param('id') id: string) {
    return this.confessions.remove(id);
  }
}
