import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  MlAuthorActivity,
  MlRankAuthorsOptions,
  MlRankedAuthor,
} from './ml.types';

const DEFAULT_BASE_URL = 'http://127.0.0.1:8000';
const DEFAULT_TIMEOUT_MS = 3000;

/** The ML service was unreachable, timed out, or answered with an error. */
export class MlServiceError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'MlServiceError';
  }
}

/**
 * HTTP client for the Python statistics and ML service (mekelle-ml).
 *
 * Configuration (all optional):
 * - ML_SERVICE_URL: base URL, defaults to http://127.0.0.1:8000
 * - ML_INTERNAL_API_KEY: must match ML_INTERNAL_API_KEY on the Python side
 * - ML_SERVICE_TIMEOUT_MS: per-request timeout, defaults to 3000
 *
 * Every failure is thrown as MlServiceError, so callers can fall back to a
 * simpler calculation instead of failing the whole request.
 */
@Injectable()
export class MlService {
  private readonly baseUrl: string;
  private readonly apiKey: string | undefined;
  private readonly timeoutMs: number;

  constructor(config: ConfigService) {
    this.baseUrl = (
      config.get<string>('ML_SERVICE_URL') || DEFAULT_BASE_URL
    ).replace(/\/+$/, '');
    this.apiKey = config.get<string>('ML_INTERNAL_API_KEY') || undefined;
    const timeout = Number(config.get('ML_SERVICE_TIMEOUT_MS'));
    this.timeoutMs = timeout > 0 ? timeout : DEFAULT_TIMEOUT_MS;
  }

  /** Rank authors by z-scored activity and a Wilson-bounded save rate. */
  rankAuthors(
    authors: MlAuthorActivity[],
    options: MlRankAuthorsOptions = {},
  ): Promise<MlRankedAuthor[]> {
    return this.post<MlRankedAuthor[]>('/api/v1/ranking/authors', {
      authors,
      ...options,
    });
  }

  private async post<T>(path: string, body: unknown): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (this.apiKey) headers['X-Internal-Key'] = this.apiKey;

    let response: Response;
    try {
      response = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(this.timeoutMs),
      });
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      throw new MlServiceError(`ML service unreachable at ${url}: ${reason}`);
    }

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      throw new MlServiceError(
        `ML service ${path} responded ${response.status}: ${detail.slice(0, 300)}`,
        response.status,
      );
    }
    return (await response.json()) as T;
  }
}
