import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/adminApi.js';
import Loader from '../../components/Loader.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';
import { Search, ShieldAlert, Trash2, User, UserX, UserCheck } from 'lucide-react';

const ManageUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, [searchTerm, page]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getAdminUsers({
        search: searchTerm,
        page,
        limit: 10,
      });
      setUsers(res.data.users || []);
      setTotalPages(res.data.totalPages || 1);
      setTotalUsers(res.data.totalUsers || 0);
    } catch {
      toast.error('Failed to load users list.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleBan = async (user) => {
    const actionName = user.isBanned ? 'unban' : 'ban';
    const confirm = await Swal.fire({
      title: `${actionName.toUpperCase()} this student account?`,
      text: user.isBanned
        ? `Restore member platform access for ${user.name}?`
        : `Suspended users will lose access to member features and messaging immediately.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: `Yes, ${actionName}`,
      cancelButtonText: 'Cancel',
      customClass: {
        confirmButton: `btn ${user.isBanned ? 'btn-success text-success-content' : 'btn-warning text-warning-content'} btn-sm mr-2`,
        cancelButton: 'btn btn-ghost btn-sm',
      },
      buttonsStyling: false,
    });

    if (confirm.isConfirmed) {
      try {
        await adminApi.toggleBanUser(user._id);
        toast.success(`Account successfully ${user.isBanned ? 'unbanned' : 'banned'}.`);
        loadUsers();
      } catch (err) {
        toast.error(err.response?.data?.message || 'Could not update user status.');
      }
    }
  };

  const handleDeleteUser = async (user) => {
    const confirm = await Swal.fire({
      title: 'Permanently delete user?',
      text: `This will remove ${user.name} and unpublish all their associated skills. This action is irreversible.`,
      icon: 'error',
      showCancelButton: true,
      confirmButtonText: 'Delete permanently',
      cancelButtonText: 'Cancel',
      customClass: {
        confirmButton: 'btn btn-error btn-sm text-error-content mr-2',
        cancelButton: 'btn btn-ghost btn-sm',
      },
      buttonsStyling: false,
    });

    if (confirm.isConfirmed) {
      try {
        await adminApi.deleteUser(user._id);
        toast.success('User removed from platform.');
        loadUsers();
      } catch (err) {
        toast.error(err.response?.data?.message || 'Could not delete user.');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-base-content tracking-tight">
          Manage Student Users
        </h1>
        <p className="text-sm text-base-content/70 mt-1">
          Review community members, manage administrative roles, and enforce moderation bans.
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
            placeholder="Search by student name or email..."
            className="input input-bordered w-full pl-10 bg-base-100 text-sm"
          />
        </div>

        <span className="text-xs text-base-content/60 self-start sm:self-auto">
          Total Accounts: {totalUsers}
        </span>
      </div>

      {/* Users Table */}
      <div className="card bg-base-100 border border-base-300 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20">
            <Loader text="Loading registered accounts..." />
          </div>
        ) : users.length === 0 ? (
          <EmptyState
            title="No users found"
            description="No student accounts match your search query."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="table table-zebra w-full text-sm">
              <thead className="bg-base-200 text-base-content/80 text-xs uppercase font-semibold">
                <tr>
                  <th>Student</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined Date</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="hover">
                    <td>
                      <div className="flex items-center gap-3">
                        {u.photoURL ? (
                          <img
                            src={u.photoURL}
                            alt={u.name}
                            className="w-8 h-8 rounded-full object-cover border border-base-300"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-base-200 flex items-center justify-center text-xs font-bold text-base-content border border-base-300">
                            <User className="w-4 h-4 text-base-content/70" />
                          </div>
                        )}
                        <span className="font-semibold text-base-content">
                          {u.name}
                        </span>
                      </div>
                    </td>
                    <td className="text-xs text-base-content/70">{u.email}</td>
                    <td>
                      <span className="badge badge-sm badge-outline capitalize font-medium">
                        {u.role}
                      </span>
                    </td>
                    <td>
                      {u.isBanned ? (
                        <span className="badge badge-sm badge-error text-error-content font-semibold">
                          Suspended
                        </span>
                      ) : (
                        <span className="badge badge-sm badge-success text-success-content font-semibold">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="text-xs text-base-content/60">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleToggleBan(u)}
                          className={`btn btn-xs gap-1 ${
                            u.isBanned
                              ? 'btn-success text-success-content'
                              : 'btn-outline btn-warning'
                          }`}
                          title={u.isBanned ? 'Unban user' : 'Ban user'}
                        >
                          {u.isBanned ? (
                            <>
                              <UserCheck className="w-3 h-3" />
                              <span>Unban</span>
                            </>
                          ) : (
                            <>
                              <UserX className="w-3 h-3" />
                              <span>Ban</span>
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => handleDeleteUser(u)}
                          className="btn btn-ghost btn-xs text-error hover:bg-error/10 gap-1"
                          title="Delete user"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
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

export default ManageUsersPage;
