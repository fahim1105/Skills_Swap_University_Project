import React from 'react';

const Loader = ({ size = 'md', text = 'Loading...' }) => {
  const sizeClass = {
    sm: 'loading-sm',
    md: 'loading-md',
    lg: 'loading-lg',
  }[size] || 'loading-md';

  return (
    <div className="flex flex-col items-center justify-center p-6 gap-3">
      <span className={`loading loading-spinner text-primary ${sizeClass}`}></span>
      {text && <p className="text-sm text-base-content/70">{text}</p>}
    </div>
  );
};

export default Loader;
