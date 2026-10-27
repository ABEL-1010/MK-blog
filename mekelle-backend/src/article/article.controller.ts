import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiHeader,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser, OptionalAuth, Public } from '../auth/auth.decorators';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { ArticleService } from './article.service';
import { ArticleResponseDto } from './dto/article-response.dto';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';

@ApiTags('Content / Articles')
@Controller('v1/articles')
export class ArticleController {
  constructor(private readonly articles: ArticleService) {}

  @Get()
  @Public()
  @ApiOperation({
    summary: 'List articles',
    description: 'Returns all articles, newest first.',
  })
  @ApiOkResponse({ type: ArticleResponseDto, isArray: true, description: 'All articles' })
  findAll() {
    return this.articles.findAll();
  }

  @Get('by-slug/:slug')
  @Public()
  @ApiOperation({ summary: 'Get article by slug', description: 'Returns one article by its slug.' })
  @ApiParam({ name: 'slug', type: String, example: 'the-best-films-of-2023' })
  @ApiOkResponse({ type: ArticleResponseDto, description: 'Article found' })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Article was not found' })
  findBySlug(@Param('slug') slug: string) {
    return this.articles.findBySlug(slug);
  }

  // Must be declared before the ':id' route so "mine" isn't treated as an id.
  @Get('mine')
  @ApiOperation({
    summary: 'List my articles',
    description: "Returns the authenticated user's own articles, including drafts.",
  })
  @ApiOkResponse({ type: ArticleResponseDto, isArray: true, description: 'Your articles' })
  findMine(@CurrentUser('id') authorId: string) {
    return this.articles.findByAuthor(authorId);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get article', description: 'Returns one article by ID.' })
  @ApiParam({ name: 'id', type: String, example: 'cm9x7v6yx0000u8s8p2h9a1bc' })
  @ApiOkResponse({ type: ArticleResponseDto, description: 'Article found' })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Article was not found' })
  findOne(@Param('id') id: string) {
    return this.articles.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create article', description: 'Creates a new article. Any signed-in user.' })
  @ApiCreatedResponse({ type: ArticleResponseDto, description: 'Article created' })
  @ApiBadRequestResponse({
    type: ErrorResponseDto,
    description: 'Validation failed, or a referenced author/category/tag does not exist',
  })
  @ApiConflictResponse({ type: ErrorResponseDto, description: 'Slug already exists' })
  create(@CurrentUser('id') authorId: string, @Body() dto: CreateArticleDto) {
    return this.articles.create(authorId, dto);
  }

  @Post(':id/view')
  @OptionalAuth()
  @HttpCode(204)
  @ApiOperation({
    summary: 'Record a view',
    description:
      'Counts the first view for this account, or for the anonymous browser identified by X-Visitor-ID. Author views count too.',
  })
  @ApiHeader({
    name: 'X-Visitor-ID',
    required: false,
    description: 'Persistent random browser UUID used only when the request is anonymous.',
  })
  @ApiParam({ name: 'id', type: String, example: 'cm9x7v6yx0000u8s8p2h9a1bc' })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Anonymous visitor ID is invalid' })
  @ApiNotFoundResponse({
    type: ErrorResponseDto,
    description: 'Published article was not found',
  })
  @ApiNoContentResponse({ description: 'View recorded' })
  recordView(
    @Param('id') id: string,
    @CurrentUser() user: { id: string } | undefined,
    @Headers('x-visitor-id') visitorId: string | undefined,
  ) {
    return this.articles.incrementViews(id, user?.id, visitorId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update article', description: 'Update an article. Owner or admin only.' })
  @ApiParam({ name: 'id', type: String, example: 'cm9x7v6yx0000u8s8p2h9a1bc' })
  @ApiOkResponse({ type: ArticleResponseDto, description: 'Article updated' })
  @ApiBadRequestResponse({
    type: ErrorResponseDto,
    description: 'Validation failed, or a referenced author/category/tag does not exist',
  })
  @ApiConflictResponse({ type: ErrorResponseDto, description: 'Slug already exists' })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Article was not found' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateArticleDto,
    @CurrentUser() user: { id: string; role?: string },
  ) {
    return this.articles.update(id, dto, toActor(user));
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete article', description: 'Delete an article by ID. Owner or admin only.' })
  @ApiParam({ name: 'id', type: String, example: 'cm9x7v6yx0000u8s8p2h9a1bc' })
  @ApiOkResponse({ type: ArticleResponseDto, description: 'Article deleted' })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Article was not found' })
  remove(@Param('id') id: string, @CurrentUser() user: { id: string; role?: string }) {
    return this.articles.remove(id, toActor(user));
  }
}

function toActor(user: { id: string; role?: string }) {
  return { id: user.id, isAdmin: String(user.role ?? '').includes('ADMIN') };
}
