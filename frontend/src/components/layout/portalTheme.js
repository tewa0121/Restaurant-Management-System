// Colours of the staff sidebar. The admin portal is indigo, the others are green,
// like in the design.
export const SIDEBAR_BG = 'bg-[#0B1F4B]';

const GREEN = {
  active: 'bg-[#58B52D] text-white shadow-md shadow-black/20',
  logoRing: 'border-[#58B52D] text-[#58B52D]',
  brandAccent: 'text-[#6CC24A]',
  avatarBg: 'bg-[#58B52D]',
  online: 'text-[#6CC24A]',
};

const ADMIN = {
  active: 'bg-[#4F46E5] text-white shadow-md shadow-black/20',
  logoRing: 'border-amber-400 text-amber-400',
  brandAccent: 'text-amber-400',
  avatarBg: 'bg-[#4F46E5]',
  online: 'text-emerald-400',
};

export const getPortalTheme = (role) => (role === 'admin' ? ADMIN : GREEN);