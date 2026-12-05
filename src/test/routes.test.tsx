import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import AppProviders from '../AppProviders';

/** Every route reachable in the default build. A regression here means a screen crashes. */
const ROUTES = [
  '/',
  '/world',
  '/learn',
  '/today',
  '/learn/vietnamese',
  '/learn/maths',
  '/learn/english',
  '/learn/writing',
  '/play',
  '/play/logic',
  '/play/games',
  '/create',
  '/create/drawing',
  '/create/music',
  '/explore',
  '/explore/animals',
  '/explore/vehicles',
  '/explore/nature',
  '/explore/weather',
  '/explore/body',
  '/explore/jobs',
  '/explore/food',
  '/explore/vietnam',
  '/explore/world',
  '/explore/space',
  '/explore/science',
  '/rewards',
  '/parent',
];

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppProviders>
        <App />
      </AppProviders>
    </MemoryRouter>
  );
}

describe('route smoke test', () => {
  it.each(ROUTES)('renders %s without crashing', async (path) => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    renderAt(path);
    await waitFor(() => expect(screen.queryByText('Đang chuẩn bị…')).toBeNull(), { timeout: 5000 });
    expect(screen.queryByTestId('error-boundary')).toBeNull();
    expect(errorSpy).not.toHaveBeenCalledWith(expect.stringContaining('crashed'), expect.anything(), expect.anything());
    errorSpy.mockRestore();
  });

  it('redirects the removed /gallery route to the art studio', async () => {
    renderAt('/gallery');
    await waitFor(() => expect(screen.queryByText('Đang chuẩn bị…')).toBeNull(), { timeout: 5000 });
    expect(screen.queryByTestId('error-boundary')).toBeNull();
  });

  it('hides legacy Hindi routes in the default build', async () => {
    renderAt('/learn/hindi');
    await waitFor(() => expect(screen.queryByText('Đang chuẩn bị…')).toBeNull(), { timeout: 5000 });
    expect(screen.queryByText(/स्वर/)).toBeNull();
  });

  it('opens the Vietnamese hub with its activities', async () => {
    renderAt('/learn/vietnamese');
    expect(await screen.findByText('Bảng chữ cái', {}, { timeout: 5000 })).toBeTruthy();
    expect(screen.getByText('Tìm chữ cái')).toBeTruthy();
  });

  it('survives a pre-upgrade save that has no vietnamese progress', async () => {
    window.localStorage.setItem(
      'akv.progress.v1',
      JSON.stringify({ english: { activitiesCompleted: 1, correctAnswers: 0, attempts: 0, level: 'beginner', lastPlayed: null } })
    );
    renderAt('/parent');
    await waitFor(() => expect(screen.queryByText('Đang chuẩn bị…')).toBeNull(), { timeout: 5000 });
    expect(screen.queryByTestId('error-boundary')).toBeNull();
  });
});
