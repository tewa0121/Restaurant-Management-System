import React from 'react';

/**
 * <Card title="Today" subtitle="Orders" action={<Button size="sm">Refresh</Button>}>...</Card>
 * Matches the card style used across the pages: white / dark:#122448, rounded-2xl, thin border.
 */
export default function Card({
  as: Tag = 'div',
  children,
  title,
  subtitle,
  action,
  hoverable = false,
  className = '',
  headerClassName = '',
  bodyClassName = 'p-5',
  ...props
}) {
  return (
    <Tag
      className={`bg-white dark:bg-[#122448] border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden transition-shadow duration-200 ${
        hoverable ? 'hover:shadow-md' : ''
      } ${className}`}
      {...props}
    >
      {(title || action) && (
        <div className={`px-5 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between gap-4 ${headerClassName}`}>
          <div className="min-w-0">
            {title && (
              <h3 className="text-xs font-extrabold text-gray-800 dark:text-white uppercase tracking-wider truncate">{title}</h3>
            )}
            {subtitle && <p className="text-[10px] text-gray-400 dark:text-gray-500 font-medium mt-0.5">{subtitle}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={bodyClassName}>{children}</div>
    </Tag>
  );
}
