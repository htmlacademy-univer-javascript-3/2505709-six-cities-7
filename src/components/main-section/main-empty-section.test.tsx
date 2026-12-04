import { cleanup, render, screen } from '@testing-library/react';
import MainEmptySection from './main-empty-section';

describe('MainEmptySection', () => {
  afterEach(cleanup);

  it('should show the empty state for the current city', () => {
    render(<MainEmptySection currentCity="Hamburg" />);

    expect(screen.getByText('No places to stay available')).toBeVisible();
    expect(screen.getByText('We could not find any property available at the moment in Hamburg')).toBeVisible();
  });
});
