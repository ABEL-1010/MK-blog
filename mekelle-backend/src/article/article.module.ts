import { Module } from '@nestjs/common';
import { FeedModule } from '../feed/feed.module';
import { ArticleController } from './article.controller';
import { ArticleService } from './article.service';

@Module({
  imports: [FeedModule],
  controllers: [ArticleController],
  providers: [ArticleService],
})
export class ArticleModule {}
