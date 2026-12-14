import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

describe('App', () => {
  it('renders the starting heading', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
  });

  it('recovers from an error when the retry button is clicked', async () => {
    const user = userEvent.setup();

    vi.spyOn(console, 'error').mockImplementation(() => {});

    render(<App />);

    await user.click(screen.getByRole('button', { name: /test error boundary/iu }));

    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();

    expect(screen.getByRole('button', { name: /test error boundary/iu })).toBeInTheDocument();
  });
});
