import React from 'react';
import { Eye, EyeOff, Plus, Smartphone, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/format';
import { PageHeader } from '../../components/ui/Common';

export const AppVisibilityPage: React.FC = () => {
  const { products, updateProduct } = useApp();
  const visibleProducts = products.filter((p) => p.showOnCustomerApp && p.isAvailable);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer App Visibility & Preview"
        description="Control which vegetables appear on the ArvestCart mobile app and preview the live storefront."
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Controls */}
        <div className="overflow-hidden rounded-2xl border border-[#E6EBE5] bg-white xl:col-span-2">
          <div className="border-b border-[#E6EBE5] px-5 py-4">
            <h2 className="font-display text-base font-bold text-[#17251D]">
              Catalog Visibility Controls
            </h2>
          </div>
          <div className="divide-y divide-[#E6EBE5]">
            {products.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={p.images[0]}
                    alt={p.name}
                    className="h-11 w-11 rounded-xl object-cover"
                  />
                  <div>
                    <p className="text-sm font-bold text-[#17251D]">{p.name}</p>
                    <p className="text-xs text-[#718078]">
                      {formatINR(p.sellingPrice)} / {p.unitWeightLabel} • Stock: {p.stockQuantity}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateProduct(p.id, { isFeatured: !p.isFeatured })}
                    className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                      p.isFeatured
                        ? 'border-amber-200 bg-amber-50 text-amber-800'
                        : 'border-[#E6EBE5] bg-white text-[#718078]'
                    }`}
                  >
                    <Star className={`h-3.5 w-3.5 ${p.isFeatured ? 'fill-[#E7A83E]' : ''}`} />
                    Featured
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateProduct(p.id, { showOnCustomerApp: !p.showOnCustomerApp })
                    }
                    className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold ${
                      p.showOnCustomerApp
                        ? 'bg-[#174D35] text-white'
                        : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    {p.showOnCustomerApp ? (
                      <>
                        <Eye className="h-3.5 w-3.5" /> Visible
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Hidden
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Mobile App Preview */}
        <div className="flex justify-center">
          <div className="w-full max-w-[330px] overflow-hidden rounded-[2.2rem] border-[6px] border-[#17251D] bg-[#F7F8F3] shadow-2xl">
            <div className="flex items-center justify-between bg-[#174D35] px-5 py-4 text-white">
              <div>
                <p className="text-[10px] tracking-wider text-[#B7E66B] uppercase">
                  ArvestCart App Preview
                </p>
                <p className="font-display text-sm font-bold">Fresh Vegetables</p>
              </div>
              <Smartphone className="h-4 w-4 text-[#B7E66B]" />
            </div>

            <div className="max-h-[520px] space-y-3 overflow-y-auto p-3.5">
              {visibleProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-3 rounded-2xl border border-[#E6EBE5] bg-white p-2.5 shadow-sm"
                >
                  <img
                    src={p.images[0]}
                    alt={p.name}
                    className="h-16 w-16 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    {p.isFeatured && (
                      <span className="inline-block rounded bg-[#B7E66B]/40 px-1.5 py-0.5 text-[9px] font-bold text-[#174D35]">
                        FARM PICK
                      </span>
                    )}
                    <p className="truncate text-xs font-bold text-[#17251D]">{p.name}</p>
                    <p className="text-[10px] text-[#718078]">{p.unitWeightLabel}</p>
                    <div className="mt-1 flex items-center justify-between">
                      <div>
                        <span className="font-mono text-xs font-bold text-[#174D35]">
                          {formatINR(p.sellingPrice)}
                        </span>
                        <span className="ml-1 font-mono text-[10px] text-[#718078] line-through">
                          {formatINR(p.mrp)}
                        </span>
                      </div>
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#174D35] text-white">
                        <Plus className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
