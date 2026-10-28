import { ConfigService } from '@nestjs/config';
import { MlService, MlServiceError } from './ml.service';

const config = (values: Record<string, string>) =>
  ({ get: (key: string) => values[key] }) as unknown as ConfigService;

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

describe('MlService', () => {
  let fetchMock: jest.SpyInstance;

  beforeEach(() => {
    fetchMock = jest.spyOn(global, 'fetch');
  });

  afterEach(() => jest.restoreAllMocks());

  it('posts authors to the ranking endpoint with the internal key', async () => {
    fetchMock.mockResolvedValue(jsonResponse([]));
    const service = new MlService(
      config({
        ML_SERVICE_URL: 'http://ml.local:9000/',
        ML_INTERNAL_API_KEY: 'secret',
      }),
    );

    await service.rankAuthors([
      { id: 'a', articles: 1, views: 2, saves: 0, comments: 0 },
    ]);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('http://ml.local:9000/api/v1/ranking/authors');
    expect(init.method).toBe('POST');
    expect(init.headers).toMatchObject({ 'X-Internal-Key': 'secret' });
    expect(JSON.parse(init.body as string)).toEqual({
      authors: [{ id: 'a', articles: 1, views: 2, saves: 0, comments: 0 }],
    });
  });

  it('uses the local default URL and sends no key when none is configured', async () => {
    fetchMock.mockResolvedValue(jsonResponse([]));
    const service = new MlService(config({}));

    await service.rankAuthors([]);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('http://127.0.0.1:8000/api/v1/ranking/authors');
    expect(init.headers).not.toHaveProperty('X-Internal-Key');
  });

  it('throws MlServiceError with the status on an error response', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ detail: 'bad input' }, 422));
    const service = new MlService(config({}));

    const error = await service.rankAuthors([]).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(MlServiceError);
    expect((error as MlServiceError).status).toBe(422);
    expect((error as MlServiceError).message).toContain('bad input');
  });

  it('throws MlServiceError when the service is unreachable', async () => {
    fetchMock.mockRejectedValue(new TypeError('fetch failed'));
    const service = new MlService(config({}));

    await expect(service.rankAuthors([])).rejects.toThrow(MlServiceError);
  });
});
