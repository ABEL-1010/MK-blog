import { Controller, Sse } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Observable } from 'rxjs';
import { Public } from '../auth/auth.decorators';
import { FeedService } from './feed.service';

@ApiTags('Feed')
@Controller('v1/feed')
export class FeedController {
  constructor(private readonly feed: FeedService) {}

  @Public()
  @Sse('stream')
  @ApiOperation({
    summary: 'Live feed (SSE)',
    description: 'Server-sent event stream that pushes newly published articles.',
  })
  stream(): Observable<{ data: string }> {
    return this.feed.stream();
  }
}
