import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  FolderTree,
  Flag,
  LogOut,
  ChevronLeft,
  ShieldCheck,
  Menu,
  X,
  Repeat,
} from 'lucide-react';

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItemClass = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-btn text-sm font-medium transition-colors ${
      isActive
        ? 'bg-primary text-primary-content font-semibold'
        : 'text-base-content/80 hover:bg-base-200 hover:text-base-content'
    }`;

  return (
    <div className="min-h-screen flex bg-base-200 text-base-content">
      {/* Sidebar for Desktop */}
      <aside className="hidden lg:flex flex-col w-64 bg-base-100 border-r border-base-300 p-4">
        {/* Admin Brand */}
        <div className="flex items-center gap-2.5 px-3 py-3 border-b border-base-200 mb-6">
          <div className="w-8 h-8 rounded-btn bg-primary text-primary-content flex items-center justify-center font-bold">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-base-content tracking-tight block">
              SkillSwap Admin
            </span>
            <span className="text-xs text-base-content/60">
              Moderation Console
            </span>
          </div>
        </div>

        {/* Admin Navigation */}
        <nav className="flex-1 space-y-1.5">
          <NavLink to="/admin" end className={navItemClass}>
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard</span>
          </NavLink>
          <NavLink to="/admin/users" className={navItemClass}>
            <Users className="w-4 h-4" />
            <span>Manage Users</span>
          </NavLink>
          <NavLink to="/admin/skills" className={navItemClass}>
            <BookOpen className="w-4 h-4" />
            <span>Manage Skills</span>
          </NavLink>
          <NavLink to="/admin/categories" className={navItemClass}>
            <FolderTree className="w-4 h-4" />
            <span>Categories</span>
          </NavLink>
          <NavLink to="/admin/reports" className={navItemClass}>
            <Flag className="w-4 h-4" />
            <span>Reports & Safety</span>
          </NavLink>
        </nav>

        {/* Sidebar Footer */}
        <div className="pt-4 border-t border-base-200 space-y-2">
          <Link
            to="/dashboard"
            className="flex items-center gap-2.5 px-3.5 py-2 rounded-btn text-sm font-medium text-base-content/70 hover:bg-base-200"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Student App</span>
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-btn text-sm font-medium text-error hover:bg-error/10"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-neutral/50" onClick={() => setSidebarOpen(false)}></div>
          <div className="relative w-64 max-w-xs bg-base-100 p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-base-200 mb-4">
                <span className="font-bold text-base-content">Admin Console</span>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="btn btn-ghost btn-circle btn-sm"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="space-y-1.5">
                <NavLink
                  to="/admin"
                  end
                  onClick={() => setSidebarOpen(false)}
                  className={navItemClass}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard</span>
                </NavLink>
                <NavLink
                  to="/admin/users"
                  onClick={() => setSidebarOpen(false)}
                  className={navItemClass}
                >
                  <Users className="w-4 h-4" />
                  <span>Manage Users</span>
                </NavLink>
                <NavLink
                  to="/admin/skills"
                  onClick={() => setSidebarOpen(false)}
                  className={navItemClass}
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Manage Skills</span>
                </NavLink>
                <NavLink
                  to="/admin/categories"
                  onClick={() => setSidebarOpen(false)}
                  className={navItemClass}
                >
                  <FolderTree className="w-4 h-4" />
                  <span>Categories</span>
                </NavLink>
                <NavLink
                  to="/admin/reports"
                  onClick={() => setSidebarOpen(false)}
                  className={navItemClass}
                >
                  <Flag className="w-4 h-4" />
                  <span>Reports</span>
                </NavLink>
              </nav>
            </div>
            <div className="pt-4 border-t border-base-200 space-y-2">
              <Link
                to="/dashboard"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-sm text-base-content/70 hover:bg-base-200 rounded-btn"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Return to Student App</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Admin Topbar */}
        <header className="h-16 bg-base-100 border-b border-base-300 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="btn btn-ghost btn-circle btn-sm lg:hidden"
              aria-label="Open navigation sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="badge badge-primary badge-sm font-semibold">Admin Area</span>
              <span className="text-sm font-semibold text-base-content hidden sm:inline">
                Platform Management
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <ThemeToggle />
            <div className="flex items-center gap-2.5 border-l border-base-300 pl-4">
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.name}
                  className="w-8 h-8 rounded-full object-cover border border-base-300"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-base-200 flex items-center justify-center font-bold text-xs text-primary border border-base-300">
                  AD
                </div>
              )}
              <span className="text-xs font-semibold text-base-content hidden md:inline">
                {user?.name}
              </span>
            </div>
          </div>
        </header>

        {/* Content Outlet */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
