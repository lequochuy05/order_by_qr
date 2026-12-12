import { Camera, Loader2, ShieldCheck, Upload, User } from 'lucide-react';

import { formatRole } from '@shared/lib';

const ProfileAvatarCard = ({
  profile,
  user,
  avatarPreview,
  uploadingAvatar,
  fileInputRef,
  onAvatarChange,
  disabled = false,
}) => (
  <section className="qros-admin-tray min-w-0 transition-all duration-300">
    <div className="flex flex-col items-center text-center">
      <div className="relative">
        <div className="h-36 w-36 overflow-hidden rounded-full border-4 border-[var(--qros-line)] bg-[var(--qros-cream)] shadow-inner">
          {avatarPreview ? (
            <img src={avatarPreview} alt="Avatar" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <User className="text-[var(--qros-forest-ink)]" size={56} />
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploadingAvatar || disabled}
          className="absolute bottom-1 right-1 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--qros-orange)] text-white shadow-md transition-all hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
          title="Đổi ảnh đại diện"
        >
          {uploadingAvatar ? <Loader2 className="animate-spin" size={18} /> : <Camera size={18} />}
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={onAvatarChange}
      />

      <h2 className="mt-5 text-xl font-black tracking-tight text-[var(--qros-ink)]">
        {profile.fullName || user?.fullName}
      </h2>
      <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[var(--qros-forest-ink)] shadow-xs">
        <ShieldCheck size={14} />
        {formatRole(profile.role || user?.role)}
      </div>

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={uploadingAvatar || disabled}
        className="mt-6 inline-flex items-center gap-2 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-5 py-2.5 text-sm font-bold text-[var(--qros-ink)] shadow-xs transition-all hover:border-[var(--qros-forest)] hover:text-[var(--qros-forest-ink)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Upload size={16} />
        Chọn ảnh mới
      </button>
    </div>
  </section>
);

export default ProfileAvatarCard;
