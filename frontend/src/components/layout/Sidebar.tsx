import { useState } from 'react';
import { NavLink } from 'react-router';
import {
  Armchair,
  Bike,
  ChefHat,
  LayoutDashboard,
  Menu,
  Package,
  ShoppingBag,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/currency';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/menu', label: 'La Carte', icon: UtensilsCrossed },
  { to: '/orders', label: 'Commandes', icon: ShoppingBag },
  { to: '/tables', label: 'Plan des Tables', icon: Armchair },
  { to: '/deliveries', label: 'Gestion des Livraisons', icon: Bike },
  { to: '/inventory', label: 'Stock & Matières Premières', icon: Package },
  { to: '/', label: 'Statistiques de Vente', icon: LayoutDashboard, end: true },
];

export function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalCount, grandTotal, openDrawer } = useCart();

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--wf-border)] bg-[var(--wf-surface)]/95 shadow-xs backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <NavLink
          to="/menu"
          className="flex shrink-0 items-center gap-3 focus:outline-none"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#EA580C] to-[#E11D48] text-white shadow-sm">
            <ChefHat className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <span className="font-display block text-xl font-extrabold tracking-tight text-[var(--wf-ink)]">
              Well Fed
            </span>
            <span className="block text-[11px] font-medium tracking-wide text-[var(--wf-ink-muted)]">
              Saveurs &amp; Bistro
            </span>
          </div>
        </NavLink>

        {/* Desktop Navigation Tabs */}
        <nav
          id="primary-navigation"
          aria-label="Navigation principale"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-[var(--wf-accent-soft)] text-[var(--wf-accent-hover)] shadow-2xs ring-1 ring-[#EA580C]/20'
                    : 'text-[var(--wf-ink-muted)] hover:bg-[var(--wf-surface-muted)] hover:text-[var(--wf-ink)]'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Right Actions: Cart Drawer Trigger & Mobile Menu */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Ouvrir le panier (${totalCount} articles)`}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--wf-ink)] px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-stone-800 hover:shadow-md"
          >
            <ShoppingBag className="h-4 w-4 text-orange-400" aria-hidden="true" />
            <span className="hidden sm:inline">Panier</span>
            <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-[var(--wf-accent)] px-1.5 py-0.5 text-xs font-bold text-white">
              {totalCount}
            </span>
            {totalCount > 0 && (
              <span className="hidden font-mono text-xs text-orange-200 xl:inline">
                · {formatCurrency(grandTotal)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            className="inline-flex items-center justify-center rounded-xl border border-[var(--wf-border)] bg-[var(--wf-surface)] p-2 text-[var(--wf-ink)] transition-colors hover:bg-[var(--wf-surface-muted)] lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-[var(--wf-border)] bg-[var(--wf-surface)] px-4 py-3 lg:hidden"
        >
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[var(--wf-accent-soft)] text-[var(--wf-accent-hover)]'
                      : 'text-[var(--wf-ink-muted)] hover:bg-[var(--wf-surface-muted)] hover:text-[var(--wf-ink)]'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
