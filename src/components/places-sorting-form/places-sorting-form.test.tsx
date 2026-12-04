import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

  it.each([
    ['Popular', SortType.Popular],
    ['Price: low to high', SortType.PriceLowToHight],
    ['Price: high to low', SortType.PriceHighToLow],
    ['Top rated first', SortType.TopRated],
  ])('should select %s, close the options and let the user reopen them', async (label, sortType) => {
    const user = userEvent.setup();
    const onSortChange = vi.fn();
    render(<PlacesSortingForm currentSort={SortType.Popular} onSortChange={onSortChange} />);

    await user.click(within(screen.getByRole('list')).getByText(label));
    expect(onSortChange.mock.calls).toEqual([[sortType]]);
    expect(screen.queryByRole('list')).not.toBeInTheDocument();

    await user.click(screen.getByText('Sort by'));
    expect(screen.getByRole('list')).toBeVisible();

    await user.click(screen.getByText('Sort by'));
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });
});
