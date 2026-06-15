import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser, Public, Roles } from '../auth/auth.decorators';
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
  @Roles('WRITER', 'ADMIN')
  @ApiOperation({
    summary: 'List my articles',
    description: "Returns the authenticated writer's own articles, including drafts.",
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
  @Roles('WRITER', 'ADMIN')
  @ApiOperation({ summary: 'Create article', description: 'Creates a new article. Writers and admins only.' })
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
  @Public()
  @HttpCode(204)
  @ApiOperation({
    summary: 'Record a view',
    description: 'Increments the article view count by one.',
  })
  @ApiParam({ name: 'id', type: String, example: 'cm9x7v6yx0000u8s8p2h9a1bc' })
  @ApiNoContentResponse({ description: 'View recorded' })
  recordView(@Param('id') id: string) {
    return this.articles.incrementViews(id);
  }

  @Patch(':id')
  @Roles('WRITER', 'ADMIN')
  @ApiOperation({ summary: 'Update article', description: 'Partially updates an article. Writers and admins only.' })
  @ApiParam({ name: 'id', type: String, example: 'cm9x7v6yx0000u8s8p2h9a1bc' })
  @ApiOkResponse({ type: ArticleResponseDto, description: 'Article updated' })
  @ApiBadRequestResponse({
    type: ErrorResponseDto,
    description: 'Validation failed, or a referenced author/category/tag does not exist',
  })
  @ApiConflictResponse({ type: ErrorResponseDto, description: 'Slug already exists' })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Article was not found' })
  update(@Param('id') id: string, @Body() dto: UpdateArticleDto) {
    return this.articles.update(id, dto);
  }

  @Delete(':id')
  @Roles('WRITER', 'ADMIN')
  @ApiOperation({ summary: 'Delete article', description: 'Deletes an article by ID. Writers and admins only.' })
  @ApiParam({ name: 'id', type: String, example: 'cm9x7v6yx0000u8s8p2h9a1bc' })
  @ApiOkResponse({ type: ArticleResponseDto, description: 'Article deleted' })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Article was not found' })
  remove(@Param('id') id: string) {
    return this.articles.remove(id);
  }
}
