import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

/**
 * Flat geometric node-and-edge mark representing connected Mermaid diagrams.
 */
const Logo: React.FC<LogoProps> = ({ className = '', size = 24 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="3"
        y="4"
        width="9"
        height="8"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <rect
        x="16"
        y="16"
        width="9"
        height="8"
        rx="2"
        fill="#4f46e5"
      />
      <path
        d="M12 8H18.5C19.6046 8 20.5 8.89543 20.5 10V16"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.5 12V18C7.5 19.1046 8.39543 20 9.5 20H16"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity="0.45"
      />
    </svg>
  );
};

export default Logo;
