import { Link } from 'react-router-dom';
import { LogOut, X } from 'lucide-react';

import { getNavItemLabel } from '../lib/adminNavigation.js';
import { AdminNavIcon } from './AdminNavIcon.jsx';

const AdminMoreSheet = ({ isOpen, onClose, isEn, language, navGroups, onLogout }) => (
  <div
    className={`qros-more-sheet ${isOpen ? 'open' : ''}`}
    onClick={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}
  >
    <div className="qros-more-pn">
      <div className="mb-2 flex items-center justify-between">
        <div className="w-8" />
        <div className="qros-more-hd" />
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--qros-muted)] hover:bg-black/5"
          aria-label={isEn ? 'Close' : 'Đóng'}
        >
          <X size={18} />
        </button>
      </div>

      {navGroups.map((group) => (
        <div key={group.id}>
          <div className="qros-more-grp">{group.label}</div>
          <div className="qros-more-grid">
            {group.items.flatMap((item) => {
              if (item.path) {
                const text = getNavItemLabel(item.title, item.path, language).replace(
                  'Quản lý ',
                  '',
                );
                return (
                  <Link key={item.path} to={item.path} onClick={onClose}>
                    <AdminNavIcon iconKey={item.iconKey} size={22} />
                    <span>{text}</span>
                  </Link>
                );
              }
              return (item.children || []).map((child, idx) => (
                <Link key={`${child.path}-${idx}`} to={child.path} onClick={onClose}>
                  <AdminNavIcon iconKey={item.iconKey} size={22} />
                  <span>{getNavItemLabel(child.title, child.path, language)}</span>
                </Link>
              ));
            })}
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={() => {
          onClose();
          onLogout();
        }}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-full border border-rose-200 bg-rose-50 py-3 text-xs font-extrabold text-rose-700"
      >
        <LogOut size={15} />
        <span>{isEn ? 'Sign out' : 'Đăng xuất'}</span>
      </button>
    </div>
  </div>
);

export default AdminMoreSheet;
