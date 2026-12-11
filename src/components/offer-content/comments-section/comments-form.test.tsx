import { configureStore } from '@reduxjs/toolkit';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { APIRoute, NameSpace } from '../../../const';
import { OfferDetailsSlice } from '../../../store/offer-details/offer-details';
import { rootReducer } from '../../../store/root-reducer';
import { createTestStore, renderWithStore } from '../../../utils/test-utils';
import CommentsForm from './comments-form';

describe('CommentsForm', () => {
  afterEach(cleanup);

  it('should show a blank review, five unselected ratings and a disabled submit button', () => {
    const store = configureStore({ reducer: rootReducer });

    render(
      <Provider store={store}>
        <CommentsForm />
      </Provider>
    );

    expect(screen.getByRole('textbox', { name: 'Your review' })).toHaveValue('');
    const ratings = screen.getAllByRole('radio');
    expect(ratings.map((rating) => rating.getAttribute('value'))).toEqual(['5', '4', '3', '2', '1']);
    expect(screen.queryByRole('radio', { checked: true })).not.toBeInTheDocument();
    expect(screen.getByText('50 characters')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
  });

  it('should require a rating and enforce the review length limits', async () => {
    const user = userEvent.setup();
    const { store, apiMock } = createTestStore();
    renderWithStore(<CommentsForm />, store);

    const review = screen.getByRole('textbox', { name: 'Your review' });
    const submit = screen.getByRole('button', { name: 'Submit' });
    await user.click(review);
    await user.paste('x'.repeat(49));
    await user.click(screen.getByTitle('perfect'));
    expect(submit).toBeDisabled();

    await user.clear(review);
    await user.paste('x'.repeat(300));
    expect(submit).toBeEnabled();
    await user.type(review, 'x');
    expect(submit).toBeDisabled();
    await user.click(submit);
    expect(apiMock.history.post).toHaveLength(0);
  });

  it('should send the offer review and reset the fields after success', async () => {
    const user = userEvent.setup();
    const offerId = 'studio-123';
    const comment = 'A quiet studio by the canal, close to public transport.';
    const rating = 4;
    const { store, apiMock } = createTestStore({
      [NameSpace.OfferDetailsData]: { ...OfferDetailsSlice.getInitialState(), offerDetailsId: offerId },
    });
    const endpoint = `${APIRoute.Comments}/${offerId}`;
    const postedComment = {
      comment,
      rating,
      id: 'review-1',
      user: { name: 'Alex', avatarUrl: '/alex.jpg', isPro: false },
      date: '2026-12-01',
    };
    apiMock.onPost(endpoint).reply(201, postedComment);
    renderWithStore(<CommentsForm />, store);

    const review = screen.getByRole('textbox', { name: 'Your review' });
    const submit = screen.getByRole('button', { name: 'Submit' });
    await user.click(review);
    await user.paste(comment);
    expect(submit).toBeDisabled();

    await user.click(screen.getByTitle('good'));
    expect(screen.getByRole('radio', { checked: true })).toHaveAttribute('value', '4');
    expect(submit).toBeEnabled();
    await user.click(submit);

    await waitFor(() => expect(review).toHaveValue(''));
    expect(screen.queryByRole('radio', { checked: true })).not.toBeInTheDocument();
    expect(submit).toBeDisabled();
    expect(apiMock.history.post).toHaveLength(1);
    expect(apiMock.history.post[0]).toMatchObject({ url: endpoint, data: JSON.stringify({ comment, rating }) });
    expect(store.getState()[NameSpace.CommentsData].comments).toEqual([postedComment]);
  });
});
