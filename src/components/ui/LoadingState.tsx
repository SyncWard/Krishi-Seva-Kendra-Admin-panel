import { Loader2 } from 'lucide-react';

export default function LoadingState({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="py-16 flex flex-col items-center justify-center gap-2.5 text-gray-500">
      <Loader2 className="w-7 h-7 animate-spin text-brand-primary" />
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
}