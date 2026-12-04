import { configureStore } from '@reduxjs/toolkit';
import { cleanup, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { rootReducer } from '../../../store/root-reducer';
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
});
