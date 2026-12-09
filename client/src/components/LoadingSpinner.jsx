// components/LoadingSpinner.jsx
export default function LoadingSpinner({ message = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="w-12 h-12 border-4 border-white/15 border-t-orange-400 rounded-full animate-spin mb-4 shadow-[0_0_16px_rgba(249,115,22,0.35)]" />
      <p className="text-slate-300 text-sm tracking-wide">{message}</p>
    </div>
  );
}
