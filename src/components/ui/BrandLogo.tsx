import Image from 'next/image';

interface BrandLogoProps {
  variant?: 'sidebar' | 'login';
  className?: string;
}

export default function BrandLogo({
  variant = 'sidebar',
  className = '',
}: BrandLogoProps) {
  const isLogin = variant === 'login';

  return (
    <div
      className={`bg-white flex items-center justify-center shrink-0 ${
        isLogin
          ? 'px-4 py-3 rounded-2xl shadow-xs border border-green-100'
          : 'px-2.5 py-2 rounded-xl shadow-xs w-full'
      } ${className}`}
    >
      <Image
        src="/images/logo.png"
        alt="Kal Bhairav Krishi Seva Kendra"
        width={300}
        height={100}
        priority
        className={`w-auto object-contain ${isLogin ? 'h-12 sm:h-14' : 'h-9'}`}
      />
    </div>
  );
}