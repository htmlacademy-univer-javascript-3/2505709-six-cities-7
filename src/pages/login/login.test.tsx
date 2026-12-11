import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Login from './login';

describe('Login page', () => {
  afterEach(cleanup);

  it('should render the sign-in form and allow navigation home through the logo', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<h1>Home</h1>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    expect(screen.getByPlaceholderText('Email')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Amsterdam' })).toBeVisible();

    await user.click(screen.getByRole('link', { name: '6 cities logo' }));
    expect(screen.getByRole('heading', { name: 'Home' })).toBeVisible();
  });
});
