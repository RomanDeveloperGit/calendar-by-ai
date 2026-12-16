type DayNavIconProps = {
  direction: 'prev' | 'next';
};

export const DayNavIcon = ({ direction }: DayNavIconProps) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 18 18"
    fill="none"
    aria-hidden="true"
  >
    <path
      d={
        direction === 'prev' ? 'M11 4.5L6.5 9L11 13.5' : 'M7 4.5L11.5 9L7 13.5'
      }
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
