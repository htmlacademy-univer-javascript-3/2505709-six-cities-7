import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useAppSelector } from '../../../store/store-hooks';
import { getComments } from '../../../store/comments/comments-selectors';
import { getMockComments } from '../../../utils/mocks';
import Comments from './comments';
vi.mock('../../../store/store-hooks', () => ({
  useAppSelector: vi.fn(),
}));


vi.mock('../../spinner/spinner', () => ({
  default: () => <div data-testid="spinner" />,
}));

describe('Component: Comments', () => {
  afterEach(() => {
    cleanup();
    vi.resetAllMocks();
  });

  it.each(['idle', 'loading'])(
    'should render spinner when status is %s',
    (status) => {
      vi.mocked(useAppSelector).mockImplementation((selector) =>
        selector === getComments ? [] : status
      );

      render(<Comments />);

      expect(screen.getByTestId('spinner')).toBeInTheDocument();
      expect(screen.queryByRole('list')).not.toBeInTheDocument();
    }
  );

  it('should render nothing when the request fails even with comments in state', () => {
    const comments = getMockComments(1);
    vi.mocked(useAppSelector).mockImplementation((selector) =>
      selector === getComments ? comments : 'error'
    );

    const { container } = render(<Comments />);

    expect(container).toBeEmptyDOMElement();
  });

  it('should render nothing when the successful request returns no comments', () => {
    vi.mocked(useAppSelector).mockImplementation((selector) =>
      selector === getComments ? [] : 'success'
    );

    const { container } = render(<Comments />);

    expect(container).toBeEmptyDOMElement();
  });

  it('should render comments, their count and Pro status', () => {
    const comments = [
      {
        id: 'comment-1',
        comment: 'Great apartment!',
        rating: 5,
        date: '2026-11-30T12:00:00.000Z',
        user: {
          name: 'Roman',
          avatarUrl: '/roman.jpg',
          isPro: true,
        },
      },
      {
        id: 'comment-2',
        comment: 'Nice location.',
        rating: 4,
        date: '2026-12-01T10:00:00.000Z',
        user: {
          name: 'Anna',
          avatarUrl: '/anna.jpg',
          isPro: false,
        },
      },
    ];

    vi.mocked(useAppSelector).mockImplementation((selector) =>
      selector === getComments ? comments : 'success'
    );

    render(<Comments />);

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Reviews · 2',
      })
    ).toBeInTheDocument();

    const items = within(screen.getByRole('list')).getAllByRole('listitem');

    expect(items).toHaveLength(comments.length);

    const dates = ['December 2026', 'November 2026'];
    [...comments].reverse().forEach((comment, index) => {
      const item = within(items[index]);

      expect(item.getByText(comment.user.name)).toBeInTheDocument();
      expect(item.getByText(comment.comment)).toBeInTheDocument();
      expect(item.getByText(String(comment.rating))).toBeInTheDocument();
      expect(item.getByText(dates[index])).toHaveAttribute('datetime', comment.date);

      expect(item.getByRole('img', { name: 'Reviews avatar' }))
        .toHaveAttribute('src', comment.user.avatarUrl);
    });

    expect(within(items[0]).queryByText('Pro')).not.toBeInTheDocument();
    expect(within(items[1]).getByText('Pro')).toBeInTheDocument();
  });

  it('should count all twelve reviews and show only the ten newest in order', () => {
    const ordered = Array.from({ length: 12 }, (_value, index) => ({
      id: `review-${index + 1}`,
      comment: `Review ${index + 1}`,
      rating: 4,
      date: `2019-${String(index + 1).padStart(2, '0')}-15T12:00:00Z`,
      user: { name: 'Alex', avatarUrl: '/alex.jpg', isPro: false },
    }));
    const shuffled = [...ordered.slice(5), ...ordered.slice(0, 5).reverse()];
    vi.mocked(useAppSelector).mockImplementation((selector) => selector === getComments ? shuffled : 'success');

    render(<Comments />);

    expect(screen.getByRole('heading', { name: 'Reviews · 12' })).toBeVisible();
    const list = screen.getAllByRole('listitem');
    expect(list).toHaveLength(10);
    expect(within(list[0]).getByText('Review 12')).toBeVisible();
    expect(within(list[9]).getByText('Review 3')).toBeVisible();
    expect(screen.queryByText('Review 2')).not.toBeInTheDocument();
    expect(screen.getByText('April 2019')).toHaveAttribute('datetime', ordered[3].date);
    expect(shuffled[0].id).toBe('review-6');
  });
});
