import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Home, ArrowLeft, Ghost } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black text-white">
      {/* Background Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.25),transparent_40%),radial-gradient(circle_at_bottom,rgba(168,85,247,0.25),transparent_40%)]" />

      {/* Floating Blur Circles */}
      <div className="absolute top-20 left-10 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl animate-pulse" />
      <div className="absolute bottom-20 right-10 h-72 w-72 rounded-full bg-purple-500/20 blur-3xl animate-pulse" />

      {/* Main Card */}
      <div className="relative z-10 w-[90%] max-w-xl rounded-3xl border border-white/10 bg-white/5 p-10 text-center shadow-2xl backdrop-blur-xl">
        {/* Icon */}
        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full border border-white/10 bg-white/10 shadow-lg">
          <Ghost className="h-12 w-12 text-white" />
        </div>

        {/* 404 */}
        <h1 className="bg-gradient-to-r from-blue-400 via-cyan-300 to-purple-400 bg-clip-text text-8xl font-extrabold text-transparent">
          404
        </h1>

        {/* Message */}
        <p className="mt-4 text-2xl font-semibold">
          Lost in the digital void
        </p>

        <p className="mt-3 text-sm leading-relaxed text-gray-400">
          The page you are looking for does not exist or may have been moved.
          Try returning home or go back to the previous page.
        </p>

        {/* Route */}
        <div className="mt-6 rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-gray-300">
          <span className="text-gray-500">Requested URL:</span>{" "}
          <code className="font-mono text-cyan-300">
            {location.pathname}
          </code>
        </div>

        {/* Buttons */}
        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-medium text-black transition-all duration-300 hover:scale-105 hover:bg-gray-200"
          >
            <Home className="h-4 w-4" />
            Back Home
          </Link>

          <button
            onClick={() => window.history.back()}
            className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3 font-medium text-white transition-all duration-300 hover:scale-105 hover:bg-white/10"
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;