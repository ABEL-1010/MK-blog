import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { UploadService } from './upload.service';
import { UploadResponseDto } from './dto/upload-response.dto';

// 5 MB cap — plenty for cover images and avatars.
const MAX_BYTES = 5 * 1024 * 1024;

// No @Public: any authenticated user (writer/admin) may upload.
@ApiTags('Uploads')
@Controller('v1/uploads')
export class UploadController {
  constructor(private readonly upload: UploadService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_BYTES } }))
  @ApiOperation({
    summary: 'Upload an image',
    description: 'Uploads an image to storage and returns its public URL.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @ApiCreatedResponse({ type: UploadResponseDto, description: 'Public URL of the stored image' })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Missing or unsupported file' })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto, description: 'Authentication is required' })
  uploadImage(@UploadedFile() file: Express.Multer.File) {
    return this.upload.uploadImage(file);
  }
}
