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
import { TagService } from './tag.service';
import { CreateTagDto } from './dto/create-tag.dto';
import { TagResponseDto } from './dto/tag-response.dto';
import { UpdateTagDto } from './dto/update-tag.dto';

@ApiTags('Content / Tags')
@Controller('v1/tags')
export class TagController {
  constructor(private readonly tags: TagService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'List tags', description: 'Returns all tags, alphabetically.' })
  @ApiOkResponse({ type: TagResponseDto, isArray: true, description: 'All tags' })
  findAll() {
    return this.tags.findAll();
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get tag', description: 'Returns one tag by ID.' })
  @ApiParam({ name: 'id', type: String, example: 'cm9tag0000u8s8p2h9a1bc' })
  @ApiOkResponse({ type: TagResponseDto, description: 'Tag found' })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Tag was not found' })
  findOne(@Param('id') id: string) {
    return this.tags.findOne(id);
  }

  @Post()
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Create tag', description: 'Adds a new tag. Admin only.' })
  @ApiCreatedResponse({ type: TagResponseDto, description: 'Tag created' })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Request body failed validation' })
  @ApiConflictResponse({ type: ErrorResponseDto, description: 'Name or slug already exists' })
  create(@Body() dto: CreateTagDto) {
    return this.tags.create(dto);
  }

  @Patch(':id')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Update tag', description: 'Partially updates a tag. Admin only.' })
  @ApiParam({ name: 'id', type: String, example: 'cm9tag0000u8s8p2h9a1bc' })
  @ApiOkResponse({ type: TagResponseDto, description: 'Tag updated' })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Request body failed validation' })
  @ApiConflictResponse({ type: ErrorResponseDto, description: 'Name or slug already exists' })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Tag was not found' })
  update(@Param('id') id: string, @Body() dto: UpdateTagDto) {
    return this.tags.update(id, dto);
  }

  @Delete(':id')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Delete tag', description: 'Deletes a tag by ID. Admin only.' })
  @ApiParam({ name: 'id', type: String, example: 'cm9tag0000u8s8p2h9a1bc' })
  @ApiOkResponse({ type: TagResponseDto, description: 'Tag deleted' })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Tag was not found' })
  remove(@Param('id') id: string) {
    return this.tags.remove(id);
  }
}
