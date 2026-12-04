import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import router from './routes/routes.jsx';
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: 'var(--fallback-b2, var(--b2))',
            color: 'var(--fallback-bc, var(--bc))',
            border: '1px solid var(--fallback-b3, var(--b3))',
            borderRadius: 'var(--rounded-btn, 0.5rem)',
            fontSize: '13px',
            fontWeight: 500,
          },
          success: {
            iconTheme: {
              primary: 'var(--fallback-su, var(--su))',
              secondary: 'var(--fallback-b1, var(--b1))',
            },
          },
          error: {
            iconTheme: {
              primary: 'var(--fallback-er, var(--er))',
              secondary: 'var(--fallback-b1, var(--b1))',
            },
          },
        }}
      />
    </AuthProvider>
  );
}

export default App;
