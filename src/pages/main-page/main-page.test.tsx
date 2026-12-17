import { cleanup, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NameSpace } from '../../const';
import { createTestStore, makeOffer, renderWithStore } from '../../utils/test-utils';
import MainPage from './main-page';

vi.mock('../../components/map/map', () => ({
  default: ({ activeOfferId }: { activeOfferId: string }) => <output aria-label="Highlighted offer">{activeOfferId}</output>,
}));

describe('MainPage', () => {
  afterEach(cleanup);

  const first = makeOffer({ title: 'Canal studio', price: 150, rating: 2 });
  const budget = makeOffer({ id: 'budget', title: 'Budget room', price: 70, rating: 3 });
  const top = makeOffer({ id: 'top-rated', title: 'Garden apartment', price: 100, rating: 5 });
  const amsterdam = makeOffer({
    id: 'amsterdam-loft',
    title: 'Amsterdam loft',
    city: { ...first.city, name: 'Amsterdam' },
  });

  function renderMainPage(offersStatus: 'success' | 'error' = 'success') {
    const { store } = createTestStore({
      [NameSpace.OffersData]: { city: 'Paris', offers: [first, budget, top, amsterdam], offersStatus },
    });
    renderWithStore(<MainPage />, store);
    return store;
  }

  function cardTitles() {
    return screen.getAllByRole('article').map((card) => within(card).getByRole('heading').textContent);
  }

  it('should filter the cards and update the count and selected tab when the city changes', async () => {
    const user = userEvent.setup();
    const store = renderMainPage();
    expect(cardTitles()).toEqual([first.title, budget.title, top.title]);

    const cityLink = screen.getByRole('link', { name: 'Amsterdam' });
    await user.click(cityLink);

    expect(store.getState()[NameSpace.OffersData].city).toBe('Amsterdam');
    expect(cityLink).toHaveClass('tabs__item--active');
    expect(screen.getByText('1 places to stay in Amsterdam')).toBeVisible();
    expect(cardTitles()).toEqual([amsterdam.title]);

    await user.click(screen.getByRole('link', { name: 'Cologne' }));
    expect(screen.getByText('No places to stay available')).toBeVisible();
    expect(screen.getByText(/at the moment in Cologne/)).toBeVisible();
    expect(screen.getByRole('main')).toHaveClass('page__main--index-empty');
    expect(screen.queryByLabelText('Highlighted offer')).not.toBeInTheDocument();
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });

  it('should reorder the current city by price, rating and the original order', async () => {
    const user = userEvent.setup();
    renderMainPage();

    const toggle = screen.getByText('Sort by');
    const sortOrders = [
      ['Price: low to high', [budget.title, top.title, first.title]],
      ['Price: high to low', [first.title, top.title, budget.title]],
      ['Top rated first', [top.title, budget.title, first.title]],
      ['Popular', [first.title, budget.title, top.title]],
    ] as const;

    for (const [label, expectedTitles] of sortOrders) {
      await user.click(toggle);
      await user.click(screen.getByRole('button', { name: label }));
      expect(cardTitles()).toEqual(expectedTitles);
    }
  });

  it('should highlight the matching map marker only while the card is hovered', async () => {
    const user = userEvent.setup();
    renderMainPage();

    const card = screen.getByRole('heading', { name: budget.title });
    const highlightedOffer = screen.getByLabelText('Highlighted offer');
    await user.hover(card);
    expect(highlightedOffer).toHaveTextContent(budget.id);

    await user.unhover(card);
    expect(highlightedOffer).toBeEmptyDOMElement();
  });

  it('should distinguish a server failure from an empty city and offer a retry', () => {
    renderMainPage('error');

    expect(screen.getByRole('heading', { name: 'Could not load offers' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeEnabled();
    expect(screen.queryByText('No places to stay available')).not.toBeInTheDocument();
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });
});
