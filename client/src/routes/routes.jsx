import React from 'react';
import { createBrowserRouter } from 'react-router-dom';

// Layouts
import MainLayout from '../layouts/MainLayout.jsx';
import NoFooterLayout from '../layouts/NoFooterLayout.jsx';
import BlankLayout from '../layouts/BlankLayout.jsx';
import AdminLayout from '../layouts/AdminLayout.jsx';

// Route Guards
import PrivateRoute from './guards/PrivateRoute.jsx';
import GuestRoute from './guards/GuestRoute.jsx';
import AdminRoute from './guards/AdminRoute.jsx';

// Public Pages
import HomePage from '../pages/public/HomePage.jsx';
import ExplorePage from '../pages/public/ExplorePage.jsx';
import SkillDetailsPage from '../pages/public/SkillDetailsPage.jsx';
import HowItWorksPage from '../pages/public/HowItWorksPage.jsx';
import AboutPage from '../pages/public/AboutPage.jsx';
import NotFoundPage from '../pages/public/NotFoundPage.jsx';

// Auth Pages
import LoginPage from '../pages/auth/LoginPage.jsx';
import RegisterPage from '../pages/auth/RegisterPage.jsx';

// Member Pages
import DashboardPage from '../pages/member/DashboardPage.jsx';
import MySkillsPage from '../pages/member/MySkillsPage.jsx';
import AvailabilityPage from '../pages/member/AvailabilityPage.jsx';
import RequestsPage from '../pages/member/RequestsPage.jsx';
import ChatPage from '../pages/member/ChatPage.jsx';
import ProfilePage from '../pages/member/ProfilePage.jsx';

// Admin Pages
import AdminDashboardPage from '../pages/admin/AdminDashboardPage.jsx';
import ManageUsersPage from '../pages/admin/ManageUsersPage.jsx';
import ManageSkillsPage from '../pages/admin/ManageSkillsPage.jsx';
import CategoriesPage from '../pages/admin/CategoriesPage.jsx';
import ReportsPage from '../pages/admin/ReportsPage.jsx';

/**
 * Single Central Route Configuration
 * Defines all layout hierarchies, paths, and role-based guards:
 * - Public: accessible by anyone (guests & members)
 * - Guest-only: accessible only when not authenticated (Login, Register)
 * - Member: accessible by authenticated students with member or admin role
 * - Admin: accessible strictly by authenticated users with role === 'admin'
 */
export const router = createBrowserRouter([
  // 1. MAIN LAYOUT: Navbar + Page + Footer
  {
    element: <MainLayout />,
    children: [
      // Public pages
      { path: '/', element: <HomePage /> },
      { path: '/explore', element: <ExplorePage /> },
      { path: '/skills/:id', element: <SkillDetailsPage /> },
      { path: '/how-it-works', element: <HowItWorksPage /> },
      { path: '/about', element: <AboutPage /> },

      // Member pages using MainLayout (with footer)
      {
        element: <PrivateRoute />,
        children: [
          { path: '/my-skills', element: <MySkillsPage /> },
          { path: '/availability', element: <AvailabilityPage /> },
          { path: '/requests', element: <RequestsPage /> },
          { path: '/profile', element: <ProfilePage /> },
        ],
      },
    ],
  },

  // 2. NO-FOOTER LAYOUT: Navbar + Page (Dashboard and Chat)
  {
    element: <NoFooterLayout />,
    children: [
      {
        element: <PrivateRoute />,
        children: [
          { path: '/dashboard', element: <DashboardPage /> },
          { path: '/chat', element: <ChatPage /> },
        ],
      },
    ],
  },

  // 3. ADMIN LAYOUT: Admin Sidebar + Admin Topbar (No standard navbar/footer)
  {
    path: '/admin',
    element: <AdminRoute />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: <AdminDashboardPage /> },
          { path: 'users', element: <ManageUsersPage /> },
          { path: 'skills', element: <ManageSkillsPage /> },
          { path: 'categories', element: <CategoriesPage /> },
          { path: 'reports', element: <ReportsPage /> },
        ],
      },
    ],
  },

  // 4. BLANK LAYOUT: Minimal page container
  {
    element: <BlankLayout />,
    children: [
      // Guest-only routes
      {
        element: <GuestRoute />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/register', element: <RegisterPage /> },
        ],
      },
      // 404 Not Found
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export default router;
