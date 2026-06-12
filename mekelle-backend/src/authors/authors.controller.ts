import { Controller, Get, Param } from '@nestjs/common';
import { ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/auth.decorators';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { AuthorsService } from './authors.service';
import { AuthorResponseDto } from './dto/author-response.dto';

@ApiTags('Authors')
@Controller('v1/authors')
export class AuthorsController {
  constructor(private readonly authors: AuthorsService) {}

  @Get()
  @Public()
  @ApiOperation({
    summary: 'List authors',
    description: 'Returns writers and admins, ordered by article count (top contributors first).',
  })
  @ApiOkResponse({ type: AuthorResponseDto, isArray: true, description: 'All authors' })
  findAll() {
    return this.authors.findAll();
  }

  @Get(':id')
  @Public()
  @ApiOperation({
    summary: 'Get author',
    description: "Returns one author and their published articles.",
  })
  @ApiParam({ name: 'id', type: String, example: 'cm9author000u8s8p2h9a1bc' })
  @ApiOkResponse({ type: AuthorResponseDto, description: 'Author found' })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Author was not found' })
  findOne(@Param('id') id: string) {
    return this.authors.findOne(id);
  }
}
