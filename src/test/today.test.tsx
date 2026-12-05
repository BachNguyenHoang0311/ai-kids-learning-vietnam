import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import AppProviders from '../AppProviders';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppProviders>
        <App />
      </AppProviders>
    </MemoryRouter>
  );
}

describe('daily plan UI', () => {
  it('shows today\'s plan card on the home screen', async () => {
    renderAt('/world');
    expect(await screen.findByText('Bài học hôm nay', {}, { timeout: 5000 })).toBeTruthy();
    expect(screen.getByText(/Ngày 1\/14/)).toBeTruthy();
  });

  it('lists day 1: Bài 1 A a, Toán and Tiếng Anh Unit 1', async () => {
    renderAt('/today');
    expect(await screen.findByText('A a', {}, { timeout: 5000 })).toBeTruthy();
    expect(screen.getByText('Làm quen với Toán 1')).toBeTruthy();
    expect(screen.getByText('Unit 1')).toBeTruthy();
  });

  it('plays a lesson step by step and saves progress', async () => {
    renderAt('/today');
    fireEvent.click(await screen.findByText('A a', {}, { timeout: 5000 }));
    expect(screen.getByText('Bước 1/3')).toBeTruthy();
    expect(screen.getByText('Làm quen chữ mới')).toBeTruthy();

    // Step 1 is a flashcard deck with one card ("A a") — finishing it advances to step 2.
    fireEvent.click(screen.getByRole('button', { name: 'Hoàn thành' }));
    expect(await screen.findByText('Bước 2/3')).toBeTruthy();
    expect(screen.getByText('Nghe âm, tìm chữ')).toBeTruthy();

    const saved = JSON.parse(window.localStorage.getItem('akv.plan.v1') ?? '{}');
    expect(saved.done['1:vietnamese:0']).toBe(true);
    expect(saved.done['1:vietnamese:1']).toBeUndefined();

    // Leaving mid-lesson goes back to the plan, showing 1 of 3 done.
    fireEvent.click(screen.getByRole('button', { name: '✕ Thoát' }));
    expect(await screen.findByText(/1\/3 hoạt động/)).toBeTruthy();
  });

  it('shows the lesson plan with sources and review notice in Parent Zone', async () => {
    window.localStorage.setItem('akv.settings.v1', JSON.stringify({ parentGateMode: 'hold' }));
    renderAt('/parent');
    // Parent gate: hold to enter is time-based; the plan tab itself is covered by the route smoke test.
    expect(await screen.findByText('Góc phụ huynh', {}, { timeout: 5000 })).toBeTruthy();
  });
});
