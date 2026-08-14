"use client";

import { useState } from "react";
import type { DashboardData, LedgerPersist, VendorSummary } from "@/types";
import { RunningTotal } from "./RunningTotal";
import { CategoryTabs } from "./CategoryTabs";
import { VendorRow, VendorTableHeader } from "./VendorRow";
import { ComingDuePanel } from "./ComingDuePanel";
import { VendorForm } from "@/components/forms/VendorForm";
import { CategoryForm } from "@/components/forms/CategoryForm";
import { SharePanel } from "@/components/ledger/SharePanel";
import { WelcomeModal } from "@/components/guide/WelcomeModal";
import { OnboardingTour } from "@/components/guide/OnboardingTour";
import { GuideLink } from "@/components/guide/GuideLink";
import { useGuideProgress } from "@/hooks/useGuideProgress";
import { formatDate } from "@/lib/format";

interface LedgerBookProps {
  data: DashboardData;
  budgetId: string;
  readOnly?: boolean;
  persist?: LedgerPersist;
  demo?: boolean;
  onRefresh: () => void;
}

export function LedgerBook({
  data,
  budgetId,
  readOnly = false,
  persist,
  demo = false,
  onRefresh,
}: LedgerBookProps) {
  const [activeCategoryId, setActiveCategoryId] = useState(
    data.categories[0]?._id ?? ""
  );
  const [showVendorForm, setShowVendorForm] = useState(false);
  const [editingVendor, setEditingVendor] = useState<VendorSummary | null>(null);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [tourActive, setTourActive] = useState(false);
  const { tourCompleted, loaded, resetTour } = useGuideProgress();

  const activeCategory = data.categories.find((c) => c._id === activeCategoryId);
  const categoryVendors = data.vendors.filter((v) => v.categoryId === activeCategoryId);

  const handleVendorSaved = () => {
    setShowVendorForm(false);
    setEditingVendor(null);
    onRefresh();
  };

  const handleCategorySaved = () => {
    setShowCategoryForm(false);
    onRefresh();
  };

  const handleEditVendor = (vendor: VendorSummary) => {
    if (readOnly) return;
    setEditingVendor(vendor);
    setShowVendorForm(true);
  };

  const handleSelectFromDue = (vendor: VendorSummary) => {
    setActiveCategoryId(vendor.categoryId);
    if (!readOnly) {
      setEditingVendor(vendor);
      setShowVendorForm(true);
    }
  };

  return (
    <div className="min-h-screen">
      <header className="border-b border-ink/10 px-4 sm:px-6 py-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="ledger-heading text-2xl sm:text-3xl">{data.budget.title}</h1>
            <p className="text-sm text-ink/70 font-sans mt-1">
              {data.budget.weddingDate && (
                <span>{formatDate(data.budget.weddingDate)}</span>
              )}
              {data.budget.weddingDate && data.budget.guestCount > 0 && (
                <span> · </span>
              )}
              {data.budget.guestCount > 0 && (
                <span>{data.budget.guestCount} guests</span>
              )}
            </p>
          </div>
          {!readOnly && !demo && (
            <div className="flex gap-2 flex-wrap items-center">
              <GuideLink />
              {!tourCompleted && loaded && (
                <button
                  type="button"
                  onClick={() => {
                    resetTour();
                    setTourActive(true);
                  }}
                  className="btn-ghost text-xs"
                >
                  Take tour
                </button>
              )}
              <div data-tour="share-panel">
                <SharePanel budgetId={budgetId} shareToken={data.budget.shareToken} />
              </div>
            </div>
          )}
          {readOnly && (
            <p className="text-xs uppercase tracking-widest text-ink/70 font-sans">
              Read-only view
            </p>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        <div data-tour="running-total">
          <RunningTotal
            totalBudget={data.totals.totalBudget}
            spent={data.totals.spent}
            remaining={data.totals.remaining}
            currency={data.budget.currency}
            numberFormat={data.numberFormat}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[12rem_1fr_16rem] xl:grid-cols-[12rem_1fr_18rem] gap-0 lg:gap-6">
          <div data-tour="category-tabs">
            <CategoryTabs
              categories={data.categories}
              activeId={activeCategoryId}
              onSelect={setActiveCategoryId}
              currency={data.budget.currency}
              numberFormat={data.numberFormat}
              readOnly={readOnly}
            />
          </div>

          <section className="min-w-0 py-4 lg:py-0" data-tour="vendor-section">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg text-ink">
                {activeCategory?.name ?? "Category"}
              </h2>
              {!readOnly && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCategoryForm(true)}
                    className="btn-ghost text-xs"
                  >
                    Edit category
                  </button>
                  <button
                    type="button"
                    data-tour="add-vendor"
                    onClick={() => {
                      setEditingVendor(null);
                      setShowVendorForm(true);
                    }}
                    className="btn-primary text-xs py-1.5 px-3"
                  >
                    Add a vendor
                  </button>
                </div>
              )}
            </div>

            <VendorTableHeader />

            {categoryVendors.length === 0 ? (
              <div className="py-12 text-center">
                <p className="font-display text-ink/70 text-lg mb-2">
                  Your ledger is empty
                </p>
                <p className="text-sm text-ink/70 font-sans mb-4">
                  Add your first vendor to start tracking.
                </p>
                {!readOnly && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingVendor(null);
                      setShowVendorForm(true);
                    }}
                    className="btn-secondary text-sm"
                  >
                    Add a vendor
                  </button>
                )}
              </div>
            ) : (
              <div role="table" aria-label={`${activeCategory?.name} vendors`}>
                {categoryVendors.map((vendor) => (
                  <VendorRow
                    key={vendor._id}
                    vendor={vendor}
                    currency={data.budget.currency}
                    numberFormat={data.numberFormat}
                    onEdit={handleEditVendor}
                    readOnly={readOnly}
                  />
                ))}
              </div>
            )}
          </section>

          <div className="py-4 lg:py-0" data-tour="coming-due">
            <ComingDuePanel
              vendors={data.comingDue}
              currency={data.budget.currency}
              numberFormat={data.numberFormat}
              onSelectVendor={handleSelectFromDue}
            />
          </div>
        </div>
      </main>

      {showVendorForm && !readOnly && (
        <VendorForm
          budgetId={budgetId}
          categories={data.categories}
          defaultCategoryId={activeCategoryId}
          vendor={editingVendor}
          persist={persist}
          onClose={() => {
            setShowVendorForm(false);
            setEditingVendor(null);
          }}
          onSaved={handleVendorSaved}
        />
      )}

      {showCategoryForm && !readOnly && activeCategory && (
        <CategoryForm
          budgetId={budgetId}
          category={activeCategory}
          totalBudget={data.budget.totalBudget}
          otherAllocated={data.categories
            .filter((c) => c._id !== activeCategory._id)
            .reduce((sum, c) => sum + c.allocatedAmount, 0)}
          currency={data.budget.currency}
          persist={persist}
          onClose={() => setShowCategoryForm(false)}
          onSaved={handleCategorySaved}
        />
      )}
      {!readOnly && !demo && (
        <>
          <WelcomeModal onStartTour={() => setTourActive(true)} />
          <OnboardingTour active={tourActive} onClose={() => setTourActive(false)} />
        </>
      )}
    </div>
  );
}
