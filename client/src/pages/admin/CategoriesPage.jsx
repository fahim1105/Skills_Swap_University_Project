import React, { useState, useEffect } from 'react';
import { categoriesApi } from '../../api/categoriesApi.js';
import Loader from '../../components/Loader.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';
import { FolderTree, Plus, Edit3, Trash2, X, Check } from 'lucide-react';

const CategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const res = await categoriesApi.getCategories();
      setCategories(res.data || []);
    } catch {
      toast.error('Failed to load categories.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (cat = null) => {
    if (cat) {
      setEditingCategory(cat);
      setName(cat.name);
    } else {
      setEditingCategory(null);
      setName('');
    }
    setModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Category name is required.');
      return;
    }

    try {
      setSubmitting(true);
      if (editingCategory) {
        await categoriesApi.updateCategory(editingCategory._id, { name: name.trim() });
        toast.success('Category updated successfully.');
      } else {
        await categoriesApi.createCategory({ name: name.trim() });
        toast.success('New academic domain created.');
      }
      setModalOpen(false);
      loadCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save category.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCategory = async (cat) => {
    if (cat.skillCount > 0) {
      toast.error(`Cannot delete category: it currently holds ${cat.skillCount} active skills.`);
      return;
    }

    const confirm = await Swal.fire({
      title: 'Delete this category?',
      text: `Are you sure you want to remove "${cat.name}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete',
      cancelButtonText: 'Cancel',
      customClass: {
        confirmButton: 'btn btn-error btn-sm text-error-content mr-2',
        cancelButton: 'btn btn-ghost btn-sm',
      },
      buttonsStyling: false,
    });

    if (confirm.isConfirmed) {
      try {
        await categoriesApi.deleteCategory(cat._id);
        toast.success('Category deleted.');
        loadCategories();
      } catch (err) {
        toast.error(err.response?.data?.message || 'Could not delete category.');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-base-content tracking-tight">
            Academic Skill Domains
          </h1>
          <p className="text-sm text-base-content/70 mt-1">
            Organize skill listings into standardized categories to help students discover topics easily.
          </p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="btn btn-primary btn-sm gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Domain Category</span>
        </button>
      </div>

      {/* Categories Table */}
      <div className="card bg-base-100 border border-base-300 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20">
            <Loader text="Loading categories..." />
          </div>
        ) : categories.length === 0 ? (
          <EmptyState
            icon={FolderTree}
            title="No categories configured"
            description="Add your first domain category using the button above."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="table table-zebra w-full text-sm">
              <thead className="bg-base-200 text-base-content/80 text-xs uppercase font-semibold">
                <tr>
                  <th>Category Domain</th>
                  <th>Associated Skills</th>
                  <th>Created Date</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c._id} className="hover">
                    <td>
                      <span className="font-semibold text-base-content">
                        {c.name}
                      </span>
                    </td>
                    <td>
                      <span className="badge badge-secondary badge-outline badge-sm font-semibold">
                        {c.skillCount || 0} skills
                      </span>
                    </td>
                    <td className="text-xs text-base-content/60">
                      {new Date(c.createdAt).toLocaleDateString()}
                    </td>
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenModal(c)}
                          className="btn btn-ghost btn-xs gap-1 text-base-content/80"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(c)}
                          className="btn btn-ghost btn-xs text-error hover:bg-error/10 gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="modal modal-open">
          <div className="modal-box bg-base-100 border border-base-300 max-w-md p-6">
            <div className="flex items-center justify-between pb-3 border-b border-base-200">
              <h3 className="text-lg font-bold text-base-content">
                {editingCategory ? 'Edit Category' : 'Add Domain Category'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="btn btn-ghost btn-circle btn-sm"
              >
                <X className="w-5 h-5 text-base-content/70" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4 pt-4">
              <div>
                <label className="label py-1">
                  <span className="label-text text-xs font-semibold text-base-content">
                    Category Name *
                  </span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Distributed Systems & Microservices"
                  className="input input-bordered w-full bg-base-100 text-sm"
                  required
                />
              </div>

              <div className="modal-action pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn btn-ghost btn-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary btn-sm gap-2"
                >
                  {submitting ? (
                    <span className="loading loading-spinner loading-xs"></span>
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  <span>Save Category</span>
                </button>
              </div>
            </form>
          </div>
          <div className="modal-backdrop bg-neutral/40" onClick={() => setModalOpen(false)}></div>
        </div>
      )}
    </div>
  );
};

export default CategoriesPage;
