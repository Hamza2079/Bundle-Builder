import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

describe('BundleBuilder integration', () => {
  it('tracks per-variant quantities independently and keeps card & review steppers in sync', async () => {
    const user = userEvent.setup();
    render(<App />);

    const floodlightCard = screen.getByRole('article', { name: 'Wyze Cam Floodlight v2' });

    // Initially White is active with qty 0
    expect(within(floodlightCard).getByText('0')).toBeInTheDocument();

    // Add 2 White
    const incWhite = within(floodlightCard).getByRole('button', {
      name: 'Increase quantity of Wyze Cam Floodlight v2 (White)',
    });
    await user.click(incWhite);
    await user.click(incWhite);
    expect(within(floodlightCard).getByText('2')).toBeInTheDocument();

    // Switch card chip to Black -> card stepper reads 0 while White (x2) stays in review panel
    const blackChip = within(floodlightCard).getByRole('radio', { name: 'Black' });
    await user.click(blackChip);
    expect(within(floodlightCard).getByText('0')).toBeInTheDocument();

    const reviewPanel = screen.getByRole('complementary', { name: 'Your security system' });
    expect(
      within(reviewPanel).getByRole('group', {
        name: 'Wyze Cam Floodlight v2 (White) quantity',
      }),
    ).toBeInTheDocument();

    // Add 1 Black -> review panel now shows both White and Black lines
    const incBlack = within(floodlightCard).getByRole('button', {
      name: 'Increase quantity of Wyze Cam Floodlight v2 (Black)',
    });
    await user.click(incBlack);
    expect(
      within(reviewPanel).getByRole('group', {
        name: 'Wyze Cam Floodlight v2 (Black) quantity',
      }),
    ).toBeInTheDocument();

    // Decreasing Black from the review panel updates the card stepper too
    const decBlackInReview = within(reviewPanel).getByRole('button', {
      name: 'Decrease quantity of Wyze Cam Floodlight v2 (Black)',
    });
    await user.click(decBlackInReview);
    expect(within(floodlightCard).getByText('0')).toBeInTheDocument();
  });

  it('advances accordion steps with Next button and persists saved system across reloads', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    // Step 1 open by default; click Next: Choose your plan
    await user.click(screen.getByRole('button', { name: /Next: Choose your plan/i }));
    expect(screen.getByRole('button', { name: /^Choose your plan/i })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(screen.getByRole('button', { name: /^Choose your cameras/i })).toHaveAttribute(
      'aria-expanded',
      'false',
    );

    // Save system for later
    await user.click(screen.getByRole('button', { name: 'Save my system for later' }));
    expect(screen.getByText('Your system has been saved.')).toBeInTheDocument();

    // Simulate page reload by unmounting and remounting App
    unmount();
    render(<App />);

    // Open step is restored to Choose your plan
    expect(screen.getByRole('button', { name: /^Choose your plan/i })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });
});
