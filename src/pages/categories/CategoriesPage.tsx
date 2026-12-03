import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Edit, Eye, EyeOff, Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Category } from '../../types';
import { PageHeader } from '../../components/ui/Common';
import { Modal } from '../../components/ui/Modal';
import { ImageUploadField } from '../../components/ui/ImageUploadField';

export const CategoriesPage: React.FC = () => {
  const { categories, products, addCategory, updateCategory } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(
    'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&auto=format&fit=crop&q=80'
  );

  const sorted = [...categories].sort((a, b) => a.sortOrder - b.sortOrder);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setImage('');
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setName(cat.name);
    setDescription(cat.description);
    setImage(cat.image);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editing) {
      updateCategory(editing.id, { name, description, image });
    } else {
      addCategory({
        name,
        slug: name.toLowerCase().replace(/\s+/g, '-'),
        description,
        image,
        isVisible: true,
        sortOrder: categories.length + 1,
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Category Management"
        description="Organize store categories. Currently focused on Vegetables with scalable multi-category support."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-[#174D35] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123D2A]"
          >
            <Plus className="h-4 w-4 text-[#B7E66B]" /> Add Category
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {sorted.map((cat) => {
          const count = products.filter((p) => p.categoryId === cat.id).length;
          return (
            <div
              key={cat.id}
              className="neu-surface flex h-full flex-col overflow-hidden rounded-2xl"
            >
              {cat.image ? (
                <img src={cat.image} alt={cat.name} className="h-40 w-full shrink-0 object-cover" />
              ) : (
                <div className="flex h-40 w-full shrink-0 items-center justify-center bg-[#F7F8F3] text-xs font-medium text-[#718078]">
                  No category image
                </div>
              )}
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-[#17251D]">{cat.name}</h3>
                  <span className="shrink-0 rounded-full bg-[#F7F8F3] px-2.5 py-0.5 text-xs font-semibold text-[#174D35]">
                    {count} products
                  </span>
                </div>
                <p
                  title={cat.description}
                  className="mt-1.5 flex-1 text-xs leading-relaxed text-[#718078] line-clamp-3"
                >
                  {cat.description}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-[#E6EBE5] pt-3">
                  <button
                    type="button"
                    onClick={() => updateCategory(cat.id, { isVisible: !cat.isVisible })}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                      cat.isVisible
                        ? 'bg-emerald-50 text-[#174D35]'
                        : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    {cat.isVisible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    {cat.isVisible ? 'Visible' : 'Hidden'}
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => updateCategory(cat.id, { sortOrder: Math.max(1, cat.sortOrder - 1) })}
                      className="rounded-lg border border-[#E6EBE5] p-1.5 text-[#718078] hover:text-[#17251D]"
                      aria-label="Move up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateCategory(cat.id, { sortOrder: cat.sortOrder + 1 })}
                      className="rounded-lg border border-[#E6EBE5] p-1.5 text-[#718078] hover:text-[#17251D]"
                      aria-label="Move down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(cat)}
                      className="rounded-lg border border-[#E6EBE5] p-1.5 text-[#174D35] hover:bg-[#F7F8F3]"
                      aria-label="Edit category"
                    >
                      <Edit className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Create Category'}
        size="sm"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#17251D]">Category Name *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Leafy Greens"
              className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 text-sm"
            />
          </div>
          <ImageUploadField
            label="Category Image"
            value={image}
            onChange={setImage}
          />
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#17251D]">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-[#E6EBE5] p-3 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-[#E6EBE5] px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#174D35] px-4 py-2 text-xs font-semibold text-white"
            >
              Save Category
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
