import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

function createDefaultFetchStub() {
  return vi.fn(async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input.toString();

    if (url.includes('/api/analytics/chiffre-affaires')) {
      return new Response(
        JSON.stringify({ totalRevenu: 0, nombreCommandes: 0 }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    return new Response(JSON.stringify([]), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  });
}

describe('App navigation shell (FE-NAV-01)', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/');
    vi.stubGlobal('fetch', createDefaultFetchStub());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('renders navigation links for all 6 restaurant operations sections', async () => {
    render(<App />);

    const expectedLinks: Array<{ label: string; href: string }> = [
      { label: 'La Carte', href: '/menu' },
      { label: 'Commandes', href: '/orders' },
      { label: 'Plan des Tables', href: '/tables' },
      { label: 'Gestion des Livraisons', href: '/deliveries' },
      { label: 'Stock & Matières Premières', href: '/inventory' },
      { label: 'Statistiques de Vente', href: '/' },
    ];

    for (const { label, href } of expectedLinks) {
      const link = screen.getByRole('link', { name: label });
      expect(link).toBeInTheDocument();
      expect(link).toHaveAttribute('href', href);
    }

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Tableau de bord' })
    ).toBeInTheDocument();
  });

  it('switches active route views cleanly via React Router without page reload', async () => {
    const user = userEvent.setup();
    render(<App />);

    const routes: Array<{ label: string; path: string; heading: RegExp | string }> = [
      { label: 'La Carte', path: '/menu', heading: /Bienvenue chez Well Fed/i },
      { label: 'Commandes', path: '/orders', heading: 'Commandes' },
      { label: 'Plan des Tables', path: '/tables', heading: 'Tables & Réservations' },
      { label: 'Gestion des Livraisons', path: '/deliveries', heading: 'Livraisons' },
      { label: 'Stock & Matières Premières', path: '/inventory', heading: 'Inventaire' },
      { label: 'Statistiques de Vente', path: '/', heading: 'Tableau de bord' },
    ];

    for (const { label, path, heading } of routes) {
      await user.click(screen.getByRole('link', { name: label }));
      expect(window.location.pathname).toBe(path);
      expect(
        await screen.findByRole('heading', { level: 1, name: heading })
      ).toBeInTheDocument();
    }
  });

  it('redirects unknown paths cleanly to /', async () => {
    window.history.pushState({}, '', '/inexistant');
    render(<App />);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Tableau de bord' })
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
  });
});
