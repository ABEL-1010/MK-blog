import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser, Roles } from '../auth/auth.decorators';
import { AnalyticsQueryDto } from './dto/analytics-query.dto';
import { AnalyticsService } from './analytics.service';

@ApiTags('Analytics')
@Controller('v1/analytics')
export class AnalyticsController {
  constructor(private readonly analytics: AnalyticsService) {}

  @Get('articles')
  @Roles('ADMIN', 'WRITER')
  @ApiOperation({
    summary: 'Article engagement analytics',
    description:
      'Returns unique article views and existing saves/comments by week or month. Admins may filter by author; writers only see their own published articles.',
  })
  @ApiOkResponse({
    description: 'Twelve weekly or monthly buckets and per-article totals.',
  })
  listArticles(
    @CurrentUser() actor: { id: string; role?: string },
    @Query() query: AnalyticsQueryDto,
  ) {
    return this.analytics.listArticleAnalytics(actor, query);
  }
}
