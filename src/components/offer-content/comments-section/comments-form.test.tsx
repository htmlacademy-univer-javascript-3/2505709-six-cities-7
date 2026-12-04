import { configureStore } from '@reduxjs/toolkit';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { APIRoute, NameSpace } from '../../../const';
import { OfferDetailsSlice } from '../../../store/offer-details/offer-details';
import { rootReducer } from '../../../store/root-reducer';
import { createDeferred, createTestStore, renderWithStore } from '../../../utils/test-utils';
import { CommentsSlice } from '../../../store/comments/comments';
import ErrorMessage from '../../error-message/error-message';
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
    const { store, apiMock } = createTestStore({
      [NameSpace.OfferDetailsData]: { ...OfferDetailsSlice.getInitialState(), offerDetailsId: 'studio' },
    });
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

  it('should lock the whole form, send once and reset after a delayed success', async () => {
    const user = userEvent.setup();
    const offerId = 'studio-123';
    const comment = 'A quiet studio by the canal, close to public transport.';
    const rating = 4;
    const { store, apiMock } = createTestStore({
      [NameSpace.OfferDetailsData]: { ...OfferDetailsSlice.getInitialState(), offerDetailsId: offerId },
      [NameSpace.CommentsData]: { ...CommentsSlice.getInitialState(), commentsOfferId: offerId },
    });
    const endpoint = `${APIRoute.Comments}/${offerId}`;
    const postedComment = {
      comment,
      rating,
      id: 'review-1',
      user: { name: 'Alex', avatarUrl: '/alex.jpg', isPro: false },
      date: '2026-12-01',
    };
    const response = createDeferred<[number, typeof postedComment]>();
    apiMock.onPost(endpoint).reply(() => response.promise);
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
    expect(review).toBeDisabled();
    expect(review).toHaveValue(comment);
    expect(submit).toBeDisabled();
    screen.getAllByRole('radio').forEach((radio) => expect(radio).toBeDisabled());
    const form = submit.closest('form');
    if (!form) {
      throw new Error('Review submit button is outside its form');
    }
    fireEvent.submit(form);
    expect(apiMock.history.post).toHaveLength(1);
    response.resolve([201, postedComment]);

    await waitFor(() => expect(review).toHaveValue(''));
    expect(review).toBeEnabled();
    expect(screen.queryByRole('radio', { checked: true })).not.toBeInTheDocument();
    expect(submit).toBeDisabled();
    expect(apiMock.history.post).toHaveLength(1);
    expect(apiMock.history.post[0]).toMatchObject({ url: endpoint, data: JSON.stringify({ comment, rating }) });
    expect(store.getState()[NameSpace.CommentsData].comments).toEqual([postedComment]);
  });

  it('should keep the entered review and unlock the fields after a failed POST', async () => {
    const user = userEvent.setup();
    const offerId = 'studio';
    const comment = 'A quiet studio by the canal, close to public transport.';
    const response = createDeferred<[number, { message: string }]>();
    const { store, apiMock } = createTestStore({
      [NameSpace.OfferDetailsData]: { ...OfferDetailsSlice.getInitialState(), offerDetailsId: offerId },
    });
    apiMock.onPost(`${APIRoute.Comments}/${offerId}`).reply(() => response.promise);
    renderWithStore(<><CommentsForm /><ErrorMessage /></>, store);

    const review = screen.getByRole('textbox', { name: 'Your review' });
    const submit = screen.getByRole('button', { name: 'Submit' });
    await user.click(review);
    await user.paste(comment);
    await user.click(screen.getByTitle('good'));
    await user.click(submit);
    expect(review).toBeDisabled();
    response.resolve([503, { message: 'Review service is unavailable' }]);

    expect(await screen.findByRole('alert')).toHaveTextContent('Review service is unavailable');
    expect(review).toBeEnabled();
    expect(review).toHaveValue(comment);
    expect(screen.getByRole('radio', { checked: true })).toBeEnabled();
    expect(submit).toBeEnabled();
    expect(apiMock.history.post).toHaveLength(1);
  });
});
