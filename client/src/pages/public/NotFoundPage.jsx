import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center">
      <div className="p-4 rounded-full bg-base-200 text-primary mb-6">
        <Compass className="w-12 h-12" />
      </div>

      <span className="badge badge-error badge-outline font-mono text-xs mb-3">
        404 ERROR
      </span>

      <h1 className="text-3xl sm:text-4xl font-extrabold text-base-content tracking-tight mb-2">
        Page Not Found
      </h1>

      <p className="text-sm text-base-content/70 max-w-md mb-8">
        The page or resource you are looking for does not exist or may have been moved.
      </p>

      <div className="flex items-center gap-3">
        <Link to="/" className="btn btn-primary btn-sm gap-2">
          <Home className="w-4 h-4" />
          <span>Return Home</span>
        </Link>
        <Link to="/explore" className="btn btn-outline btn-sm">
          Explore Skills
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
