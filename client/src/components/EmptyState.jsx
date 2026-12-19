import React from 'react';

const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center">
    {Icon && (
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
        <Icon className="h-6 w-6" />
      </div>
    )}
    <h3 className="text-base font-bold text-stone-900">{title}</h3>
    {description && <p className="mt-1 max-w-md text-sm text-stone-500">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const LoadingSpinner = ({ label = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center py-16">
    <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-stone-200 border-t-brand-700" />
    <p className="mt-3 text-sm font-medium text-stone-500">{label}</p>
  </div>
);

export default EmptyState;

