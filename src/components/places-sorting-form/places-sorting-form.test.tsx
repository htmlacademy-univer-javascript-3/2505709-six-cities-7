import { cleanup, render, screen, within } from '@testing-library/react';
import { SortType } from '../../const';
import PlacesSortingForm from './places-sorting-form';

describe('PlacesSortingForm', () => {
  afterEach(cleanup);

  it.each([SortType.PriceLowToHight, SortType.TopRated])('should show %s as the current sort', (currentSort) => {
    render(<PlacesSortingForm currentSort={currentSort} onSortChange={vi.fn()} />);

    expect(screen.getByText('Sort by')).toBeVisible();
    expect(screen.getByText(currentSort)).toBeVisible();

    const options = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(options.map((option) => option.textContent)).toEqual([
      'Popular',
      'Price: low to high',
      'Price: high to low',
      'Top rated first',
    ]);
  });
});
