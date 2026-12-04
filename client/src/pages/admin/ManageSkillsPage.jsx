import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/adminApi.js';
import Loader from '../../components/Loader.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';
import { Search, BookOpen, RotateCcw, EyeOff, Eye } from 'lucide-react';

const ManageSkillsPage = () => {
  const [skills, setSkills] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalSkills, setTotalSkills] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSkills();
  }, [searchTerm, page]);

  const loadSkills = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getAdminSkills({
        search: searchTerm,
        page,
        limit: 10,
      });
      setSkills(res.data.skills || []);
      setTotalPages(res.data.totalPages || 1);
      setTotalSkills(res.data.totalSkills || 0);
    } catch {
      toast.error('Failed to load skills list.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleRemove = async (skill) => {
    const action = skill.isRemoved ? 'restore' : 'remove';
    const confirm = await Swal.fire({
      title: `${action.toUpperCase()} skill listing?`,
      text: skill.isRemoved
        ? `Make "${skill.title}" publicly visible again?`
        : `Hide "${skill.title}" from explore searches and directory?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: `Yes, ${action}`,
      cancelButtonText: 'Cancel',
      customClass: {
        confirmButton: `btn ${skill.isRemoved ? 'btn-success text-success-content' : 'btn-error text-error-content'} btn-sm mr-2`,
        cancelButton: 'btn btn-ghost btn-sm',
      },
      buttonsStyling: false,
    });

    if (confirm.isConfirmed) {
      try {
        await adminApi.toggleRemoveSkill(skill._id);
        toast.success(`Skill listing ${skill.isRemoved ? 'restored' : 'removed'}.`);
        loadSkills();
      } catch (err) {
        toast.error(err.response?.data?.message || 'Could not update skill status.');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-base-content tracking-tight">
          Manage Teachable Skills
        </h1>
        <p className="text-sm text-base-content/70 mt-1">
          Review listed technical skills, inspect owner profiles, and moderate inappropriate listings.
        </p>
      </div>

      {/* Search Bar */}
      <div className="card bg-base-100 border border-base-300 p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/50" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
            placeholder="Search by skill title or keywords..."
            className="input input-bordered w-full pl-10 bg-base-100 text-sm"
          />
        </div>

        <span className="text-xs text-base-content/60 self-start sm:self-auto">
          Total Skills: {totalSkills}
        </span>
      </div>

      {/* Skills Table */}
      <div className="card bg-base-100 border border-base-300 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20">
            <Loader text="Loading skills..." />
          </div>
        ) : skills.length === 0 ? (
          <EmptyState
            title="No skills found"
            description="No teachable skills match your query."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="table table-zebra w-full text-sm">
              <thead className="bg-base-200 text-base-content/80 text-xs uppercase font-semibold">
                <tr>
                  <th>Skill Title</th>
                  <th>Category</th>
                  <th>Owner</th>
                  <th>Level</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {skills.map((s) => (
                  <tr key={s._id} className="hover">
                    <td>
                      <span className="font-semibold text-base-content block max-w-xs truncate">
                        {s.title}
                      </span>
                    </td>
                    <td>
                      <span className="badge badge-secondary badge-outline badge-sm text-xs">
                        {s.category?.name || 'General'}
                      </span>
                    </td>
                    <td>
                      <div className="text-xs">
                        <span className="font-medium text-base-content block">
                          {s.owner?.name}
                        </span>
                        <span className="text-base-content/50 block">
                          {s.owner?.email}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-sm badge-neutral">
                        {s.level}
                      </span>
                    </td>
                    <td>
                      {s.isRemoved ? (
                        <span className="badge badge-sm badge-error text-error-content font-semibold">
                          Removed
                        </span>
                      ) : (
                        <span className="badge badge-sm badge-success text-success-content font-semibold">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="text-right">
                      <button
                        onClick={() => handleToggleRemove(s)}
                        className={`btn btn-xs gap-1 ${
                          s.isRemoved
                            ? 'btn-success text-success-content'
                            : 'btn-outline btn-error'
                        }`}
                        title={s.isRemoved ? 'Restore to directory' : 'Remove from public directory'}
                      >
                        {s.isRemoved ? (
                          <>
                            <Eye className="w-3 h-3" />
                            <span>Restore</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3 h-3" />
                            <span>Remove</span>
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-base-200 flex justify-between items-center text-xs text-base-content/70">
            <span>
              Page {page} of {totalPages}
            </span>
            <div className="join">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="join-item btn btn-outline btn-xs"
              >
                Previous
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="join-item btn btn-outline btn-xs"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageSkillsPage;
