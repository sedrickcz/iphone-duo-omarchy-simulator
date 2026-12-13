import React from 'react';

export const OmarchyMark: React.FC<{ size?: number; className?: string }> = ({
  size = 14,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 2.2c-.9 2.2-1.5 3.6-2.5 5.8.6.7 1.4 1.5 2.7 2.4-1.4-.6-2.3-1.1-3.1-1.7-1.4 2.9-3.6 7-6.9 13.1 3-1.7 5.4-2.8 7.6-3.2-.1-.4-.1-.9-.1-1.4v-.1c0-1.9 1-3.4 2.3-3.4s2.3 1.5 2.3 3.4c0 .5 0 1-.1 1.4 2.2.4 4.6 1.5 7.6 3.2-.6-1.1-1.2-2.2-1.7-3.2-.8-.6-1.7-1.4-3.5-2.3 1.2.3 2.1.7 2.8 1.1C14.1 6.7 13.6 5.4 12 2.2Z" />
  </svg>
);
