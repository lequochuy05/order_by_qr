import { createElement } from 'react';

const TabButton = ({ active, icon, label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`inline-flex !min-h-[38px] min-w-0 items-center justify-center gap-2 !px-4 text-xs ${
      active ? 'on' : ''
    }`}
  >
    {createElement(icon, { size: 15 })}
    <span>{label}</span>
  </button>
);

export default TabButton;
