import { cleanup, render, screen } from '@testing-library/react';
import { AuthorizationStatus } from '../../../const';
import { useAppSelector } from '../../../store/store-hooks';
import CommentsSection from './comments-section';

vi.mock('../../../store/store-hooks', () => ({
  useAppSelector: vi.fn(),
}));
vi.mock('./comments', () => ({
  default: () => <div data-testid='comments' />
}));
vi.mock('./comments-form', () => ({
  default: () => <div data-testid='comments-form' />
}));

describe('Component: CommentsSection', () => {

  afterEach(() => {
    cleanup();
    vi.resetAllMocks();
  });

  it('should render correct when user authorizated', () => {
    vi.mocked(useAppSelector).mockReturnValue(AuthorizationStatus.Auth);
    render(<CommentsSection />);

    expect(screen.getByTestId('comments')).toBeInTheDocument();
    expect(screen.getByTestId('comments-form')).toBeInTheDocument();
  });

  it('should render correct when user unauthorizated', () => {
    vi.mocked(useAppSelector).mockReturnValue(AuthorizationStatus.NoAuth);
    render(<CommentsSection />);

    expect(screen.getByTestId('comments')).toBeInTheDocument();
    expect(screen.queryByTestId('comments-form')).not.toBeInTheDocument();
  });
});
