import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Edit, Eye, LayoutGrid, List, Plus, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types';
import { calculateMargin, formatINR } from '../../utils/format';
import { EmptyState, PageHeader, SearchInput } from '../../components/ui/Common';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Pagination } from '../../components/ui/Pagination';
import { Modal } from '../../components/ui/Modal';
import { SelectionField } from '../../components/ui/SearchableSelectionDialog';

export const ProductsPage: React.FC = () => {
  const { products, categories, farmers, updateProduct } = useApp();
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [farmerFilter, setFarmerFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState('All');
  const [availabilityFilter, setAvailabilityFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'name' | 'price_asc' | 'price_desc'>('name');
  const [page, setPage] = useState(1);

  const [detailProduct, setDetailProduct] = useState<Product | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products
      .filter((p) => {
        if (q && !p.name.toLowerCase().includes(q) && !p.sku.toLowerCase().includes(q)) return false;
        if (categoryFilter !== 'All' && p.categoryId !== categoryFilter) return false;
        if (farmerFilter !== 'All' && p.farmerId !== farmerFilter) return false;
        if (stockFilter === 'Low' && !(p.stockQuantity > 0 && p.stockQuantity <= p.minStockAlert))
          return false;
        if (stockFilter === 'Out' && p.stockQuantity !== 0) return false;
        if (stockFilter === 'In' && p.stockQuantity <= p.minStockAlert) return false;
        if (availabilityFilter === 'Available' && !p.isAvailable) return false;
        if (availabilityFilter === 'Unavailable' && p.isAvailable) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price_asc') return a.sellingPrice - b.sellingPrice;
        if (sortBy === 'price_desc') return b.sellingPrice - a.sellingPrice;
        return a.name.localeCompare(b.name);
      });
  }, [products, search, categoryFilter, farmerFilter, stockFilter, availabilityFilter, sortBy]);

  const pageSize = viewMode === 'grid' ? 8 : 6;
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Product Catalog"
        description="Manage fresh vegetable listings, farmer sourcing, pricing, and availability."
        actions={
          <div className="flex items-center gap-2.5">
            <div className="inline-flex rounded-xl border border-[#E6EBE5] bg-white p-1">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`rounded-lg p-1.5 ${
                  viewMode === 'table' ? 'bg-[#174D35] text-white' : 'text-[#718078]'
                }`}
                aria-label="Table view"
              >
                <List className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`rounded-lg p-1.5 ${
                  viewMode === 'grid' ? 'bg-[#174D35] text-white' : 'text-[#718078]'
                }`}
                aria-label="Grid view"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => navigate('/products/new')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#174D35] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123D2A]"
            >
              <Plus className="h-4 w-4 text-[#B7E66B]" /> Add Product
            </button>
          </div>
        }
      />

      {/* Filters */}
      <div className="neu-surface grid grid-cols-1 gap-3 rounded-2xl p-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search vegetable or SKU..."
          className="sm:col-span-2 lg:col-span-2 xl:col-span-2"
        />
        <SelectionField
          value={categoryFilter}
          onChange={setCategoryFilter}
          dialogTitle="Filter by Category"
          clearable
          clearValue="All"
          options={[
            { value: 'All', label: 'All Categories' },
            ...categories.map((c) => ({ value: c.id, label: c.name, avatar: c.image })),
          ]}
        />
        <SelectionField
          value={farmerFilter}
          onChange={setFarmerFilter}
          dialogTitle="Filter by Vendor"
          clearable
          clearValue="All"
          options={[
            { value: 'All', label: 'All Vendors' },
            ...farmers.map((f) => ({
              value: f.id,
              label: f.name,
              description: `${f.village}, ${f.district}`,
              avatar: f.avatar,
            })),
          ]}
        />
        <SelectionField
          value={stockFilter}
          onChange={setStockFilter}
          dialogTitle="Filter by Stock Level"
          clearable
          clearValue="All"
          options={[
            { value: 'All', label: 'All Stock Levels' },
            { value: 'In', label: 'Healthy Stock', badge: 'Healthy', badgeTone: 'green' },
            { value: 'Low', label: 'Low Stock', badge: 'Low', badgeTone: 'amber' },
            { value: 'Out', label: 'Out of Stock', badge: 'Out', badgeTone: 'red' },
          ]}
        />
        <SelectionField
          value={availabilityFilter}
          onChange={setAvailabilityFilter}
          dialogTitle="Filter by Availability"
          clearable
          clearValue="All"
          options={[
            { value: 'All', label: 'All Availability' },
            { value: 'Available', label: 'Available in App' },
            { value: 'Unavailable', label: 'Hidden' },
          ]}
        />
        <SelectionField
          value={sortBy}
          onChange={(v) => setSortBy(v as typeof sortBy)}
          dialogTitle="Sort Products"
          options={[
            { value: 'name', label: 'A–Z' },
            { value: 'price_asc', label: 'Price ↑' },
            { value: 'price_desc', label: 'Price ↓' },
          ]}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No vegetables found"
          description="Try adjusting your search or filter criteria."
        />
      ) : viewMode === 'table' ? (
        <div className="neu-surface overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F8F3] text-xs font-semibold text-[#718078] uppercase">
                <tr>
                  <th className="px-4 py-3.5">Product</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Vendor</th>
                  <th className="px-4 py-3.5">Selling Price</th>
                  <th className="px-4 py-3.5">MRP</th>
                  <th className="px-4 py-3.5">Stock</th>
                  <th className="px-4 py-3.5">Availability</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6EBE5]">
                {paginated.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F7F8F3]/60">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.images[0]}
                          alt={p.name}
                          className="h-10 w-10 rounded-xl object-cover"
                        />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <p className="text-xs font-bold text-[#17251D]">{p.name}</p>
                            {p.isFeatured && (
                              <Star className="h-3.5 w-3.5 fill-[#E7A83E] text-[#E7A83E]" />
                            )}
                          </div>
                          <p className="font-mono text-[11px] text-[#718078]">{p.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#718078]">{p.categoryName}</td>
                    <td className="px-4 py-3.5 text-xs text-[#17251D]">{p.farmerName}</td>
                    <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#174D35]">
                      {formatINR(p.sellingPrice)}/{p.unit}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[#718078] line-through">
                      {formatINR(p.mrp)}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs font-semibold">
                      <span
                        className={
                          p.stockQuantity === 0
                            ? 'text-[#D94C4C]'
                            : p.stockQuantity <= p.minStockAlert
                              ? 'text-[#E7A83E]'
                              : 'text-[#17251D]'
                        }
                      >
                        {p.stockQuantity} {p.unit}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => updateProduct(p.id, { isAvailable: !p.isAvailable })}
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          p.isAvailable
                            ? 'bg-emerald-50 text-[#2E8B57]'
                            : 'bg-stone-100 text-stone-500'
                        }`}
                      >
                        {p.isAvailable ? 'In App' : 'Hidden'}
                      </button>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDetailProduct(p)}
                          className="rounded-lg border border-[#E6EBE5] p-1.5 text-[#174D35] hover:bg-[#F7F8F3]"
                          aria-label="View product details"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(`/products/${p.id}/edit`)}
                          className="rounded-lg border border-[#E6EBE5] p-1.5 text-[#174D35] hover:bg-[#F7F8F3]"
                          aria-label="Edit product"
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            currentPage={page}
            totalItems={filtered.length}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {paginated.map((p) => (
              <div
                key={p.id}
                className="overflow-hidden rounded-2xl border border-[#E6EBE5] bg-white shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="relative h-40">
                  <img src={p.images[0]} alt={p.name} className="h-full w-full object-cover" />
                  <div className="absolute top-2.5 right-2.5">
                    <StatusBadge status={p.status} />
                  </div>
                </div>
                <div className="p-4">
                  <p className="text-xs text-[#718078]">{p.farmerName}</p>
                  <h3 className="font-display mt-0.5 truncate text-sm font-bold text-[#17251D]">
                    {p.name}
                  </h3>
                  <div className="mt-2 flex items-baseline justify-between">
                    <div>
                      <span className="font-mono text-base font-bold text-[#174D35]">
                        {formatINR(p.sellingPrice)}
                      </span>
                      <span className="ml-1.5 font-mono text-xs text-[#718078] line-through">
                        {formatINR(p.mrp)}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-[#718078]">
                      {p.stockQuantity} {p.unit}
                    </span>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setDetailProduct(p)}
                      className="flex-1 rounded-xl border border-[#E6EBE5] py-1.5 text-xs font-semibold text-[#17251D] hover:bg-[#F7F8F3]"
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/products/${p.id}/edit`)}
                      className="flex-1 rounded-xl bg-[#174D35] py-1.5 text-xs font-semibold text-white hover:bg-[#123D2A]"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="rounded-2xl border border-[#E6EBE5] bg-white">
            <Pagination
              currentPage={page}
              totalItems={filtered.length}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}

      {/* Product Details Modal */}
      <Modal
        open={Boolean(detailProduct)}
        onClose={() => setDetailProduct(null)}
        title={detailProduct?.name || ''}
        subtitle={detailProduct ? `${detailProduct.sku} • Sourced from ${detailProduct.farmerName}` : ''}
        size="lg"
      >
        {detailProduct && (() => {
          const { profit, marginPercent } = calculateMargin(
            detailProduct.purchasePrice,
            detailProduct.sellingPrice
          );
          return (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <img
                  src={detailProduct.images[0]}
                  alt={detailProduct.name}
                  className="h-56 w-full rounded-2xl object-cover"
                />
                <p className="mt-3 text-xs leading-relaxed text-[#718078]">
                  {detailProduct.description}
                </p>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-[#F7F8F3] p-3">
                    <p className="text-[11px] text-[#718078]">Selling Price</p>
                    <p className="font-display text-lg font-bold text-[#174D35]">
                      {formatINR(detailProduct.sellingPrice)} / {detailProduct.unit}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F7F8F3] p-3">
                    <p className="text-[11px] text-[#718078]">Profit Margin</p>
                    <p className="font-display text-lg font-bold text-[#2E8B57]">
                      +{formatINR(profit)} ({marginPercent}%)
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E6EBE5] p-3">
                    <p className="text-[11px] text-[#718078]">Available Stock</p>
                    <p className="font-mono text-sm font-bold text-[#17251D]">
                      {detailProduct.stockQuantity} {detailProduct.unit}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E6EBE5] p-3">
                    <p className="text-[11px] text-[#718078]">Total Sales</p>
                    <p className="font-mono text-sm font-bold text-[#17251D]">
                      {detailProduct.salesCount} units ({formatINR(detailProduct.revenueGenerated)})
                    </p>
                  </div>
                </div>
                <div className="rounded-xl border border-[#E6EBE5] p-3 text-xs">
                  <p className="font-semibold text-[#17251D]">Visibility & App Status</p>
                  <p className="mt-1 text-[#718078]">
                    Customer App: {detailProduct.showOnCustomerApp ? 'Visible' : 'Hidden'} •
                    Featured: {detailProduct.isFeatured ? 'Yes' : 'No'}
                  </p>
                </div>
              </div>
            </div>
          );
        })()}
      </Modal>
    </div>
  );
};
