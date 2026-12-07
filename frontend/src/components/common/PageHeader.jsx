import React from 'react';

export default function PageHeader({
  title,
  description,
  badge,
  actions,
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4 mb-4 sm:mb-8 md:pb-5 md:border-b md:border-gray-200/70 md:dark:border-neutral-800/80">
      <div>
        <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap mb-0.5 sm:mb-1">
          <h1 className="text-xl sm:text-3xl md:font-display font-bold tracking-tight md:tracking-[-0.025em] text-gray-900 dark:text-gray-50">
            {title}
          </h1>
          {badge && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 shrink-0">
              {badge}
            </span>
          )}
        </div>
        {description && (
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 max-w-2xl leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
}
