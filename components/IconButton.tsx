import React from 'react';

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  // Fix: Use React.ReactNode instead of JSX.Element to avoid relying on a global JSX namespace.
  icon: React.ReactNode;
  text: string;
}

const IconButton: React.FC<IconButtonProps> = ({ icon, text, ...props }) => {
  return (
    <button
      {...props}
      className="flex items-center space-x-2 px-4 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-opacity-75"
    >
      {icon}
      <span className="font-semibold">{text}</span>
    </button>
  );
};

export default IconButton;
