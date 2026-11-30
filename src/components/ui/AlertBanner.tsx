import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface AlertBannerProps {
  type?: 'error' | 'success';
  message: string;
}

export default function AlertBanner({ type = 'error', message }: AlertBannerProps) {
  if (!message) return null;

  const isError = type === 'error';

  return (
    <div
      role="alert"
      className={`rounded-xl border px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm font-semibold ${
        isError
          ? 'bg-red-50 border-red-200 text-red-700'
          : 'bg-green-50 border-green-200 text-green-800'
      }`}
    >
      {isError ? (
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
      ) : (
        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
      )}
      <span>{message}</span>
    </div>
  );
}