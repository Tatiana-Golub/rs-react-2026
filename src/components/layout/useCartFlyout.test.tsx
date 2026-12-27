import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useCartFlyout } from './useCartFlyout';

function TestComponent({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const cartRef = useCartFlyout(isOpen, onClose);

  return (
    <div>
      <button type="button">Outside</button>
      <div ref={cartRef} data-testid="cart-flyout">
        <button type="button">Inside</button>
      </div>
    </div>
  );
}

describe('useCartFlyout', () => {
  it('returns a ref attached to the cart element', () => {
    render(<TestComponent isOpen={false} onClose={vi.fn()} />);

    expect(screen.getByTestId('cart-flyout')).toBeInTheDocument();
  });

  it('does not close the flyout when it is closed', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(<TestComponent isOpen={false} onClose={onClose} />);

    await user.click(screen.getByRole('button', { name: 'Outside' }));
    await user.keyboard('{Escape}');

    expect(onClose).not.toHaveBeenCalled();
  });

  it('closes the flyout when clicking outside', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(<TestComponent isOpen onClose={onClose} />);

    await user.click(screen.getByRole('button', { name: 'Outside' }));

    expect(onClose).toHaveBeenCalledOnce();
  });

  it('does not close the flyout when clicking inside', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(<TestComponent isOpen onClose={onClose} />);

    await user.click(screen.getByRole('button', { name: 'Inside' }));

    expect(onClose).not.toHaveBeenCalled();
  });

  it('closes the flyout when Escape is pressed', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(<TestComponent isOpen onClose={onClose} />);

    await user.keyboard('{Escape}');

    expect(onClose).toHaveBeenCalledOnce();
  });

  it('removes event listeners when the flyout is closed', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    const { rerender } = render(<TestComponent isOpen onClose={onClose} />);

    rerender(<TestComponent isOpen={false} onClose={onClose} />);

    await user.click(screen.getByRole('button', { name: 'Outside' }));
    await user.keyboard('{Escape}');

    expect(onClose).not.toHaveBeenCalled();
  });
});
