import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AdminUsersModule } from './admin-users/admin-users.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { ArticleModule } from './article/article.module';
import { AuthModule } from './auth/auth.module';
import { AuthorsModule } from './authors/authors.module';
import { CategoryModule } from './category/category.module';
import { CommentsModule } from './comments/comments.module';
import { ConfessionsModule } from './confessions/confessions.module';
import { EventModule } from './event/event.module';
import { FeedModule } from './feed/feed.module';
import { LeaderboardModule } from './leaderboard/leaderboard.module';
import { MessagesModule } from './messages/messages.module';
import { PrismaModule } from './prisma/prisma.module';
import { ProfileModule } from './profile/profile.module';
import { ReadingListModule } from './reading-list/reading-list.module';
import { ReviewModule } from './review/review.module';
import { TagModule } from './tag/tag.module';
import { UploadModule } from './upload/upload.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    AuthorsModule,
    CategoryModule,
    TagModule,
    ArticleModule,
    CommentsModule,
    ConfessionsModule,
    ReviewModule,
    EventModule,
    FeedModule,
    LeaderboardModule,
    ReadingListModule,
    ProfileModule,
    MessagesModule,
    AdminUsersModule,
    AnalyticsModule,
    UploadModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
