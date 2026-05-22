'use client';

import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

export type BackButtonProps = {
  fallbackHref: string;
  label?: string;
};

export const BackButton = ({ fallbackHref, label = 'Back' }: BackButtonProps) => {
  const router = useRouter();

  const handleClick = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
      return;
    }
    router.push(fallbackHref);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium text-omni-gray-500 hover:bg-omni-gray-100 transition"
    >
      <ArrowLeft className="h-4 w-4" />
      <span>{label}</span>
    </button>
  );
};
