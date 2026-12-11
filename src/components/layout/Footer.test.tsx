import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Footer from './Footer.tsx';

describe('Footer', () => {
  it('preserves author privacy notice, about link, and renders the 6-card Other projects grid', () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>,
    );

    expect(screen.getByText(/100% local browser execution/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /about & rationale/i })).toHaveAttribute(
      'href',
      '/about',
    );

    expect(screen.getByText('Other projects')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /my portfolio/i })).toHaveAttribute(
      'href',
      'https://ross-wilkinson.github.io/',
    );

    const expectedCards = [
      { name: /ross wilkinson — portfolio/i, href: 'https://ross-wilkinson.github.io/' },
      {
        name: /cadence-lock explorer/i,
        href: 'https://ross-wilkinson.github.io/cadence-lock-investigator/',
      },
      {
        name: /tour de france simulator/i,
        href: 'https://ross-wilkinson.github.io/cycling-sim/#/tour',
      },
      {
        name: /hyrox conditioning method/i,
        href: 'https://ross-wilkinson.github.io/hyrox-method/',
      },
      {
        name: /field physiology labs/i,
        href: 'https://ross-wilkinson.github.io/field-physiology-labs/',
      },
      {
        name: /commodity risk report/i,
        href: 'https://ross-wilkinson.github.io/commodity-risk-report/',
      },
    ];

    for (const card of expectedCards) {
      expect(screen.getByRole('link', { name: card.name })).toHaveAttribute('href', card.href);
    }
  });
});
