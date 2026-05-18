/**
 * Loader Component
 * Full-screen loading spinner with branding.
 */
const Loader = ({ text = 'Loading...' }) => {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-4 border-dark-700"></div>
          <div className="absolute inset-0 rounded-full border-4 border-primary-500 border-t-transparent animate-spin"></div>
        </div>
        <p className="text-dark-400 text-sm font-medium">{text}</p>
      </div>
    </div>
  );
};

export default Loader;
