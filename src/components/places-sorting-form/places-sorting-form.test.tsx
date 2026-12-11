import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SortType } from '../../const';
import PlacesSortingForm from './places-sorting-form';

describe('PlacesSortingForm', () => {
  afterEach(cleanup);

  it.each([
    [SortType.PriceLowToHigh, 'Price: low to high'],
    [SortType.TopRated, 'Top rated first'],
  ])('should show %s with a closed menu and highlight the selected option when opened', async (currentSort, label) => {
    const user = userEvent.setup();
    render(<PlacesSortingForm currentSort={currentSort} onSortChange={vi.fn()} />);

    const toggle = screen.getByRole('button', { name: `Sort by ${label}` });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    await user.click(toggle);

    const options = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(options.map((option) => option.textContent)).toEqual([
      'Popular',
      'Price: low to high',
      'Price: high to low',
      'Top rated first',
    ]);
    const selected = within(screen.getByRole('list')).getByRole('button', { name: label, pressed: true });
    expect(selected.closest('li')).toHaveClass('places__option--active');
  });

  it.each([
    ['Popular', SortType.Popular],
    ['Price: low to high', SortType.PriceLowToHigh],
    ['Price: high to low', SortType.PriceHighToLow],
    ['Top rated first', SortType.TopRated],
  ])('should select %s, close the options and let the user reopen them', async (label, sortType) => {
    const user = userEvent.setup();
    const onSortChange = vi.fn();
    render(<PlacesSortingForm currentSort={SortType.Popular} onSortChange={onSortChange} />);

    await user.click(screen.getByRole('button', { name: 'Sort by Popular' }));
    await user.click(within(screen.getByRole('list')).getByText(label));
    expect(onSortChange.mock.calls).toEqual([[sortType]]);
    expect(screen.queryByRole('list')).not.toBeInTheDocument();

    await user.click(screen.getByText('Sort by'));
    expect(screen.getByRole('list')).toBeVisible();

    await user.click(screen.getByText('Sort by'));
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });
});
