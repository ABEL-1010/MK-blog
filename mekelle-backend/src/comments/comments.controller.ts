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
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CurrentUser, Public, Roles } from '../auth/auth.decorators';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { CommentsService } from './comments.service';
import { CommentResponseDto } from './dto/comment-response.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';

@ApiTags('Comments')
@Controller()
export class CommentsController {
  constructor(private readonly comments: CommentsService) {}

  @Get('v1/admin/comments')
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'List all comments',
    description: 'Every comment across the blog, for admin moderation. Admin only.',
  })
  @ApiOkResponse({ type: CommentResponseDto, isArray: true, description: 'All comments, newest first' })
  listAll() {
    return this.comments.listAll();
  }

  @Get('v1/articles/:articleId/comments')
  @Public()
  @ApiOperation({
    summary: 'List comments',
    description: 'Top-level comments for an article, each with its replies.',
  })
  @ApiParam({ name: 'articleId', type: String })
  @ApiOkResponse({ type: CommentResponseDto, isArray: true, description: 'Comments, newest first' })
  list(@Param('articleId') articleId: string) {
    return this.comments.listForArticle(articleId);
  }

  @Post('v1/articles/:articleId/comments')
  @ApiOperation({ summary: 'Add a comment', description: 'Comment on an article, or reply to a comment.' })
  @ApiParam({ name: 'articleId', type: String })
  @ApiCreatedResponse({ type: CommentResponseDto, description: 'Comment created' })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Invalid reply target' })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Article not found' })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto, description: 'Authentication is required' })
  create(
    @Param('articleId') articleId: string,
    @CurrentUser('id') authorId: string,
    @Body() dto: CreateCommentDto,
  ) {
    return this.comments.create(articleId, authorId, dto);
  }

  @Patch('v1/comments/:id')
  @ApiOperation({ summary: 'Edit a comment', description: 'Edit your own comment.' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ type: CommentResponseDto, description: 'Comment updated' })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Comment not found' })
  update(
    @Param('id') id: string,
    @CurrentUser() user: { id: string; role?: string },
    @Body() dto: UpdateCommentDto,
  ) {
    return this.comments.update(id, toActor(user), dto);
  }

  @Delete('v1/comments/:id')
  @HttpCode(204)
  @ApiOperation({
    summary: 'Delete a comment',
    description: 'Delete your own comment, a comment on your article, or (as admin) any comment.',
  })
  @ApiParam({ name: 'id', type: String })
  @ApiNoContentResponse({ description: 'Comment deleted' })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Comment not found' })
  remove(@Param('id') id: string, @CurrentUser() user: { id: string; role?: string }) {
    return this.comments.remove(id, toActor(user));
  }
}

function toActor(user: { id: string; role?: string }) {
  return { id: user.id, isAdmin: String(user.role ?? '').includes('ADMIN') };
}
