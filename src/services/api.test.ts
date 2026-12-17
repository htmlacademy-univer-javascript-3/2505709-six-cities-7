import MockAdapter from 'axios-mock-adapter';
import { APIRoute } from '../const';
import { attachErrorNotification, createAPI } from './api';

describe('API errors', () => {
  const notify = vi.fn();
  const api = createAPI();
  attachErrorNotification(api, notify);
  const adapter = new MockAdapter(api, { onNoMatch: 'throwException' });

  beforeEach(() => {
    adapter.reset();
    notify.mockClear();
  });

  it.each(['offline', 'timeout'])('should report a connection failure once and reject when %s', async (failure) => {
    const handler = adapter.onGet(APIRoute.Offers);
    if (failure === 'offline') {
      handler.networkError();
    } else {
      handler.timeout();
    }

    await expect(api.get(APIRoute.Offers)).rejects.toMatchObject({ isAxiosError: true });

    expect(notify.mock.calls).toEqual([['Could not reach the server. Check your connection and try again.']]);
  });

  it('should suppress only the expected 401 from checking a guest session', async () => {
    adapter.onGet(APIRoute.Login).reply(401, { message: 'Sign in required' });
    adapter.onPost(APIRoute.Login).reply(401, { message: 'Invalid credentials' });
    adapter.onGet(APIRoute.Favorite).reply(401, { message: 'Session expired' });

    await expect(api.get(APIRoute.Login)).rejects.toMatchObject({ response: { status: 401 } });
    expect(notify).not.toHaveBeenCalled();
    await expect(api.post(APIRoute.Login)).rejects.toMatchObject({ response: { status: 401 } });
    await expect(api.get(APIRoute.Favorite)).rejects.toMatchObject({ response: { status: 401 } });

    expect(notify.mock.calls).toEqual([['Invalid credentials'], ['Session expired']]);
  });

  it('should use the provided error message or fall back on an invalid body', async () => {
    adapter.onGet(APIRoute.Offers).replyOnce(503, { message: 'Service is unavailable' });
    adapter.onGet(APIRoute.Offers).replyOnce(502, '<html>Bad gateway</html>');

    await expect(api.get(APIRoute.Offers)).rejects.toMatchObject({ response: { status: 503 } });
    await expect(api.get(APIRoute.Offers)).rejects.toMatchObject({ response: { status: 502 } });

    expect(notify.mock.calls).toEqual([['Service is unavailable'], ['The request could not be completed. Please try again.']]);
  });
});
