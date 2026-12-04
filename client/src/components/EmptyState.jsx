import React from 'react';
import { Sparkles } from 'lucide-react';

const EmptyState = ({
  icon: Icon = Sparkles,
  title = 'No items found',
  description = 'There are no records to display at this moment.',
  action = null,
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 border border-dashed border-base-300 rounded-box bg-base-100">
      <div className="p-4 rounded-full bg-base-200 text-primary mb-4">
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="text-lg font-semibold text-base-content mb-1">{title}</h3>
      <p className="text-sm text-base-content/70 max-w-sm mb-6">{description}</p>
      {action && <div>{action}</div>}
    </div>
  );
};

export default EmptyState;
