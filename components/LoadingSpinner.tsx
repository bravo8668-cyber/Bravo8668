
import React from 'react';

const LoadingSpinner: React.FC<{ size?: string }> = ({ size = 'h-5 w-5' }) => {
  return (
    <div
      className={`${size} animate-spin rounded-full border-4 border-solid border-sky-500 border-t-transparent`}
    ></div>
  );
};

export default LoadingSpinner;
