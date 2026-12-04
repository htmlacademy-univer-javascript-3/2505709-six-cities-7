import { cleanup, render, screen } from '@testing-library/react';
import LoginForm from './login-form';

describe('LoginForm', () => {
  afterEach(cleanup);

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
});
