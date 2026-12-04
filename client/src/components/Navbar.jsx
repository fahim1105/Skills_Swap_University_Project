import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import {
  Menu,
  X,
  User as UserIcon,
  LogOut,
  ShieldCheck,
  BookOpen,
  Calendar,
  Inbox,
  MessageSquare,
  LayoutDashboard,
  Compass,
  Repeat,
} from 'lucide-react';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navLinkClasses = ({ isActive }) =>
    `text-sm font-medium transition-colors hover:text-primary ${
      isActive ? 'text-primary font-semibold' : 'text-base-content/80'
    }`;

  const mobileNavLinkClasses = ({ isActive }) =>
    `flex items-center gap-3 p-3 rounded-btn text-sm font-medium transition-colors ${
      isActive
        ? 'bg-primary text-primary-content font-semibold'
        : 'text-base-content hover:bg-base-200'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-base-100/95 backdrop-blur border-b border-base-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-btn bg-primary text-primary-content flex items-center justify-center font-bold shadow-sm transition-transform group-hover:scale-105">
                <Repeat className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold tracking-tight text-base-content">
                Skill<span className="text-primary">Swap</span>
              </span>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-6">
              <NavLink to="/" className={navLinkClasses}>
                Home
              </NavLink>
              <NavLink to="/explore" className={navLinkClasses}>
                Explore
              </NavLink>

              {!isAuthenticated ? (
                <>
                  <NavLink to="/how-it-works" className={navLinkClasses}>
                    How It Works
                  </NavLink>
                  <NavLink to="/about" className={navLinkClasses}>
                    About
                  </NavLink>
                </>
              ) : (
                <>
                  <NavLink to="/my-skills" className={navLinkClasses}>
                    My Skills
                  </NavLink>
                  <NavLink to="/availability" className={navLinkClasses}>
                    Availability
                  </NavLink>
                  <NavLink to="/requests" className={navLinkClasses}>
                    Requests
                  </NavLink>
                  <NavLink to="/chat" className={navLinkClasses}>
                    Chat
                  </NavLink>
                  {isAdmin && (
                    <NavLink
                      to="/admin"
                      className={({ isActive }) =>
                        `badge badge-outline gap-1.5 py-3 px-3 text-xs font-semibold ${
                          isActive
                            ? 'badge-primary text-primary-content'
                            : 'badge-primary text-primary'
                        }`
                      }
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Admin Panel</span>
                    </NavLink>
                  )}
                </>
              )}
            </nav>
          </div>

          {/* Right Action Bar */}
          <div className="flex items-center gap-3">
            {/* Dark Mode Switcher */}
            <ThemeToggle />

            {/* Guest Action Buttons */}
            {!isAuthenticated ? (
              <div className="hidden sm:flex items-center gap-2.5">
                <Link to="/login" className="btn btn-ghost btn-sm">
                  Sign In
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Join Free
                </Link>
              </div>
            ) : (
              /* Member Profile Dropdown */
              <div className="dropdown dropdown-end">
                <div
                  tabIndex={0}
                  role="button"
                  className="btn btn-ghost btn-circle avatar border border-base-300"
                >
                  <div className="w-9 rounded-full bg-base-200 flex items-center justify-center text-base-content/80">
                    {user?.photoURL ? (
                      <img src={user.photoURL} alt={user?.name || 'User'} />
                    ) : (
                      <UserIcon className="w-5 h-5 text-base-content/70" />
                    )}
                  </div>
                </div>

                <ul
                  tabIndex={0}
                  className="dropdown-content menu p-2 shadow-lg bg-base-100 border border-base-300 rounded-box w-56 mt-2 z-50"
                >
                  <li className="menu-title px-3 py-2 border-b border-base-200">
                    <span className="font-semibold text-base-content block truncate">
                      {user?.name}
                    </span>
                    <span className="text-xs text-base-content/60 lowercase block truncate">
                      {user?.email}
                    </span>
                    <span className="badge badge-sm badge-outline mt-1 font-medium capitalize">
                      {user?.role}
                    </span>
                  </li>

                  <li className="mt-1">
                    <Link to="/profile" className="flex items-center gap-2">
                      <UserIcon className="w-4 h-4 text-primary" />
                      <span>My Profile</span>
                    </Link>
                  </li>
                  <li>
                    <Link to="/dashboard" className="flex items-center gap-2">
                      <LayoutDashboard className="w-4 h-4 text-secondary" />
                      <span>Member Dashboard</span>
                    </Link>
                  </li>
                  {isAdmin && (
                    <li>
                      <Link to="/admin" className="flex items-center gap-2 text-primary font-medium">
                        <ShieldCheck className="w-4 h-4" />
                        <span>Admin Console</span>
                      </Link>
                    </li>
                  )}
                  <div className="divider my-1"></div>
                  <li>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 text-error hover:bg-error/10"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </li>
                </ul>
              </div>
            )}

            {/* Mobile Menu Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="btn btn-ghost btn-circle btn-sm md:hidden"
              aria-label="Toggle navigation drawer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Responsive Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-base-300 bg-base-100 p-4 space-y-2">
          <NavLink
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className={mobileNavLinkClasses}
          >
            <span>Home</span>
          </NavLink>
          <NavLink
            to="/explore"
            onClick={() => setMobileMenuOpen(false)}
            className={mobileNavLinkClasses}
          >
            <Compass className="w-4 h-4" />
            <span>Explore Skills</span>
          </NavLink>

          {!isAuthenticated ? (
            <>
              <NavLink
                to="/how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className={mobileNavLinkClasses}
              >
                <span>How It Works</span>
              </NavLink>
              <NavLink
                to="/about"
                onClick={() => setMobileMenuOpen(false)}
                className={mobileNavLinkClasses}
              >
                <span>About</span>
              </NavLink>
              <div className="pt-3 border-t border-base-200 flex flex-col gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn btn-ghost btn-sm w-full justify-start"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn btn-primary btn-sm w-full"
                >
                  Join Free
                </Link>
              </div>
            </>
          ) : (
            <>
              <NavLink
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className={mobileNavLinkClasses}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard</span>
              </NavLink>
              <NavLink
                to="/my-skills"
                onClick={() => setMobileMenuOpen(false)}
                className={mobileNavLinkClasses}
              >
                <BookOpen className="w-4 h-4" />
                <span>My Skills</span>
              </NavLink>
              <NavLink
                to="/availability"
                onClick={() => setMobileMenuOpen(false)}
                className={mobileNavLinkClasses}
              >
                <Calendar className="w-4 h-4" />
                <span>Availability</span>
              </NavLink>
              <NavLink
                to="/requests"
                onClick={() => setMobileMenuOpen(false)}
                className={mobileNavLinkClasses}
              >
                <Inbox className="w-4 h-4" />
                <span>Requests</span>
              </NavLink>
              <NavLink
                to="/chat"
                onClick={() => setMobileMenuOpen(false)}
                className={mobileNavLinkClasses}
              >
                <MessageSquare className="w-4 h-4" />
                <span>Chat</span>
              </NavLink>
              {isAdmin && (
                <NavLink
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className={mobileNavLinkClasses}
                >
                  <ShieldCheck className="w-4 h-4 text-primary" />
                  <span>Admin Panel</span>
                </NavLink>
              )}
              <NavLink
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className={mobileNavLinkClasses}
              >
                <UserIcon className="w-4 h-4" />
                <span>Profile Settings</span>
              </NavLink>
              <div className="pt-2 border-t border-base-200">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="btn btn-outline btn-error btn-sm w-full justify-start gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
