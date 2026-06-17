import { Injectable } from '@nestjs/common';
import { Observable, Subject } from 'rxjs';
import { map } from 'rxjs/operators';

export interface FeedArticle {
  id: string;
  slug: string;
  title: string;
  author: { name: string; image: string | null };
  category: { name: string } | null;
}

@Injectable()
export class FeedService {
  // Broadcasts to every connected SSE client.
  private readonly events = new Subject<FeedArticle>();

  /** Push a "just published" event to all listeners. */
  publishArticle(article: FeedArticle): void {
    this.events.next(article);
  }

  /** SSE stream — each emission is sent to the browser as one event. */
  stream(): Observable<{ data: string }> {
    return this.events.asObservable().pipe(
      map((article) => ({
        data: JSON.stringify({ type: 'article.published', article }),
      })),
    );
  }
}
