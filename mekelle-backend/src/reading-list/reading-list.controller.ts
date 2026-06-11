import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CurrentUser } from '../auth/auth.decorators';
import { ArticleResponseDto } from '../article/dto/article-response.dto';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { ReadingListService } from './reading-list.service';
import { ReadingListItemResponseDto } from './dto/reading-list-item-response.dto';
import { SaveReadingListItemDto } from './dto/save-reading-list-item.dto';

// No @Public / @Roles: every endpoint just requires an authenticated user
// (any role). The list is always scoped to the caller's own session.
@ApiTags('Reading List')
@Controller('v1/reading-list')
export class ReadingListController {
  constructor(private readonly readingList: ReadingListService) {}

  @Get()
  @ApiOperation({
    summary: 'Get my reading list',
    description: "Returns the authenticated user's saved articles, newest first.",
  })
  @ApiOkResponse({ type: ArticleResponseDto, isArray: true, description: 'Saved articles' })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto, description: 'Authentication is required' })
  findMyList(@CurrentUser('id') userId: string) {
    return this.readingList.findMyList(userId);
  }

  @Post()
  @ApiOperation({
    summary: 'Save an article',
    description: 'Adds an article to the reading list. Idempotent.',
  })
  @ApiCreatedResponse({ type: ReadingListItemResponseDto, description: 'Article saved' })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Article does not exist' })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto, description: 'Authentication is required' })
  save(@CurrentUser('id') userId: string, @Body() dto: SaveReadingListItemDto) {
    return this.readingList.save(userId, dto.articleId);
  }

  @Delete(':articleId')
  @ApiOperation({
    summary: 'Unsave an article',
    description: 'Removes an article from the reading list. Idempotent.',
  })
  @ApiParam({ name: 'articleId', type: String, example: 'cm9art0000u8s8p2h9a1bc' })
  @ApiOkResponse({ description: 'Article removed (or was not present)' })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto, description: 'Authentication is required' })
  remove(@CurrentUser('id') userId: string, @Param('articleId') articleId: string) {
    return this.readingList.remove(userId, articleId);
  }
}
