import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MockAdapter from 'axios-mock-adapter';
import { APIRoute } from '../../const';
import { dropToken, getToken } from '../../services/token';
import { api } from '../../store';
import LoginForm from './login-form';

describe('LoginForm', () => {
  let apiMock: MockAdapter;

  beforeEach(() => {
    apiMock = new MockAdapter(api, { onNoMatch: 'throwException' });
  });

  afterEach(() => {
    cleanup();
    apiMock.restore();
    dropToken();
  });

  it('should show empty required fields and a disabled sign-in button', () => {
    render(<LoginForm />);

    const email = screen.getByPlaceholderText('Email');
    const password = screen.getByPlaceholderText('Password');
    const submit = screen.getByRole('button', { name: 'Sign in' });

    expect(email).toHaveAttribute('type', 'email');
    expect(email).toBeRequired();
    expect(email).toHaveValue('');
    expect(password).toHaveAttribute('type', 'password');
    expect(password).toBeRequired();
    expect(password).toHaveValue('');
    expect(submit).toHaveAttribute('type', 'submit');
    expect(submit).toBeDisabled();
  });

  it('should require a password with letters and digits and without spaces', async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    const email = screen.getByPlaceholderText('Email');
    const password = screen.getByPlaceholderText('Password');
    const submit = screen.getByRole('button', { name: 'Sign in' });
    await user.type(email, 'traveler@example.com');

    for (const invalidPassword of ['letters', '123456', 'abc 123']) {
      await user.clear(password);
      await user.type(password, invalidPassword);
      expect(submit).toBeDisabled();
    }

    await user.click(submit);
    expect(apiMock.history.post).toHaveLength(0);
  });

  it('should send the entered credentials once and save the returned token', async () => {
    const user = userEvent.setup();
    const email = 'traveler@example.com';
    const password = 'Trip2026';
    apiMock.onPost(APIRoute.Login).reply(200, { email, token: 'test-token', id: 1 });
    render(<LoginForm />);

    await user.type(screen.getByPlaceholderText('Password'), password);
    const submit = screen.getByRole('button', { name: 'Sign in' });
    expect(submit).toBeDisabled();

    await user.type(screen.getByPlaceholderText('Email'), email);
    expect(submit).toBeEnabled();
    await user.click(submit);

    await waitFor(() => expect(getToken()).toBe('test-token'));
    expect(apiMock.history.post).toHaveLength(1);
    expect(apiMock.history.post[0].data).toEqual(JSON.stringify({ email, password }));
  });

  it('should prevent submission when the email fails native input validation', async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    const email = screen.getByPlaceholderText('Email');
    await user.type(email, 'not-an-email');
    await user.type(screen.getByPlaceholderText('Password'), 'Trip2026');
    expect(email).toBeInvalid();

    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(apiMock.history.post).toHaveLength(0);
  });
});
