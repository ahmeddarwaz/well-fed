import { Outlet } from 'react-router';
import { CartDrawer } from '../cart/CartDrawer';
import { Sidebar } from './Sidebar';

export function AppShell() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--wf-bg)] text-[var(--wf-ink)]">
      <Sidebar />
      <main className="min-w-0 flex-1 px-4 py-7 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <Outlet />
        </div>
      </main>
      <CartDrawer />
    </div>
  );
}
