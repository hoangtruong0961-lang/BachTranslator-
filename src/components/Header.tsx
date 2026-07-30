import React from 'react';
import { Star, Video, Sparkles, Languages, Cpu, Download, Film, HelpCircle } from 'lucide-react';
import { GeminiModelOption } from '../types';
import { SUPPORTED_LANGUAGES } from '../data/sampleVideos';

interface HeaderProps {
  selectedModel: GeminiModelOption;
  onSelectModel: (model: GeminiModelOption) => void;
  targetLang: string;
  onSelectTargetLang: (langCode: string) => void;
  onOpenSamples: () => void;
  onOpenExport: () => void;
  onOpenHelp: () => void;
  subtitleCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  selectedModel,
  onSelectModel,
  targetLang,
  onSelectTargetLang,
  onOpenSamples,
  onOpenExport,
  onOpenHelp,
  subtitleCount,
}) => {
  return (
    <header className="bg-slate-900 border-b border-slate-800 text-slate-100 sticky top-0 z-40 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Logo & Title */}
        <div className="flex items-center space-x-3">
          <div className="bg-gradient-to-tr from-slate-700 via-slate-400 to-slate-200 p-2.5 rounded-xl shadow-lg shadow-slate-400/20 text-slate-100 flex items-center justify-center">
            <Star className="w-6 h-6 fill-slate-100 text-slate-200 drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                BachTranslate
              </h1>
              <span className="bg-slate-800 text-slate-300 border border-slate-700 text-[11px] font-semibold px-2 py-0.5 rounded-full">
                OCR & Synced Subtitles
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Dịch thuật video tự động, bóc tách OCR theo vùng chọn & đồng bộ phụ đề
            </p>
          </div>
        </div>

        {/* Configuration Controls */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* Model Selector - Default: 3.6 flash */}
          <div className="flex items-center bg-slate-800/90 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 shadow-inner">
            <Cpu className="w-3.5 h-3.5 text-amber-400 mr-2 flex-shrink-0" />
            <span className="text-slate-400 mr-1.5 font-medium hidden md:inline">Model:</span>
            <select
              value={selectedModel}
              onChange={(e) => onSelectModel(e.target.value as GeminiModelOption)}
              className="bg-transparent text-slate-100 font-medium focus:outline-none cursor-pointer text-xs"
            >
              <option value="gemini-3.6-flash" className="bg-slate-800 text-slate-100">
                Gemini 3.6 Flash (Mặc định - Nhanh)
              </option>
              <option value="gemini-3.1-pro-preview" className="bg-slate-800 text-slate-100">
                Gemini 3.1 Pro (Chính xác cao)
              </option>
              <option value="gemini-3.1-flash-lite" className="bg-slate-800 text-slate-100">
                Gemini 3.1 Flash Lite (Tiết kiệm)
              </option>
            </select>
          </div>

          {/* Target Language */}
          <div className="flex items-center bg-slate-800/90 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 shadow-inner">
            <Languages className="w-3.5 h-3.5 text-emerald-400 mr-2 flex-shrink-0" />
            <span className="text-slate-400 mr-1.5 font-medium hidden md:inline">Dịch sang:</span>
            <select
              value={targetLang}
              onChange={(e) => onSelectTargetLang(e.target.value)}
              className="bg-transparent text-slate-100 font-medium focus:outline-none cursor-pointer text-xs"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.name} className="bg-slate-800 text-slate-100">
                  {lang.flag} {lang.name}
                </option>
              ))}
            </select>
          </div>

          {/* Sample Videos Button */}
          <button
            onClick={onOpenSamples}
            className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium px-3 py-1.5 rounded-lg transition"
            title="Chọn video mẫu để thử nghiệm ngay"
          >
            <Film className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden sm:inline">Video Mẫu</span>
          </button>

          {/* Export Button */}
          <button
            onClick={onOpenExport}
            disabled={subtitleCount === 0}
            className={`flex items-center space-x-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition shadow-sm ${
              subtitleCount > 0
                ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30'
                : 'bg-slate-800 text-slate-500 border border-slate-700/50 cursor-not-allowed'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Xuất Phụ Đề ({subtitleCount})</span>
          </button>

          {/* Help Button */}
          <button
            onClick={onOpenHelp}
            className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition"
            title="Hướng dẫn sử dụng"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
