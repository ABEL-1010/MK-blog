import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Public, Roles } from '../auth/auth.decorators';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { CategoryService } from './category.service';
import { CategoryResponseDto } from './dto/category-response.dto';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@ApiTags('Content / Categories')
@Controller('v1/categories')
export class CategoryController {
  constructor(private readonly categories: CategoryService) {}

  @Get()
  @Public()
  @ApiOperation({
    summary: 'List categories',
    description: 'Returns all categories ordered alphabetically by name.',
  })
  @ApiOkResponse({ type: CategoryResponseDto, isArray: true, description: 'All categories' })
  findAll() {
    return this.categories.findAll();
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get category', description: 'Returns one category by ID.' })
  @ApiParam({ name: 'id', type: String, example: 'cm9x7v6yx0000u8s8p2h9a1bc' })
  @ApiOkResponse({ type: CategoryResponseDto, description: 'Category found' })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Category was not found' })
  findOne(@Param('id') id: string) {
    return this.categories.findOne(id);
  }

  @Post()
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Create category', description: 'Adds a new category. Admin only.' })
  @ApiCreatedResponse({ type: CategoryResponseDto, description: 'Category created' })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Request body failed validation' })
  @ApiConflictResponse({ type: ErrorResponseDto, description: 'Name or slug already exists' })
  create(@Body() dto: CreateCategoryDto) {
    return this.categories.create(dto);
  }

  @Patch(':id')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Update category', description: 'Partially updates a category. Admin only.' })
  @ApiParam({ name: 'id', type: String, example: 'cm9x7v6yx0000u8s8p2h9a1bc' })
  @ApiOkResponse({ type: CategoryResponseDto, description: 'Category updated' })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Request body failed validation' })
  @ApiConflictResponse({ type: ErrorResponseDto, description: 'Name or slug already exists' })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Category was not found' })
  update(@Param('id') id: string, @Body() dto: UpdateCategoryDto) {
    return this.categories.update(id, dto);
  }

  @Delete(':id')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Delete category', description: 'Deletes a category by ID. Admin only.' })
  @ApiParam({ name: 'id', type: String, example: 'cm9x7v6yx0000u8s8p2h9a1bc' })
  @ApiOkResponse({ type: CategoryResponseDto, description: 'Category deleted' })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Category was not found' })
  remove(@Param('id') id: string) {
    return this.categories.remove(id);
  }
}
