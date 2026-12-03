import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Save, Send } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useNetwork } from '../../context/NetworkContext';
import { ProductUnit } from '../../types';
import { calculateMargin, formatINR } from '../../utils/format';
import { PageHeader } from '../../components/ui/Common';
import { SelectionField } from '../../components/ui/SearchableSelectionDialog';
import { ImageUploadField } from '../../components/ui/ImageUploadField';

const productSchema = z.object({
  name: z.string().min(2, 'Product name is required'),
  sku: z.string().min(2, 'SKU is required'),
  description: z.string().min(10, 'Provide a short product description'),
  imageUrl: z
    .string()
    .min(1, 'Product image is required')
    .refine(
      (v) => v.startsWith('data:image/') || /^https?:\/\//i.test(v) || v.startsWith('/'),
      'Upload a valid image file (JPG, PNG, or WebP)'
    ),
  categoryId: z.string().min(1),
  farmerId: z.string().min(1),
  purchasePrice: z.coerce.number().min(1, 'Must be > 0'),
  sellingPrice: z.coerce.number().min(1, 'Must be > 0'),
  mrp: z.coerce.number().min(1, 'Must be > 0'),
  unit: z.enum(['Kg', 'Gram', 'Piece', 'Bunch', 'Packet']),
  unitWeightLabel: z.string().min(1),
  stockQuantity: z.coerce.number().min(0),
  minStockAlert: z.coerce.number().min(1),
  isAvailable: z.boolean(),
  isFeatured: z.boolean(),
  showOnCustomerApp: z.boolean(),
});

type ProductFormValues = z.infer<typeof productSchema>;

export const ProductFormPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, categories, farmers, addProduct, updateProduct } = useApp();
  const { isOfflineEffective } = useNetwork();

  const existing = id ? products.find((p) => p.id === id) : undefined;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      sku: `VEG-${Math.floor(100 + Math.random() * 900)}`,
      description: '',
      imageUrl: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500&auto=format&fit=crop&q=80',
      categoryId: categories[0]?.id || 'CAT-01',
      farmerId: farmers[0]?.id || 'FRM-101',
      purchasePrice: 25,
      sellingPrice: 38,
      mrp: 48,
      unit: 'Kg',
      unitWeightLabel: '1 Kg',
      stockQuantity: 100,
      minStockAlert: 25,
      isAvailable: true,
      isFeatured: false,
      showOnCustomerApp: true,
    },
  });

  useEffect(() => {
    if (existing) {
      reset({
        name: existing.name,
        sku: existing.sku,
        description: existing.description,
        imageUrl: existing.images[0],
        categoryId: existing.categoryId,
        farmerId: existing.farmerId,
        purchasePrice: existing.purchasePrice,
        sellingPrice: existing.sellingPrice,
        mrp: existing.mrp,
        unit: existing.unit,
        unitWeightLabel: existing.unitWeightLabel,
        stockQuantity: existing.stockQuantity,
        minStockAlert: existing.minStockAlert,
        isAvailable: existing.isAvailable,
        isFeatured: existing.isFeatured,
        showOnCustomerApp: existing.showOnCustomerApp,
      });
    }
  }, [existing, reset]);

  const watchPurchase = watch('purchasePrice') || 0;
  const watchSelling = watch('sellingPrice') || 0;
  const watchMrp = watch('mrp') || 0;
  const watchImage = watch('imageUrl');
  const { profit, marginPercent } = calculateMargin(Number(watchPurchase), Number(watchSelling));
  const discountPct =
    watchMrp > watchSelling ? Math.round(((watchMrp - watchSelling) / watchMrp) * 100) : 0;

  const submitWithStatus = (status: 'Active' | 'Draft') =>
    handleSubmit((data) => {
      const cat = categories.find((c) => c.id === data.categoryId);
      const frm = farmers.find((f) => f.id === data.farmerId);
      const payload = {
        sku: data.sku,
        name: data.name,
        description: data.description,
        images: [data.imageUrl],
        categoryId: data.categoryId,
        categoryName: cat?.name || 'Vegetables',
        farmerId: data.farmerId,
        farmerName: frm?.name || 'Partner Farmer',
        purchasePrice: Number(data.purchasePrice),
        sellingPrice: Number(data.sellingPrice),
        mrp: Number(data.mrp),
        unit: data.unit as ProductUnit,
        unitWeightLabel: data.unitWeightLabel,
        stockQuantity: Number(data.stockQuantity),
        reservedStock: existing?.reservedStock || 0,
        minStockAlert: Number(data.minStockAlert),
        isAvailable: data.isAvailable,
        isFeatured: data.isFeatured,
        showOnCustomerApp: data.showOnCustomerApp,
        status: Number(data.stockQuantity) === 0 ? ('Out of Stock' as const) : status,
        expiryDaysLeft: existing?.expiryDaysLeft ?? 4,
      };

      if (existing) {
        updateProduct(existing.id, payload);
      } else {
        addProduct(payload);
      }
      navigate('/products');
    });

  return (
    <div className="space-y-6">
      <PageHeader
        title={existing ? `Edit ${existing.name}` : 'Add New Vegetable'}
        description="Configure farm sourcing, unit pricing, stock alerts, and customer app visibility."
        actions={
          <button
            type="button"
            onClick={() => navigate('/products')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6EBE5] bg-white px-4 py-2 text-xs font-semibold text-[#17251D] hover:bg-[#F7F8F3]"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Catalog
          </button>
        }
      />

      <form className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Basic Details */}
          <div className="rounded-2xl border border-[#E6EBE5] bg-white p-6">
            <h2 className="font-display text-base font-bold text-[#17251D]">Product Information</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-[#17251D]">
                  Product Name *
                </label>
                <input
                  {...register('name')}
                  placeholder="e.g., Farm Fresh Tomato (Nati)"
                  className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3.5 text-sm focus:border-[#174D35] focus:outline-none"
                />
                {errors.name && <p className="mt-1 text-xs text-[#D94C4C]">{errors.name.message}</p>}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#17251D]">SKU *</label>
                <input
                  {...register('sku')}
                  className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3.5 font-mono text-xs focus:border-[#174D35] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#17251D]">Category</label>
                <SelectionField
                  value={watch('categoryId')}
                  onChange={(val) => setValue('categoryId', val, { shouldValidate: true })}
                  dialogTitle="Select Category"
                  options={categories.map((c) => ({
                    value: c.id,
                    label: c.name,
                    description: c.description,
                    avatar: c.image,
                  }))}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#17251D]">
                  Source Vendor
                </label>
                <SelectionField
                  value={watch('farmerId')}
                  onChange={(val) => setValue('farmerId', val, { shouldValidate: true })}
                  dialogTitle="Select Source Vendor"
                  options={farmers.map((f) => ({
                    value: f.id,
                    label: f.name,
                    description: `${f.village}, ${f.district}`,
                    badge: f.status,
                    badgeTone: f.status === 'Active' ? 'green' : 'slate',
                    avatar: f.avatar,
                    meta: `${f.totalSuppliedKg} Kg supplied`,
                  }))}
                />
              </div>

              <div className="sm:col-span-2">
                <ImageUploadField
                  label="Product Image *"
                  value={watchImage || ''}
                  onChange={(val) =>
                    setValue('imageUrl', val, { shouldDirty: true, shouldValidate: true })
                  }
                />
                {errors.imageUrl && (
                  <p className="mt-1 text-xs text-[#D94C4C]">{errors.imageUrl.message}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-[#17251D]">
                  Description *
                </label>
                <textarea
                  rows={3}
                  {...register('description')}
                  placeholder="Describe harvest freshness, origin, and ideal culinary use..."
                  className="w-full rounded-xl border border-[#E6EBE5] p-3 text-sm focus:border-[#174D35] focus:outline-none"
                />
                {errors.description && (
                  <p className="mt-1 text-xs text-[#D94C4C]">{errors.description.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Pricing & Inventory */}
          <div className="rounded-2xl border border-[#E6EBE5] bg-white p-6">
            <h2 className="font-display text-base font-bold text-[#17251D]">Pricing & Stock</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#17251D]">
                  Vendor Purchase Price (₹)
                </label>
                <input
                  type="number"
                  {...register('purchasePrice')}
                  className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 font-mono text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#17251D]">
                  Selling Price (₹)
                </label>
                <input
                  type="number"
                  {...register('sellingPrice')}
                  className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 font-mono text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#17251D]">MRP (₹)</label>
                <input
                  type="number"
                  {...register('mrp')}
                  className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 font-mono text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#17251D]">Unit Type</label>
                <SelectionField
                  value={watch('unit')}
                  onChange={(val) =>
                    setValue('unit', val as ProductUnit, { shouldValidate: true })
                  }
                  dialogTitle="Select Unit Type"
                  options={[
                    { value: 'Kg', label: 'Kg', description: 'Kilograms (weight-based)' },
                    { value: 'Gram', label: 'Gram', description: 'Grams (small packs)' },
                    { value: 'Piece', label: 'Piece', description: 'Per piece / unit' },
                    { value: 'Bunch', label: 'Bunch', description: 'Leafy green bunches' },
                    { value: 'Packet', label: 'Packet', description: 'Sealed retail packet' },
                  ]}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#17251D]">
                  Pack Weight Label
                </label>
                <input
                  {...register('unitWeightLabel')}
                  placeholder="e.g., 500 g"
                  className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#17251D]">
                  Stock Quantity
                </label>
                <input
                  type="number"
                  {...register('stockQuantity')}
                  className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 font-mono text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#17251D]">
                  Minimum Stock Alert
                </label>
                <input
                  type="number"
                  {...register('minStockAlert')}
                  className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 font-mono text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Preview & Toggles */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#E6EBE5] bg-white p-5">
            <p className="text-xs font-bold tracking-wider text-[#718078] uppercase">
              Live Margin & Image Preview
            </p>
            {watchImage ? (
              <img
                src={watchImage}
                alt="Preview"
                className="mt-3 h-44 w-full rounded-xl border border-[#E6EBE5] object-cover"
              />
            ) : (
              <div className="mt-3 flex h-44 w-full items-center justify-center rounded-xl border border-dashed border-[#E6EBE5] bg-[#F7F8F3] text-xs text-[#718078]">
                No image selected
              </div>
            )}
            <div className="mt-4 space-y-2 rounded-xl bg-[#F7F8F3] p-4 text-xs">
              <div className="flex justify-between">
                <span className="text-[#718078]">Profit per unit</span>
                <span className="font-mono font-bold text-[#174D35]">{formatINR(profit)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#718078]">Gross Margin</span>
                <span className="font-mono font-bold text-[#2E8B57]">{marginPercent}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#718078]">Customer Discount</span>
                <span className="font-mono font-bold text-[#17251D]">{discountPct}% OFF</span>
              </div>
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-[#E6EBE5] bg-white p-5">
            <p className="text-xs font-bold tracking-wider text-[#718078] uppercase">
              Visibility Controls
            </p>
            <label className="flex cursor-pointer items-center justify-between rounded-xl bg-[#F7F8F3] p-3 text-xs font-semibold text-[#17251D]">
              <span>Product Available</span>
              <input type="checkbox" {...register('isAvailable')} className="h-4 w-4 accent-[#174D35]" />
            </label>
            <label className="flex cursor-pointer items-center justify-between rounded-xl bg-[#F7F8F3] p-3 text-xs font-semibold text-[#17251D]">
              <span>Featured on Home</span>
              <input type="checkbox" {...register('isFeatured')} className="h-4 w-4 accent-[#174D35]" />
            </label>
            <label className="flex cursor-pointer items-center justify-between rounded-xl bg-[#F7F8F3] p-3 text-xs font-semibold text-[#17251D]">
              <span>Show on Customer App</span>
              <input
                type="checkbox"
                {...register('showOnCustomerApp')}
                className="h-4 w-4 accent-[#174D35]"
              />
            </label>
          </div>

          {isOfflineEffective && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-800/40 dark:bg-amber-950/30 dark:text-amber-200">
              You&apos;re offline. Your entered product details are preserved — saving is paused
              until connection returns.
            </div>
          )}

          <div className="flex gap-2.5">
            <button
              type="button"
              disabled={isOfflineEffective}
              onClick={submitWithStatus('Draft')}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#E6EBE5] bg-white py-2.5 text-xs font-semibold text-[#17251D] hover:bg-[#F7F8F3] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save className="h-4 w-4" /> Save Draft
            </button>
            <button
              type="button"
              disabled={isOfflineEffective}
              onClick={submitWithStatus('Active')}
              className="neu-btn-primary flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4 text-[#B7E66B]" /> Publish
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
