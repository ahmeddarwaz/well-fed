import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Flame,
  Leaf,
  Minus,
  Pencil,
  Plus,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import { ApiError } from '../api/client';
import {
  assignPlatCategory,
  createCategorie,
  createPlat,
  deleteCategorie,
  deletePlat,
  getCategories,
  getPlats,
  getPlatsByCategorie,
  getPlatsByPrix,
  getPlatsDisponibles,
  unassignPlatCategory,
  updateCategorie,
  updatePlat,
} from '../api/menu';
import { AlertBanner } from '../components/ui/AlertBanner';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/currency';
import {
  FOOD_IMAGE_URLS,
  getCulinaryTags,
  getFoodImageUrl,
} from '../utils/foodImages';
import type { Categorie, Plat } from '../types/api';

type DishFilter =
  | { mode: 'all' }
  | { mode: 'disponible' }
  | { mode: 'categorie'; categorieId: number }
  | { mode: 'prix'; min: number; max: number };

function getErrorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    return err.message;
  }
  if (err instanceof Error && err.message.trim().length > 0) {
    return err.message;
  }
  return 'Une erreur inattendue est survenue.';
}

export function MenuPage() {
  const {
    addItem,
    decrementItem,
    getQuantity,
    totalCount,
    grandTotal,
    openDrawer,
  } = useCart();

  const [categories, setCategories] = useState<Categorie[]>([]);
  const [plats, setPlats] = useState<Plat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [activeFilter, setActiveFilter] = useState<DishFilter>({ mode: 'all' });
  const [selectedFilterCatId, setSelectedFilterCatId] = useState<string>('');
  const [minPrix, setMinPrix] = useState<string>('');
  const [maxPrix, setMaxPrix] = useState<string>('');

  // Category modal state
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Categorie | null>(null);
  const [catNom, setCatNom] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catSaving, setCatSaving] = useState(false);
  const [catToDelete, setCatToDelete] = useState<Categorie | null>(null);
  const [catDeleting, setCatDeleting] = useState(false);

  // Dish modal state
  const [platModalOpen, setPlatModalOpen] = useState(false);
  const [editingPlat, setEditingPlat] = useState<Plat | null>(null);
  const [platNom, setPlatNom] = useState('');
  const [platDesc, setPlatDesc] = useState('');
  const [platPrix, setPlatPrix] = useState('');
  const [platDisponible, setPlatDisponible] = useState(true);
  const [platCategorieId, setPlatCategorieId] = useState<string>('');
  const [platSaving, setPlatSaving] = useState(false);
  const [platToDelete, setPlatToDelete] = useState<Plat | null>(null);
  const [platDeleting, setPlatDeleting] = useState(false);
  const [assigningPlatId, setAssigningPlatId] = useState<number | null>(null);

  const fetchPlatsForFilter = useCallback(async (filter: DishFilter) => {
    switch (filter.mode) {
      case 'all':
        return getPlats();
      case 'disponible':
        return getPlatsDisponibles();
      case 'categorie':
        return getPlatsByCategorie(filter.categorieId);
      case 'prix':
        return getPlatsByPrix(filter.min, filter.max);
    }
  }, []);

  const loadInitialData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [catsData, platsData] = await Promise.all([
        getCategories(),
        getPlats(),
      ]);
      setCategories(catsData);
      setPlats(platsData);
      setActiveFilter({ mode: 'all' });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadInitialData();
  }, [loadInitialData]);

  const applyFilter = async (nextFilter: DishFilter) => {
    setLoading(true);
    setError(null);
    setActiveFilter(nextFilter);
    try {
      const data = await fetchPlatsForFilter(nextFilter);
      setPlats(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResetFilters = async () => {
    setSelectedFilterCatId('');
    setMinPrix('');
    setMaxPrix('');
    await applyFilter({ mode: 'all' });
  };

  const handleFilterAll = () => {
    setSelectedFilterCatId('');
    void applyFilter({ mode: 'all' });
  };

  const handleFilterDisponibles = () => {
    setSelectedFilterCatId('');
    if (activeFilter.mode === 'disponible') {
      void applyFilter({ mode: 'all' });
    } else {
      void applyFilter({ mode: 'disponible' });
    }
  };

  const handleFilterCategoryChange = (value: string) => {
    setSelectedFilterCatId(value);
    if (!value) {
      void applyFilter({ mode: 'all' });
      return;
    }
    const catId = Number(value);
    if (!Number.isNaN(catId)) {
      void applyFilter({ mode: 'categorie', categorieId: catId });
    }
  };

  const handlePriceFilterSubmit = (event: FormEvent) => {
    event.preventDefault();
    const min = Number(minPrix);
    const max = Number(maxPrix);
    if (
      minPrix.trim() === '' ||
      maxPrix.trim() === '' ||
      Number.isNaN(min) ||
      Number.isNaN(max)
    ) {
      setError('Veuillez saisir un prix minimum et un prix maximum valides.');
      return;
    }
    if (min < 0 || max < 0 || min > max) {
      setError(
        'Le prix minimum doit être positif et inférieur ou égal au prix maximum.'
      );
      return;
    }
    setSelectedFilterCatId('');
    void applyFilter({ mode: 'prix', min, max });
  };

  // Category CRUD handlers
  const openCreateCatModal = () => {
    setEditingCat(null);
    setCatNom('');
    setCatDesc('');
    setCatModalOpen(true);
  };

  const openEditCatModal = (cat: Categorie) => {
    setEditingCat(cat);
    setCatNom(cat.nom);
    setCatDesc(cat.description ?? '');
    setCatModalOpen(true);
  };

  const handleSaveCategory = async (event: FormEvent) => {
    event.preventDefault();
    const trimmedNom = catNom.trim();
    const trimmedDesc = catDesc.trim();
    if (!trimmedNom) {
      setError('Le nom de la catégorie est obligatoire.');
      return;
    }
    if (trimmedNom.length > 100) {
      setError('Le nom de la catégorie ne doit pas dépasser 100 caractères.');
      return;
    }
    if (trimmedDesc.length > 255) {
      setError('La description ne doit pas dépasser 255 caractères.');
      return;
    }

    setCatSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const payload = {
        nom: trimmedNom,
        description: trimmedDesc.length > 0 ? trimmedDesc : null,
      };
      if (editingCat) {
        await updateCategorie(editingCat.id, payload);
        setSuccess(`Catégorie « ${trimmedNom} » mise à jour.`);
      } else {
        await createCategorie(payload);
        setSuccess(`Catégorie « ${trimmedNom} » créée.`);
      }
      setCatModalOpen(false);
      const [catsData, platsData] = await Promise.all([
        getCategories(),
        fetchPlatsForFilter(activeFilter),
      ]);
      setCategories(catsData);
      setPlats(platsData);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setCatSaving(false);
    }
  };

  const handleConfirmDeleteCategory = async () => {
    if (!catToDelete) {
      return;
    }
    setCatDeleting(true);
    setError(null);
    setSuccess(null);
    try {
      await deleteCategorie(catToDelete.id);
      const deletedName = catToDelete.nom;
      const wasFilteredByDeleted =
        activeFilter.mode === 'categorie' &&
        activeFilter.categorieId === catToDelete.id;
      setCatToDelete(null);

      const nextFilter: DishFilter = wasFilteredByDeleted
        ? { mode: 'all' }
        : activeFilter;
      if (wasFilteredByDeleted) {
        setSelectedFilterCatId('');
        setActiveFilter({ mode: 'all' });
      }

      const [catsData, platsData] = await Promise.all([
        getCategories(),
        fetchPlatsForFilter(nextFilter),
      ]);
      setCategories(catsData);
      setPlats(platsData);
      setSuccess(`Catégorie « ${deletedName} » supprimée.`);
    } catch (err) {
      setCatToDelete(null);
      setError(getErrorMessage(err));
    } finally {
      setCatDeleting(false);
    }
  };

  // Dish CRUD handlers
  const openCreatePlatModal = () => {
    setEditingPlat(null);
    setPlatNom('');
    setPlatDesc('');
    setPlatPrix('');
    setPlatDisponible(true);
    setPlatCategorieId(
      activeFilter.mode === 'categorie' ? String(activeFilter.categorieId) : ''
    );
    setPlatModalOpen(true);
  };

  const openEditPlatModal = (plat: Plat) => {
    setEditingPlat(plat);
    setPlatNom(plat.nom);
    setPlatDesc(plat.description ?? '');
    setPlatPrix(String(plat.prix));
    setPlatDisponible(plat.disponible);
    setPlatCategorieId(plat.categorie ? String(plat.categorie.id) : '');
    setPlatModalOpen(true);
  };

  const handleSavePlat = async (event: FormEvent) => {
    event.preventDefault();
    const trimmedNom = platNom.trim();
    const trimmedDesc = platDesc.trim();
    const parsedPrix = Number(platPrix);

    if (!trimmedNom) {
      setError('Le nom du plat est obligatoire.');
      return;
    }
    if (trimmedNom.length > 100) {
      setError('Le nom du plat ne doit pas dépasser 100 caractères.');
      return;
    }
    if (trimmedDesc.length > 255) {
      setError('La description du plat ne doit pas dépasser 255 caractères.');
      return;
    }
    if (Number.isNaN(parsedPrix) || parsedPrix <= 0) {
      setError('Le prix du plat doit être supérieur à zéro.');
      return;
    }

    const nextCatId = platCategorieId ? Number(platCategorieId) : null;

    setPlatSaving(true);
    setError(null);
    setSuccess(null);
    try {
      if (editingPlat) {
        await updatePlat(editingPlat.id, {
          nom: trimmedNom,
          description: trimmedDesc.length > 0 ? trimmedDesc : null,
          prix: parsedPrix,
          disponible: platDisponible,
        });

        const previousCatId = editingPlat.categorie?.id ?? null;
        if (nextCatId !== previousCatId) {
          if (nextCatId !== null) {
            await assignPlatCategory(editingPlat.id, nextCatId);
          } else {
            await unassignPlatCategory(editingPlat.id);
          }
        }
        setSuccess(`Plat « ${trimmedNom} » mis à jour.`);
      } else {
        await createPlat({
          nom: trimmedNom,
          description: trimmedDesc.length > 0 ? trimmedDesc : null,
          prix: parsedPrix,
          disponible: platDisponible,
          categorie: nextCatId !== null ? { id: nextCatId } : null,
        });
        setSuccess(`Plat « ${trimmedNom} » créé.`);
      }

      setPlatModalOpen(false);
      const platsData = await fetchPlatsForFilter(activeFilter);
      setPlats(platsData);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setPlatSaving(false);
    }
  };

  const handleInlineCategoryChange = async (plat: Plat, value: string) => {
    const nextCatId = value ? Number(value) : null;
    const currentCatId = plat.categorie?.id ?? null;
    if (nextCatId === currentCatId) {
      return;
    }

    setAssigningPlatId(plat.id);
    setError(null);
    setSuccess(null);
    try {
      if (nextCatId !== null) {
        await assignPlatCategory(plat.id, nextCatId);
      } else {
        await unassignPlatCategory(plat.id);
      }
      const platsData = await fetchPlatsForFilter(activeFilter);
      setPlats(platsData);
      setSuccess(
        nextCatId !== null
          ? `Catégorie affectée au plat « ${plat.nom} ».`
          : `Catégorie retirée du plat « ${plat.nom} ».`
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setAssigningPlatId(null);
    }
  };

  const handleConfirmDeletePlat = async () => {
    if (!platToDelete) {
      return;
    }
    setPlatDeleting(true);
    setError(null);
    setSuccess(null);
    try {
      await deletePlat(platToDelete.id);
      const deletedName = platToDelete.nom;
      setPlatToDelete(null);
      const platsData = await fetchPlatsForFilter(activeFilter);
      setPlats(platsData);
      setSuccess(`Plat « ${deletedName} » supprimé.`);
    } catch (err) {
      setPlatToDelete(null);
      setError(getErrorMessage(err));
    } finally {
      setPlatDeleting(false);
    }
  };

  return (
    <div className="space-y-7 pb-12">
      {/* Restaurant Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-stone-900 text-white shadow-lg">
        <img
          src={FOOD_IMAGE_URLS.fallback}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-stone-950/90 via-stone-900/75 to-[#EA580C]/45"
        />
        <div className="relative z-10 flex flex-col gap-6 px-6 py-9 sm:px-9 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-400/35 bg-orange-500/20 px-3.5 py-1 text-xs font-semibold tracking-wide text-orange-200 backdrop-blur-xs">
              La Carte du Chef · Fait Maison
            </span>
            <h1 className="font-display text-2xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
              🍴 Bienvenue chez Well Fed — Saveurs Authentiques &amp; Cuisine
              Fraîche
            </h1>
            <p className="text-sm leading-relaxed text-stone-200/90 sm:text-base">
              Découvrez nos recettes préparées à la minute avec des produits de
              saison, à savourer sur place, à emporter ou livrées chaudes chez
              vous.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-xs">
                ⏱️ Préparation rapide
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-xs">
                🛵 Livraison disponible
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-xs">
                📍 Tables en salle &amp; terrasse
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={openCreateCatModal}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-xs transition-all hover:bg-white/20"
            >
              <Tag className="h-4 w-4 text-orange-300" aria-hidden="true" />
              Nouvelle catégorie
            </button>
            <button
              type="button"
              onClick={openCreatePlatModal}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--wf-accent)] px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:bg-[var(--wf-accent-hover)]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Nouveau plat
            </button>
          </div>
        </div>
      </section>

      <AlertBanner
        variant="error"
        message={error}
        onDismiss={() => setError(null)}
      />
      <AlertBanner
        variant="success"
        message={success}
        onDismiss={() => setSuccess(null)}
      />

      {/* Categories Section */}
      <section
        aria-labelledby="categories-heading"
        className="rounded-2xl border border-[var(--wf-border)] bg-[var(--wf-surface)] p-5 shadow-sm"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2
              id="categories-heading"
              className="font-display text-lg font-bold text-[var(--wf-ink)]"
            >
              Nos Catégories ({categories.length})
            </h2>
            <p className="text-xs text-[var(--wf-ink-muted)]">
              Cliquez sur une catégorie pour filtrer la carte ou gérez vos
              sections.
            </p>
          </div>
        </div>

        {categories.length === 0 ? (
          <p className="text-sm text-[var(--wf-ink-muted)]">
            Aucune catégorie enregistrée pour le moment.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat) => {
              const isSelected =
                activeFilter.mode === 'categorie' &&
                activeFilter.categorieId === cat.id;
              return (
                <div
                  key={cat.id}
                  className={`flex flex-col justify-between rounded-2xl border p-4 transition-all hover:shadow-sm ${
                    isSelected
                      ? 'border-[var(--wf-accent)] bg-[var(--wf-accent-soft)]/70'
                      : 'border-[var(--wf-border)] bg-[var(--wf-bg)]/70 hover:border-orange-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      handleFilterCategoryChange(
                        isSelected ? '' : String(cat.id)
                      )
                    }
                    className="min-w-0 text-left"
                  >
                    <p className="truncate font-display text-base font-bold text-[var(--wf-ink)]">
                      {cat.nom}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs text-[var(--wf-ink-muted)]">
                      {cat.description || 'Aucune description'}
                    </p>
                  </button>
                  <div className="mt-3 flex items-center justify-end gap-1.5 border-t border-[var(--wf-border)]/70 pt-2.5">
                    <button
                      type="button"
                      onClick={() => openEditCatModal(cat)}
                      aria-label={`Modifier catégorie ${cat.nom}`}
                      className="rounded-lg p-1.5 text-[var(--wf-ink-muted)] transition-colors hover:bg-[var(--wf-surface)] hover:text-[var(--wf-ink)]"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCatToDelete(cat)}
                      aria-label={`Supprimer catégorie ${cat.nom}`}
                      className="rounded-lg p-1.5 text-[var(--wf-ink-muted)] transition-colors hover:bg-rose-50 hover:text-[#E11D48]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Filters Toolbar */}
      <section
        aria-label="Filtres des plats"
        className="rounded-2xl border border-[var(--wf-border)] bg-[var(--wf-surface)] p-4 shadow-sm"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleFilterAll}
              aria-pressed={activeFilter.mode === 'all'}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
                activeFilter.mode === 'all'
                  ? 'bg-[var(--wf-accent)] text-white shadow-xs'
                  : 'border border-[var(--wf-border)] bg-[var(--wf-bg)] text-[var(--wf-ink)] hover:bg-[var(--wf-surface-muted)]'
              }`}
            >
              Tous les plats
            </button>
            <button
              type="button"
              onClick={handleFilterDisponibles}
              aria-pressed={activeFilter.mode === 'disponible'}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
                activeFilter.mode === 'disponible'
                  ? 'bg-[#16A34A] text-white shadow-xs'
                  : 'border border-[var(--wf-border)] bg-[var(--wf-bg)] text-[var(--wf-ink)] hover:bg-[var(--wf-surface-muted)]'
              }`}
            >
              Disponibles uniquement
            </button>

            <div className="flex items-center gap-2">
              <label
                htmlFor="filter-categorie"
                className="text-xs font-semibold text-[var(--wf-ink-muted)]"
              >
                Catégorie
              </label>
              <select
                id="filter-categorie"
                aria-label="Filtrer par catégorie"
                value={selectedFilterCatId}
                onChange={(e) => handleFilterCategoryChange(e.target.value)}
                className="rounded-xl border border-[var(--wf-border)] bg-[var(--wf-surface)] px-3 py-2 text-sm text-[var(--wf-ink)] focus:border-[var(--wf-accent)] focus:outline-none"
              >
                <option value="">Toutes les catégories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={String(cat.id)}>
                    {cat.nom}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <form
            noValidate
            onSubmit={handlePriceFilterSubmit}
            className="flex flex-wrap items-end gap-2"
          >
            <div>
              <label
                htmlFor="filter-min-prix"
                className="block text-xs font-semibold text-[var(--wf-ink-muted)]"
              >
                Prix min (DT)
              </label>
              <input
                id="filter-min-prix"
                type="number"
                step="0.001"
                min="0"
                value={minPrix}
                onChange={(e) => setMinPrix(e.target.value)}
                placeholder="0.000"
                className="mt-1 w-24 rounded-xl border border-[var(--wf-border)] bg-[var(--wf-surface)] px-2.5 py-1.5 text-sm text-[var(--wf-ink)] focus:border-[var(--wf-accent)] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="filter-max-prix"
                className="block text-xs font-semibold text-[var(--wf-ink-muted)]"
              >
                Prix max (DT)
              </label>
              <input
                id="filter-max-prix"
                type="number"
                step="0.001"
                min="0"
                value={maxPrix}
                onChange={(e) => setMaxPrix(e.target.value)}
                placeholder="50.000"
                className="mt-1 w-24 rounded-xl border border-[var(--wf-border)] bg-[var(--wf-surface)] px-2.5 py-1.5 text-sm text-[var(--wf-ink)] focus:border-[var(--wf-accent)] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl border border-[var(--wf-border)] bg-[var(--wf-surface-muted)] px-3.5 py-2 text-sm font-semibold text-[var(--wf-ink)] transition-colors hover:bg-[var(--wf-accent-soft)]"
            >
              Filtrer par prix
            </button>
            {activeFilter.mode !== 'all' && (
              <button
                type="button"
                onClick={() => void handleResetFilters()}
                aria-label="Réinitialiser les filtres"
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-sm font-medium text-[var(--wf-ink-muted)] hover:bg-[var(--wf-surface-muted)] hover:text-[var(--wf-ink)]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Réinitialiser
              </button>
            )}
          </form>
        </div>
      </section>

      {/* Dishes Grid */}
      <section aria-labelledby="plats-heading">
        <div className="mb-4 flex items-center justify-between">
          <h2
            id="plats-heading"
            className="font-display text-xl font-bold text-[var(--wf-ink)]"
          >
            La Carte ({plats.length} plat{plats.length > 1 ? 's' : ''})
          </h2>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-[var(--wf-border)] bg-[var(--wf-surface)] p-10 text-center text-sm text-[var(--wf-ink-muted)] shadow-sm">
            Préparation de la carte...
          </div>
        ) : plats.length === 0 ? (
          <EmptyState
            icon={<UtensilsCrossed className="h-6 w-6" aria-hidden="true" />}
            title="Aucun plat trouvé"
            description={
              activeFilter.mode === 'all'
                ? 'Commencez par ajouter un premier plat à votre carte.'
                : 'Aucun plat ne correspond aux critères de filtre sélectionnés.'
            }
            actionLabel={
              activeFilter.mode === 'all'
                ? 'Nouveau plat'
                : 'Réinitialiser les filtres'
            }
            onAction={
              activeFilter.mode === 'all'
                ? openCreatePlatModal
                : () => void handleResetFilters()
            }
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {plats.map((plat) => {
              const imageUrl = getFoodImageUrl(plat);
              const culinaryTags = getCulinaryTags(plat);
              const inCartQty = getQuantity(plat.id);

              return (
                <article
                  key={plat.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--wf-border)] bg-[var(--wf-surface)] shadow-sm transition-all duration-300 hover:shadow-md"
                >
                  {/* Food Photo Header */}
                  <div className="relative h-48 w-full overflow-hidden bg-stone-200">
                    <img
                      src={imageUrl}
                      alt={plat.nom}
                      loading="lazy"
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (target.src !== FOOD_IMAGE_URLS.fallback) {
                          target.src = FOOD_IMAGE_URLS.fallback;
                        }
                      }}
                      className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                        plat.disponible ? '' : 'grayscale opacity-75'
                      }`}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-stone-950/60 to-transparent"
                    />

                    {/* Top-left Category Pill */}
                    <span className="absolute top-3 left-3 inline-flex items-center rounded-full bg-stone-950/75 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
                      {plat.categorie ? plat.categorie.nom : 'Sans catégorie'}
                    </span>

                    {/* Top-right Availability Badge */}
                    <div className="absolute top-3 right-3">
                      <StatusBadge
                        status={plat.disponible}
                        className="shadow-xs backdrop-blur-xs"
                      />
                    </div>

                    {/* Bottom-left Culinary Tags */}
                    {culinaryTags.length > 0 && (
                      <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5">
                        {culinaryTags.map((tag) => (
                          <span
                            key={tag.label}
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-xs ${
                              tag.variant === 'spicy'
                                ? 'bg-[#E11D48] text-white'
                                : tag.variant === 'veggie'
                                  ? 'bg-[#16A34A] text-white'
                                  : 'bg-amber-500 text-stone-950'
                            }`}
                          >
                            {tag.variant === 'spicy' && (
                              <Flame className="h-3 w-3" aria-hidden="true" />
                            )}
                            {tag.variant === 'veggie' && (
                              <Leaf className="h-3 w-3" aria-hidden="true" />
                            )}
                            {tag.variant === 'chef' && (
                              <Sparkles className="h-3 w-3" aria-hidden="true" />
                            )}
                            {tag.label}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-display text-lg font-bold leading-snug text-[var(--wf-ink)]">
                          {plat.nom}
                        </h3>
                        <p className="shrink-0 rounded-xl bg-[var(--wf-accent-soft)] px-2.5 py-1 text-base font-extrabold tabular-nums text-[var(--wf-accent-hover)]">
                          {formatCurrency(plat.prix)}
                        </p>
                      </div>

                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--wf-ink-muted)]">
                        {plat.description ||
                          'Préparé avec soin par notre brigade en cuisine.'}
                      </p>
                    </div>

                    {/* Interactive Cart Action */}
                    <div className="mt-4 flex items-center justify-between gap-3 pt-2">
                      {inCartQty > 0 ? (
                        <div className="flex w-full items-center justify-between rounded-xl border border-[var(--wf-accent)]/30 bg-[var(--wf-accent-soft)] px-2 py-1.5">
                          <button
                            type="button"
                            onClick={() => decrementItem(plat.id)}
                            aria-label={`Retirer un ${plat.nom} du panier`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[var(--wf-ink)] shadow-2xs transition-colors hover:bg-orange-100"
                          >
                            <Minus className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <span className="text-sm font-extrabold text-[var(--wf-accent-hover)]">
                            {inCartQty} dans le panier
                          </span>
                          <button
                            type="button"
                            onClick={() => addItem(plat)}
                            aria-label={`Ajouter un ${plat.nom} supplémentaire`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--wf-accent)] text-white shadow-2xs transition-colors hover:bg-[var(--wf-accent-hover)]"
                          >
                            <Plus className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={!plat.disponible}
                          onClick={() => addItem(plat)}
                          aria-label={`Ajouter ${plat.nom} au panier`}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--wf-accent)] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition-all hover:bg-[var(--wf-accent-hover)] hover:shadow-sm disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-500"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                          {plat.disponible ? 'Ajouter' : 'Indisponible'}
                        </button>
                      )}
                    </div>

                    {/* Management Controls Footer */}
                    <div className="mt-4 space-y-3 border-t border-[var(--wf-border)]/80 pt-3.5">
                      <div>
                        <label
                          htmlFor={`plat-cat-${plat.id}`}
                          className="block text-[11px] font-semibold uppercase tracking-wide text-[var(--wf-ink-muted)]"
                        >
                          Catégorie du plat
                        </label>
                        <select
                          id={`plat-cat-${plat.id}`}
                          aria-label={`Catégorie pour ${plat.nom}`}
                          disabled={assigningPlatId === plat.id}
                          value={plat.categorie ? String(plat.categorie.id) : ''}
                          onChange={(e) =>
                            void handleInlineCategoryChange(
                              plat,
                              e.target.value
                            )
                          }
                          className="mt-1 w-full rounded-xl border border-[var(--wf-border)] bg-[var(--wf-bg)] px-2.5 py-1.5 text-xs font-medium text-[var(--wf-ink)] focus:border-[var(--wf-accent)] focus:outline-none disabled:opacity-60"
                        >
                          <option value="">Sans catégorie</option>
                          {categories.map((cat) => (
                            <option key={cat.id} value={String(cat.id)}>
                              {cat.nom}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditPlatModal(plat)}
                          aria-label={`Modifier ${plat.nom}`}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--wf-border)] bg-[var(--wf-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--wf-ink)] transition-colors hover:bg-[var(--wf-surface-muted)]"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          Modifier
                        </button>
                        <button
                          type="button"
                          onClick={() => setPlatToDelete(plat)}
                          aria-label={`Supprimer ${plat.nom}`}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Supprimer
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Floating Cart Summary Bar */}
      {totalCount > 0 && (
        <div className="fixed right-4 bottom-5 left-4 z-20 mx-auto max-w-md sm:left-auto">
          <button
            type="button"
            onClick={openDrawer}
            className="flex w-full items-center justify-between gap-4 rounded-2xl bg-stone-900 px-5 py-3.5 text-white shadow-xl ring-1 ring-white/10 transition-all hover:bg-stone-800"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--wf-accent)] text-sm font-extrabold text-white">
                {totalCount}
              </span>
              <div className="text-left">
                <p className="text-sm font-bold leading-tight">
                  Voir mon addition
                </p>
                <p className="text-xs text-stone-300">
                  Finaliser votre commande
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 font-mono text-sm font-extrabold text-orange-300">
              <span>{formatCurrency(grandTotal)}</span>
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            </div>
          </button>
        </div>
      )}

      {/* Category Create / Edit Modal */}
      <Modal
        open={catModalOpen}
        title={editingCat ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
        onClose={() => setCatModalOpen(false)}
      >
        <form
          noValidate
          onSubmit={(e) => void handleSaveCategory(e)}
          className="space-y-4"
        >
          <div>
            <label
              htmlFor="cat-nom"
              className="block text-sm font-semibold text-[var(--wf-ink)]"
            >
              Nom *
            </label>
            <input
              id="cat-nom"
              type="text"
              required
              maxLength={100}
              value={catNom}
              onChange={(e) => setCatNom(e.target.value)}
              placeholder="Ex. Entrées"
              className="mt-1 w-full rounded-xl border border-[var(--wf-border)] px-3 py-2 text-sm text-[var(--wf-ink)] focus:border-[var(--wf-accent)] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="cat-description"
              className="block text-sm font-semibold text-[var(--wf-ink)]"
            >
              Description
            </label>
            <textarea
              id="cat-description"
              rows={3}
              maxLength={255}
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              placeholder="Description optionnelle (max 255 caractères)"
              className="mt-1 w-full rounded-xl border border-[var(--wf-border)] px-3 py-2 text-sm text-[var(--wf-ink)] focus:border-[var(--wf-accent)] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCatModalOpen(false)}
              className="rounded-xl border border-[var(--wf-border)] px-4 py-2 text-sm font-semibold text-[var(--wf-ink)] hover:bg-[var(--wf-surface-muted)]"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={catSaving}
              className="rounded-xl bg-[var(--wf-accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--wf-accent-hover)] disabled:opacity-60"
            >
              {catSaving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Dish Create / Edit Modal */}
      <Modal
        open={platModalOpen}
        title={editingPlat ? `Modifier « ${editingPlat.nom} »` : 'Nouveau plat'}
        onClose={() => setPlatModalOpen(false)}
      >
        <form
          noValidate
          onSubmit={(e) => void handleSavePlat(e)}
          className="space-y-4"
        >
          <div>
            <label
              htmlFor="plat-nom"
              className="block text-sm font-semibold text-[var(--wf-ink)]"
            >
              Nom du plat *
            </label>
            <input
              id="plat-nom"
              type="text"
              required
              maxLength={100}
              value={platNom}
              onChange={(e) => setPlatNom(e.target.value)}
              placeholder="Ex. Magret de canard"
              className="mt-1 w-full rounded-xl border border-[var(--wf-border)] px-3 py-2 text-sm text-[var(--wf-ink)] focus:border-[var(--wf-accent)] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="plat-description"
              className="block text-sm font-semibold text-[var(--wf-ink)]"
            >
              Description
            </label>
            <textarea
              id="plat-description"
              rows={2}
              maxLength={255}
              value={platDesc}
              onChange={(e) => setPlatDesc(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--wf-border)] px-3 py-2 text-sm text-[var(--wf-ink)] focus:border-[var(--wf-accent)] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="plat-prix"
                className="block text-sm font-semibold text-[var(--wf-ink)]"
              >
                Prix (DT) *
              </label>
              <input
                id="plat-prix"
                type="number"
                required
                step="0.001"
                min="0.001"
                value={platPrix}
                onChange={(e) => setPlatPrix(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--wf-border)] px-3 py-2 text-sm text-[var(--wf-ink)] focus:border-[var(--wf-accent)] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="plat-categorie-select"
                className="block text-sm font-semibold text-[var(--wf-ink)]"
              >
                Catégorie
              </label>
              <select
                id="plat-categorie-select"
                value={platCategorieId}
                onChange={(e) => setPlatCategorieId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--wf-border)] bg-[var(--wf-surface)] px-3 py-2 text-sm text-[var(--wf-ink)] focus:border-[var(--wf-accent)] focus:outline-none"
              >
                <option value="">Sans catégorie</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={String(cat.id)}>
                    {cat.nom}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm font-medium text-[var(--wf-ink)]">
            <input
              type="checkbox"
              checked={platDisponible}
              onChange={(e) => setPlatDisponible(e.target.checked)}
              className="h-4 w-4 rounded border-[var(--wf-border)] accent-[var(--wf-accent)]"
            />
            Plat disponible à la commande
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setPlatModalOpen(false)}
              className="rounded-xl border border-[var(--wf-border)] px-4 py-2 text-sm font-semibold text-[var(--wf-ink)] hover:bg-[var(--wf-surface-muted)]"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={platSaving}
              className="rounded-xl bg-[var(--wf-accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--wf-accent-hover)] disabled:opacity-60"
            >
              {platSaving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Cascade Warning ConfirmDialog for Category Delete */}
      <ConfirmDialog
        open={catToDelete !== null}
        title="Supprimer la catégorie ?"
        message={
          catToDelete
            ? `Attention : la suppression de la catégorie « ${catToDelete.nom} » entraînera la suppression en cascade de tous ses plats associés (CascadeType.ALL). Cette opération échouera si l'un de ces plats est référencé dans une commande existante.`
            : ''
        }
        confirmLabel="Supprimer la catégorie"
        destructive={true}
        loading={catDeleting}
        onConfirm={() => void handleConfirmDeleteCategory()}
        onCancel={() => setCatToDelete(null)}
      />

      {/* ConfirmDialog for Dish Delete */}
      <ConfirmDialog
        open={platToDelete !== null}
        title="Supprimer le plat ?"
        message={
          platToDelete
            ? `Confirmez-vous la suppression définitive du plat « ${platToDelete.nom} » ?`
            : ''
        }
        confirmLabel="Supprimer le plat"
        destructive={true}
        loading={platDeleting}
        onConfirm={() => void handleConfirmDeletePlat()}
        onCancel={() => setPlatToDelete(null)}
      />
    </div>
  );
}
