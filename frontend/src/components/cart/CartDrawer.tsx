import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Bike,
  CheckCircle2,
  ChefHat,
  Minus,
  Plus,
  Receipt,
  ShoppingBag,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { ApiError } from '../../api/client';
import { createCommande } from '../../api/orders';
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/currency';
import type { TypeCommande } from '../../types/api';

const ORDER_TYPES: Array<{
  value: TypeCommande;
  label: string;
  emoji: string;
  icon: typeof UtensilsCrossed;
}> = [
  { value: 'SUR_PLACE', label: 'Sur place', emoji: '🍽️', icon: UtensilsCrossed },
  { value: 'A_EMPORTER', label: 'À emporter', emoji: '🛍️', icon: ShoppingBag },
  { value: 'LIVRAISON', label: 'En livraison', emoji: '🛵', icon: Bike },
];

export function CartDrawer() {
  const {
    items,
    drawerOpen,
    orderType,
    totalCount,
    subtotal,
    deliveryFee,
    serviceCharge,
    grandTotal,
    closeDrawer,
    setOrderType,
    addItem,
    decrementItem,
    removeItem,
    clearCart,
  } = useCart();

  const [nomClient, setNomClient] = useState('');
  const [telephone, setTelephone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submittedOrderId, setSubmittedOrderId] = useState<number | null>(null);

  useEffect(() => {
    if (!drawerOpen) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeDrawer();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, closeDrawer]);

  if (!drawerOpen) {
    return null;
  }

  const handleCheckout = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    const trimmedName = nomClient.trim();
    const trimmedPhone = telephone.trim();

    if (items.length === 0) {
      setError('Votre panier est vide.');
      return;
    }
    if (!trimmedName) {
      setError('Veuillez indiquer le nom du client.');
      return;
    }
    if (!trimmedPhone) {
      setError('Veuillez indiquer un numéro de téléphone.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createCommande({
        nomClient: trimmedName,
        telephoneClient: trimmedPhone,
        typeCommande: orderType,
        lignesCommande: items.map((item) => ({
          quantite: item.quantite,
          plat: { id: item.plat.id },
        })),
      });
      setSubmittedOrderId(created.id);
      clearCart();
      setNomClient('');
      setTelephone('');
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Impossible d'enregistrer la commande.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-stone-950/50 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          closeDrawer();
        }
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Panier et addition Well Fed"
        className="flex h-full w-full max-w-md flex-col bg-[#FAF8F5] shadow-2xl"
      >
        {/* Receipt Top Header */}
        <div className="flex items-center justify-between border-b border-[var(--wf-border)] bg-[var(--wf-surface)] px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--wf-accent-soft)] text-[var(--wf-accent)]">
              <Receipt className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-[var(--wf-ink)]">
                Votre Addition
              </h2>
              <p className="text-xs text-[var(--wf-ink-muted)]">
                Well Fed · {totalCount} article{totalCount > 1 ? 's' : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Fermer le panier"
            className="rounded-xl p-2 text-[var(--wf-ink-muted)] transition-colors hover:bg-[var(--wf-surface-muted)] hover:text-[var(--wf-ink)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Order Type Toggle */}
        <div className="border-b border-[var(--wf-border)] bg-[var(--wf-surface)] px-5 py-3">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--wf-ink-muted)]">
            Mode de service
          </p>
          <div
            role="group"
            aria-label="Type de commande"
            className="grid grid-cols-3 gap-2"
          >
            {ORDER_TYPES.map(({ value, label, emoji }) => {
              const active = orderType === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setOrderType(value)}
                  className={`flex flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2.5 text-xs font-semibold transition-all ${
                    active
                      ? 'border-[var(--wf-accent)] bg-[var(--wf-accent-soft)] text-[var(--wf-accent-hover)] shadow-xs'
                      : 'border-[var(--wf-border)] bg-[var(--wf-bg)] text-[var(--wf-ink-muted)] hover:bg-[var(--wf-surface-muted)] hover:text-[var(--wf-ink)]'
                  }`}
                >
                  <span aria-hidden="true" className="text-base leading-none">
                    {emoji}
                  </span>
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Receipt Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {submittedOrderId !== null && items.length === 0 ? (
            <div className="rounded-2xl border border-[#16A34A]/30 bg-green-50/70 p-6 text-center">
              <CheckCircle2
                className="mx-auto h-10 w-10 text-[#16A34A]"
                aria-hidden="true"
              />
              <h3 className="mt-3 font-display text-lg font-bold text-stone-900">
                Commande validée avec succès
              </h3>
              <p className="mt-1 text-sm text-stone-600">
                Commande #{submittedOrderId} enregistrée et transmise en cuisine.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmittedOrderId(null);
                  closeDrawer();
                }}
                className="mt-4 rounded-xl bg-[var(--wf-accent)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--wf-accent-hover)]"
              >
                Retour à la carte
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--wf-border)] bg-[var(--wf-surface)] px-6 py-12 text-center">
              <ChefHat
                className="h-10 w-10 text-[var(--wf-accent)]/70"
                aria-hidden="true"
              />
              <p className="mt-3 font-display text-base font-bold text-[var(--wf-ink)]">
                Votre panier est vide
              </p>
              <p className="mt-1 text-xs text-[var(--wf-ink-muted)]">
                Ajoutez des plats depuis La Carte pour composer votre addition.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-[var(--wf-border)] bg-[var(--wf-surface)] shadow-sm">
              {/* Receipt paper header */}
              <div className="border-b border-dashed border-[var(--wf-border)] px-4 py-3 text-center">
                <p className="font-display text-sm font-bold tracking-wide text-[var(--wf-ink)]">
                  WELL FED · BISTRO &amp; TABLE
                </p>
                <p className="font-mono text-[11px] text-[var(--wf-ink-muted)]">
                  TICKET DE COMMANDE ·{' '}
                  {ORDER_TYPES.find((t) => t.value === orderType)?.label.toUpperCase()}
                </p>
              </div>

              {/* Itemized lines */}
              <ul className="divide-y divide-dashed divide-[var(--wf-border)] px-4">
                {items.map(({ plat, quantite }) => (
                  <li
                    key={plat.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[var(--wf-ink)]">
                        {plat.nom}
                      </p>
                      <p className="font-mono text-xs text-[var(--wf-ink-muted)]">
                        {formatCurrency(plat.prix)} × {quantite}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="inline-flex items-center rounded-lg border border-[var(--wf-border)] bg-[var(--wf-bg)]">
                        <button
                          type="button"
                          onClick={() => decrementItem(plat.id)}
                          aria-label={`Diminuer ${plat.nom}`}
                          className="p-1 text-[var(--wf-ink-muted)] hover:text-[var(--wf-ink)]"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="min-w-6 text-center font-mono text-xs font-bold text-[var(--wf-ink)]">
                          {quantite}
                        </span>
                        <button
                          type="button"
                          onClick={() => addItem(plat)}
                          aria-label={`Augmenter ${plat.nom}`}
                          className="p-1 text-[var(--wf-accent)] hover:text-[var(--wf-accent-hover)]"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <span className="w-20 text-right font-mono text-xs font-bold text-[var(--wf-ink)]">
                        {formatCurrency(plat.prix * quantite)}
                      </span>

                      <button
                        type="button"
                        onClick={() => {
                          removeItem(plat.id);
                          setNotice('Article retiré du panier');
                        }}
                        aria-label={`Supprimer ${plat.nom} du panier`}
                        className="rounded-md p-1 text-stone-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Receipt totals */}
              <div className="space-y-1.5 border-t border-dashed border-[var(--wf-border)] bg-[#FAF8F5]/70 px-4 py-3.5 font-mono text-xs">
                <div className="flex items-center justify-between text-[var(--wf-ink-muted)]">
                  <span>Sous-total</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                {orderType === 'LIVRAISON' && (
                  <div className="flex items-center justify-between text-[var(--wf-ink-muted)]">
                    <span>Frais de livraison</span>
                    <span>{formatCurrency(deliveryFee)}</span>
                  </div>
                )}
                {orderType === 'SUR_PLACE' && (
                  <div className="flex items-center justify-between text-[var(--wf-ink-muted)]">
                    <span>Service en salle (5%)</span>
                    <span>{formatCurrency(serviceCharge)}</span>
                  </div>
                )}
                {orderType === 'A_EMPORTER' && (
                  <div className="flex items-center justify-between text-[#16A34A]">
                    <span>Emballage à emporter</span>
                    <span>Offert</span>
                  </div>
                )}
                <div className="flex items-center justify-between border-t border-[var(--wf-border)] pt-2.5 text-base font-extrabold text-[var(--wf-ink)]">
                  <span>TOTAL À PAYER</span>
                  <span className="text-[var(--wf-accent)]">
                    {formatCurrency(grandTotal)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Checkout Footer */}
        {items.length > 0 && (
          <form
            noValidate
            onSubmit={(e) => void handleCheckout(e)}
            className="space-y-3 border-t border-[var(--wf-border)] bg-[var(--wf-surface)] px-5 py-4"
          >
            {notice && (
              <p
                role="status"
                className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900"
              >
                {notice}
              </p>
            )}
            {error && (
              <p
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800"
              >
                {error}
              </p>
            )}
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                aria-label="Nom du client panier"
                value={nomClient}
                onChange={(e) => setNomClient(e.target.value)}
                placeholder="Votre nom *"
                className="rounded-xl border border-[var(--wf-border)] bg-[var(--wf-bg)] px-3 py-2 text-sm text-[var(--wf-ink)] focus:border-[var(--wf-accent)] focus:outline-none"
              />
              <input
                type="text"
                aria-label="Téléphone client panier"
                value={telephone}
                onChange={(e) => setTelephone(e.target.value)}
                placeholder="Téléphone *"
                className="rounded-xl border border-[var(--wf-border)] bg-[var(--wf-bg)] px-3 py-2 text-sm text-[var(--wf-ink)] focus:border-[var(--wf-accent)] focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={clearCart}
                className="rounded-xl border border-[var(--wf-border)] px-3 py-2.5 text-xs font-semibold text-[var(--wf-ink-muted)] transition-colors hover:bg-[var(--wf-surface-muted)] hover:text-[var(--wf-ink)]"
              >
                Vider
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 rounded-xl bg-[var(--wf-accent)] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-[var(--wf-accent-hover)] hover:shadow-md disabled:opacity-60"
              >
                {submitting
                  ? 'Enregistrement...'
                  : `Valider la commande · ${formatCurrency(grandTotal)}`}
              </button>
            </div>
          </form>
        )}
      </aside>
    </div>
  );
}
