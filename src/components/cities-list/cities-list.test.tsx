import { cleanup, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import CitiesList from './cities-list';

describe('CitiesList', () => {
  afterEach(cleanup);

  it.each(['Paris', 'Amsterdam'])('should highlight %s when it is the current city', (currentCity) => {
    const cities = ['Paris', 'Amsterdam', 'Brussels'];

    render(
      <MemoryRouter>
        <CitiesList cities={cities} currentCity={currentCity} onCityChange={vi.fn()} />
      </MemoryRouter>
    );

    const list = within(screen.getByRole('list'));
    expect(list.getAllByRole('link')).toHaveLength(cities.length);
    expect(list.getByRole('link', { name: currentCity })).toHaveClass('tabs__item--active');

    cities.filter((city) => city !== currentCity).forEach((city) => {
      expect(list.getByRole('link', { name: city })).not.toHaveClass('tabs__item--active');
    });
  });
});
