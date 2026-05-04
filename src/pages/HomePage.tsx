import { Link } from 'react-router-dom';
import {
  GitCompareArrows,
  FileText,
  Image,
  Shield,
  Zap,
  Eye,
  ArrowRight,
  Upload,
  Code2,
  Globe,
} from 'lucide-react';

const features = [
  {
    icon: <GitCompareArrows size={24} />,
    title: 'File Diff',
    description: 'Upload two files and instantly see every difference with syntax highlighting.',
    link: '/diff',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    icon: <FileText size={24} />,
    title: 'Text Diff',
    description: 'Paste text directly and compare side-by-side with word-level highlighting.',
    link: '/text-diff',
    color: 'from-purple-500 to-pink-500',
  },
  {
    icon: <Image size={24} />,
    title: 'Image Diff',
    description: 'Compare images with overlay, slider, and side-by-side modes.',
    link: '/image-diff',
    color: 'from-orange-500 to-red-500',
  },
];

const highlights = [
  { icon: <Shield size={20} />, title: 'Privacy First', desc: 'Files never leave your browser' },
  { icon: <Zap size={20} />, title: 'Instant Results', desc: 'Client-side diffing engine' },
  { icon: <Eye size={20} />, title: '3 View Modes', desc: 'Split, unified, and inline' },
  { icon: <Code2 size={20} />, title: 'Syntax Aware', desc: 'Auto-detects 15+ languages' },
  { icon: <Upload size={20} />, title: 'Drag & Drop', desc: 'Simply drop your files in' },
  { icon: <Globe size={20} />, title: 'Works Offline', desc: 'No server required at all' },
];

export default function HomePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6">
      {/* Hero */}
      <section className="pt-20 pb-16 text-center">
        <div className="animate-slide-up">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-600/10 border border-brand-500/20 text-brand-400 text-sm font-medium mb-6">
            <Shield size={14} />
            100% Client-Side — Your files never leave your browser
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6">
            <span className="text-white">Compare files</span>
            <br />
            <span className="gradient-text">like a pro</span>
          </h1>

          <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Upload, paste, or drag & drop — DiffZ instantly highlights every difference
            with word-level precision. Fast, private, and beautiful.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/diff"
              className="btn-primary text-lg px-8 py-3 flex items-center gap-2 group"
            >
              Start Comparing
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/text-diff" className="btn-secondary text-lg px-8 py-3">
              Quick Text Diff
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((feature) => (
            <Link
              key={feature.title}
              to={feature.link}
              className="card-hover p-6 group relative overflow-hidden"
            >
              {/* Gradient accent */}
              <div
                className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${feature.color} opacity-0 group-hover:opacity-100 transition-opacity`}
              />

              <div
                className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${feature.color} text-white mb-4`}
              >
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed mb-4">{feature.description}</p>
              <span className="text-brand-400 text-sm font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                Get started <ArrowRight size={14} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Highlights */}
      <section className="py-16">
        <h2 className="text-3xl font-bold text-center text-white mb-12">
          Why <span className="gradient-text">DiffZ</span>?
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {highlights.map((item) => (
            <div key={item.title} className="card p-5 text-center">
              <div className="inline-flex p-2.5 rounded-lg bg-gray-800 text-brand-400 mb-3">
                {item.icon}
              </div>
              <h3 className="text-sm font-semibold text-white mb-1">{item.title}</h3>
              <p className="text-xs text-gray-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 text-center">
        <div className="card p-10 bg-gradient-to-br from-brand-600/10 to-purple-600/10 border-brand-500/20">
          <h2 className="text-3xl font-bold text-white mb-3">Ready to diff?</h2>
          <p className="text-gray-400 mb-6">
            Drop your files and see the magic happen instantly.
          </p>
          <Link to="/diff" className="btn-primary inline-flex items-center gap-2">
            Open File Diff <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}
