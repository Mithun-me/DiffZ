import { Heart, Github, Shield } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-gray-800/50 py-8 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Shield size={14} className="text-green-500" />
            <span>100% client-side — your files never leave your browser</span>
          </div>
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              Built with <Heart size={14} className="text-red-500" /> by DiffZ
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
