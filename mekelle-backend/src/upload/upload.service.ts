import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

// Allowed image types → the extension we store them under.
const ALLOWED: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};

@Injectable()
export class UploadService {
  private readonly logger = new Logger(UploadService.name);
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly publicBaseUrl: string;

  constructor() {
    const accountId = req('CLOUDFLARE_ACCOUNT_ID');
    this.bucket = req('CLOUDFLARE_R2_BUCKET');
    // Strip any trailing slash so we can join with a single "/".
    this.publicBaseUrl = req('CLOUDFLARE_R2_PUBLIC_BASE_URL').replace(/\/+$/, '');

    // The S3 API endpoint is NOT publicly viewable — using it here yields dead
    // image links. Fail loudly so it's caught at boot, not in the browser.
    if (this.publicBaseUrl.includes('r2.cloudflarestorage.com')) {
      throw new Error(
        'CLOUDFLARE_R2_PUBLIC_BASE_URL is set to the private S3 endpoint. ' +
          'Enable public access on the bucket and use its r2.dev URL or a custom domain instead.',
      );
    }

    this.client = new S3Client({
      region: 'auto',
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: req('CLOUDFLARE_R2_ACCESS_KEY_ID'),
        secretAccessKey: req('CLOUDFLARE_R2_SECRET_ACCESS_KEY'),
      },
    });
  }

  /** Store an uploaded image in R2 and return its public URL. */
  async uploadImage(file: Express.Multer.File): Promise<{ url: string }> {
    if (!file) {
      throw new BadRequestException('No file uploaded (expected field "file")');
    }
    const ext = ALLOWED[file.mimetype];
    if (!ext) {
      throw new BadRequestException(
        'Unsupported file type. Use JPEG, PNG, WebP, GIF or AVIF.',
      );
    }

    // e.g. images/2026/ab12cd34.webp — dated prefix keeps the bucket tidy.
    const now = new Date();
    const key = `images/${now.getUTCFullYear()}/${randomUUID()}.${ext}`;

    try {
      await this.client.send(
        new PutObjectCommand({
          Bucket: this.bucket,
          Key: key,
          Body: file.buffer,
          ContentType: file.mimetype,
          CacheControl: 'public, max-age=31536000, immutable',
        }),
      );
    } catch (error) {
      this.logger.error('R2 upload failed', error as Error);
      throw new InternalServerErrorException('Upload failed. Please try again.');
    }

    return { url: `${this.publicBaseUrl}/${key}` };
  }
}

/** Read a required env var or fail fast at startup with a clear message. */
function req(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env var ${name} for R2 uploads`);
  }
  return value;
}
