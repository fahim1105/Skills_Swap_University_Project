import React from 'react';
import CountUp from 'react-countup';

const StatCard = ({
  title,
  value,
  icon: Icon,
  description,
  badgeText,
  badgeColor = 'badge-primary',
}) => {
  const numericValue = typeof value === 'number' ? value : parseInt(value, 10) || 0;

  return (
    <div className="card bg-base-100 border border-base-300 shadow-sm p-6 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-base-content/70">{title}</span>
        {Icon && (
          <div className="p-2.5 rounded-btn bg-base-200 text-primary">
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      <div className="flex items-baseline gap-2 my-1">
        <span className="text-3xl font-bold text-base-content">
          <CountUp end={numericValue} duration={1.5} separator="," />
        </span>
        {badgeText && (
          <span className={`badge badge-sm ${badgeColor}`}>{badgeText}</span>
        )}
      </div>

      {description && (
        <p className="text-xs text-base-content/60 mt-2">{description}</p>
      )}
    </div>
  );
};

export default StatCard;
