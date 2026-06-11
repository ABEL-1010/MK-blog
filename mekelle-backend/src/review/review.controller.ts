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
import { CurrentUser, Public, Roles } from '../auth/auth.decorators';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { ReviewService } from './review.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { ReviewResponseDto } from './dto/review-response.dto';
import { UpdateReviewDto } from './dto/update-review.dto';

@ApiTags('Content / Reviews')
@Controller('v1/reviews')
export class ReviewController {
  constructor(private readonly reviews: ReviewService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'List reviews', description: 'Returns all reviews, newest first.' })
  @ApiOkResponse({ type: ReviewResponseDto, isArray: true, description: 'All reviews' })
  findAll() {
    return this.reviews.findAll();
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get review', description: 'Returns one review by ID.' })
  @ApiParam({ name: 'id', type: String, example: 'cm9rev0000u8s8p2h9a1bc' })
  @ApiOkResponse({ type: ReviewResponseDto, description: 'Review found' })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Review was not found' })
  findOne(@Param('id') id: string) {
    return this.reviews.findOne(id);
  }

  @Post()
  @Roles('WRITER', 'ADMIN')
  @ApiOperation({ summary: 'Create review', description: 'Creates a review. Writers and admins only.' })
  @ApiCreatedResponse({ type: ReviewResponseDto, description: 'Review created' })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Validation failed' })
  @ApiConflictResponse({ type: ErrorResponseDto, description: 'Slug already exists' })
  create(@CurrentUser('id') authorId: string, @Body() dto: CreateReviewDto) {
    return this.reviews.create(authorId, dto);
  }

  @Patch(':id')
  @Roles('WRITER', 'ADMIN')
  @ApiOperation({ summary: 'Update review', description: 'Partially updates a review. Writers and admins only.' })
  @ApiParam({ name: 'id', type: String, example: 'cm9rev0000u8s8p2h9a1bc' })
  @ApiOkResponse({ type: ReviewResponseDto, description: 'Review updated' })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Validation failed' })
  @ApiConflictResponse({ type: ErrorResponseDto, description: 'Slug already exists' })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Review was not found' })
  update(@Param('id') id: string, @Body() dto: UpdateReviewDto) {
    return this.reviews.update(id, dto);
  }

  @Delete(':id')
  @Roles('WRITER', 'ADMIN')
  @ApiOperation({ summary: 'Delete review', description: 'Deletes a review by ID. Writers and admins only.' })
  @ApiParam({ name: 'id', type: String, example: 'cm9rev0000u8s8p2h9a1bc' })
  @ApiOkResponse({ type: ReviewResponseDto, description: 'Review deleted' })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Review was not found' })
  remove(@Param('id') id: string) {
    return this.reviews.remove(id);
  }
}
