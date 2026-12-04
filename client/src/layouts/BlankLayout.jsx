import React from 'react';
import { Outlet } from 'react-router-dom';

const BlankLayout = () => {
  return (
    <div className="min-h-screen bg-base-100 text-base-content flex flex-col">
      <Outlet />
    </div>
  );
};

export default BlankLayout;
