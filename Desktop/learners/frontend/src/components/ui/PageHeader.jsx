import React from 'react';

const PageHeader = ({ 
  title, 
  subtitle,
  action,
  className = '',
  ...props 
}) => {
  return (
    <div className={`mb-8 ${className}`} {...props}>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
          {subtitle && (
            <p className="mt-2 text-lg text-gray-600">{subtitle}</p>
          )}
        </div>
        {action && (
          <div className="flex-shrink-0">
            {action}
          </div>
        )}
      </div>
    </div>
  );
};

export default PageHeader;
