import React, { useState } from 'react';
import {
  Settings,
  Key,
  Cpu,
  Zap,
  Sliders,
  Server,
  Eye,
  EyeOff,
  CheckCircle2,
  RefreshCw,
  RotateCcw,
  Globe,
  SlidersHorizontal,
  ShieldCheck,
  DownloadCloud,
  Volume2,
  Mic,
  Save,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
} from 'lucide-react';
import { AppSettings, GeminiModelOption, TTSProviderOption } from '../types';
import { DEFAULT_APP_SETTINGS } from '../utils/settingsStorage';

interface ConfigViewProps {
  settings: AppSettings;
  onSaveSettings: (newSettings: AppSettings) => void;
}

export const ConfigView: React.FC<ConfigViewProps> = ({
  settings,
  onSaveSettings,
}) => {
  const [formData, setFormData] = useState<AppSettings>(settings);
  const [showApiKey, setShowApiKey] = useState<boolean>(false);
  const [showProxyKey, setShowProxyKey] = useState<boolean>(false);
  const [showTikTokSessionKey, setShowTikTokSessionKey] = useState<boolean>(false);
  const [showTikTokGuide, setShowTikTokGuide] = useState<boolean>(true);
  const [savedToast, setSavedToast] = useState<boolean>(false);

  // Nghi TTS state
  const [nghiStatus, setNghiStatus] = useState<{ ready: boolean; modelSizeMb: number; downloadedVoices: string[] } | null>(null);
  const [isDownloadingNghi, setIsDownloadingNghi] = useState(false);
  const [downloadMsg, setDownloadMsg] = useState('');

  const checkNghiStatus = async (voiceKey: string) => {
    try {
      const res = await fetch('/api/tts/nghi-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nghiVoice: voiceKey }),
      });
      const data = await res.json();
      if (data.success) {
        setNghiStatus(data);
      }
    } catch (e) {
      console.warn('Check Nghi status error:', e);
    }
  };

  const handleDownloadNghiModel = async (voiceKey: string) => {
    setIsDownloadingNghi(true);
    setDownloadMsg(`⏳ Đang tải mô hình ONNX & thư viện Sherpa cho giọng ${voiceKey}... Vui lòng đợi trong giây lát!`);
    try {
      const res = await fetch('/api/tts/nghi-download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nghiVoice: voiceKey }),
      });
      const data = await res.json();
      if (data.success) {
        setDownloadMsg(`✓ ${data.message}`);
        await checkNghiStatus(voiceKey);
      } else {
        setDownloadMsg(`❌ Lỗi tải: ${data.error}`);
      }
    } catch (e: any) {
      setDownloadMsg(`❌ Lỗi kết nối: ${e.message}`);
    } finally {
      setIsDownloadingNghi(false);
    }
  };

  React.useEffect(() => {
    if (formData.ttsProvider === 'nghi_tts') {
      checkNghiStatus(formData.nghiVoice || 'lacphi');
    }
  }, [formData.ttsProvider, formData.nghiVoice]);

  const handleChange = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    const updated = { ...formData, [key]: value };
    setFormData(updated);
    onSaveSettings(updated);
    showToastNotification();
  };

  const showToastNotification = () => {
    setSavedToast(true);
    setTimeout(() => {
      setSavedToast(false);
    }, 1500);
  };

  const handleApplyIdealPresets = () => {
    const presetData: AppSettings = {
      ...formData,
      ocrEngine: 'paddleocr',
      ocrInterval: 0.5,
      confidenceThreshold: 0.7,
      sourceLang: 'zh_cn',
      targetLang: 'Tiếng Việt',
      autoFilterDuplicates: true,
      autoIdealPreset: true,
      selectedModel: 'gemini-3.6-flash',
    };
    setFormData(presetData);
    onSaveSettings(presetData);
    showToastNotification();
  };

  const handleResetDefaults = () => {
    setFormData(DEFAULT_APP_SETTINGS);
    onSaveSettings(DEFAULT_APP_SETTINGS);
    showToastNotification();
  };

  return (
    <div className="flex flex-col gap-4 animate-fade-in text-slate-100 text-xs pb-10">
      
      {/* Toast Notification Banner */}
      {savedToast && (
        <div className="bg-sky-500/20 border border-sky-500/40 text-sky-300 p-3 rounded-2xl text-xs font-semibold flex items-center justify-center gap-2 animate-bounce shadow-lg">
          <CheckCircle2 className="w-4 h-4 text-sky-400" />
          <span>Đã lưu cấu hình cài đặt thành công!</span>
        </div>
      )}

      {/* CARD 1: OCR ENGINE SELECTOR */}
      <div className="bg-[#18181c] border border-slate-800/80 rounded-2xl p-4 shadow-xl space-y-3">
        {/* Category Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-sky-400 inline-block animate-pulse" />
            <span>ENGINE QUÉT CHỮ (OCR)</span>
          </div>
          <span className="text-[10px] bg-sky-500/20 text-sky-300 font-mono font-bold px-2 py-0.5 rounded-full border border-sky-500/30">
            ENGINE CORE
          </span>
        </div>

        {/* Iconic Header Box */}
        <div className="flex items-center space-x-3">
          <div className="w-11 h-11 rounded-2xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400 shadow-lg shadow-sky-500/10">
            <Zap className="w-5 h-5 fill-sky-400/20" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">1. Phương Thức OCR (Quét Chữ)</h2>
            <p className="text-[11px] text-slate-400">Chọn công nghệ nhận diện chữ từ video</p>
          </div>
        </div>

        {/* Option 1: Gemini Vision AI */}
        <label
          className={`relative flex items-start space-x-3 p-3.5 rounded-xl border cursor-pointer transition ${
            formData.ocrEngine === 'gemini_vision'
              ? 'bg-sky-500/15 border-sky-400 ring-1 ring-sky-400/40'
              : 'bg-[#121215] border-slate-800/80 hover:border-slate-700'
          }`}
        >
          <input
            type="radio"
            name="ocrEngine"
            value="gemini_vision"
            checked={formData.ocrEngine === 'gemini_vision'}
            onChange={() => handleChange('ocrEngine', 'gemini_vision')}
            className="mt-1 accent-sky-400 w-4 h-4"
          />
          <div className="space-y-1 flex-1">
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs text-white">Google Gemini Vision AI (Chính xác 99%)</span>
              <span className="bg-sky-500/20 text-sky-300 font-bold text-[9px] px-2 py-0.5 rounded-full border border-sky-500/30">
                KHUYÊN DÙNG
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Mô hình AI Thị Giác đọc trực tiếp hình ảnh video, nhận diện chính xác 100% chữ tiếng Trung/Anh/Việt không bị chữ hỗn loạn hay mất nét.
            </p>
          </div>
        </label>

        {/* Option 2: PaddleOCR WebAssembly */}
        <label
          className={`relative flex items-start space-x-3 p-3.5 rounded-xl border cursor-pointer transition ${
            formData.ocrEngine === 'paddleocr'
              ? 'bg-sky-500/15 border-sky-400 ring-1 ring-sky-400/40'
              : 'bg-[#121215] border-slate-800/80 hover:border-slate-700'
          }`}
        >
          <input
            type="radio"
            name="ocrEngine"
            value="paddleocr"
            checked={formData.ocrEngine === 'paddleocr'}
            onChange={() => handleChange('ocrEngine', 'paddleocr')}
            className="mt-1 accent-sky-400 w-4 h-4"
          />
          <div className="space-y-1 flex-1">
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs text-white">PaddleOCR WebAssembly (Wasm + WebGL / ONNX Web)</span>
              <span className="bg-sky-500/20 text-sky-300 font-bold text-[9px] px-2 py-0.5 rounded-full border border-sky-500/30">
                WASM + WEBGPU
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Tối ưu hóa chạy trực tiếp mô hình ONNX qua WebAssembly (Wasm) & WebGL trên trình duyệt. Tốc độ cực nhanh, bảo mật 100% dữ liệu không rời máy khách.
            </p>
          </div>
        </label>
      </div>

      {/* CARD 2: GEMINI API KEY & MODEL SELECTOR */}
      <div className="bg-[#18181c] border border-slate-800/80 rounded-2xl p-4 shadow-xl space-y-3">
        {/* Category Header */}
        <div className="flex items-center space-x-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          <span className="w-2 h-2 rounded-full bg-sky-400 inline-block" />
          <span>GEMINI AI & MODEL CONFIG</span>
        </div>

        {/* Iconic Header Box */}
        <div className="flex items-center space-x-3">
          <div className="w-11 h-11 rounded-2xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400 shadow-lg shadow-sky-500/10">
            <Key className="w-5 h-5 fill-sky-400/20" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">2. Gemini API Key & Model AI</h2>
            <p className="text-[11px] text-slate-400">Quản lý khóa API và phiên bản mô hình AI</p>
          </div>
        </div>

        {/* API Key Field */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-200 flex items-center justify-between">
            <span>Gemini API Key:</span>
            <span className="text-[10px] text-slate-400 font-normal">Mã hóa bí mật local</span>
          </label>
          <div className="relative">
            <input
              type={showApiKey ? 'text' : 'password'}
              placeholder="Nhập API Key (Mặc định dùng Server Key)"
              value={formData.apiKey}
              onChange={(e) => handleChange('apiKey', e.target.value)}
              className="w-full bg-[#121215] border border-slate-800 rounded-xl pl-3 pr-10 py-2.5 text-xs font-mono text-slate-100 focus:outline-none focus:border-sky-500"
            />
            <button
              type="button"
              onClick={() => setShowApiKey(!showApiKey)}
              className="absolute right-2.5 top-2.5 text-slate-400 hover:text-white"
            >
              {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-[10px] text-slate-500">
            Nếu trống, hệ thống sử dụng Server Proxy Key được cấp tự động từ Google AI Studio.
          </p>
        </div>

        {/* Model Selector */}
        <div className="space-y-1.5 pt-1">
          <label className="block text-xs font-semibold text-slate-200 flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-sky-400" />
            <span>Mô Hình Gemini AI (Gemini Model):</span>
          </label>
          <select
            value={formData.selectedModel}
            onChange={(e) => handleChange('selectedModel', e.target.value as GeminiModelOption)}
            className="w-full bg-[#121215] border border-slate-800 rounded-xl px-3 py-2.5 text-xs font-medium text-slate-100 focus:outline-none focus:border-sky-500"
          >
            <option value="gemini-3.6-flash">
              Gemini 3.6 Flash (Nhanh nhất & Tối ưu nhất)
            </option>
            <option value="gemini-3.1-pro-preview">
              Gemini 3.1 Pro (Độ chính xác cao cho chữ nghệ thuật)
            </option>
            <option value="gemini-3.1-flash-lite">
              Gemini 3.1 Flash Lite (Tiết kiệm Token)
            </option>
          </select>
        </div>

        {/* Custom Model Name */}
        <div className="space-y-1.5 pt-1">
          <label className="block text-[11px] text-slate-400 font-medium">
            Model Tùy Chỉnh (Nếu qua Server Gateway/Proxy):
          </label>
          <input
            type="text"
            placeholder="Ví dụ: gemini-2.5-flash hoặc gpt-4o-mini"
            value={formData.customModelName || ''}
            onChange={(e) => handleChange('customModelName', e.target.value)}
            className="w-full bg-[#121215] border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 font-mono focus:outline-none focus:border-sky-500"
          />
        </div>
      </div>

      {/* CARD 3: REVERSE PROXY CONFIG */}
      <div className="bg-[#18181c] border border-slate-800/80 rounded-2xl p-4 shadow-xl space-y-3">
        {/* Category Header */}
        <div className="flex items-center space-x-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          <span className="w-2 h-2 rounded-full bg-sky-400 inline-block" />
          <span>REVERSE PROXY SERVER</span>
        </div>

        {/* Iconic Header Box */}
        <div className="flex items-center space-x-3">
          <div className="w-11 h-11 rounded-2xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400 shadow-lg shadow-sky-500/10">
            <Server className="w-5 h-5 fill-sky-400/20" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">3. Server Proxy Ngược (Reverse Proxy)</h2>
            <p className="text-[11px] text-slate-400">Cấu hình endpoint trung gian kết nối</p>
          </div>
        </div>

        {/* Proxy URL */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-200">
            Proxy Endpoint URL:
          </label>
          <input
            type="text"
            placeholder="Ví dụ: http://localhost:5000 hoặc https://my-proxy.com"
            value={formData.proxyUrl}
            onChange={(e) => handleChange('proxyUrl', e.target.value)}
            className="w-full bg-[#121215] border border-slate-800 rounded-xl px-3 py-2.5 text-xs font-mono text-slate-100 focus:outline-none focus:border-sky-500"
          />
        </div>

        {/* Proxy Auth Key */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-200 flex items-center justify-between">
            <span>Proxy Auth Header Key:</span>
            <span className="text-[10px] text-slate-400 font-normal">(Tùy chọn)</span>
          </label>
          <div className="relative">
            <input
              type={showProxyKey ? 'text' : 'password'}
              placeholder="Bearer token hoặc Secret key Proxy"
              value={formData.proxyKey}
              onChange={(e) => handleChange('proxyKey', e.target.value)}
              className="w-full bg-[#121215] border border-slate-800 rounded-xl pl-3 pr-10 py-2.5 text-xs font-mono text-slate-100 focus:outline-none focus:border-sky-500"
            />
            <button
              type="button"
              onClick={() => setShowProxyKey(!showProxyKey)}
              className="absolute right-2.5 top-2.5 text-slate-400 hover:text-white"
            >
              {showProxyKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* CARD 4: IDEAL PRESETS & PERFORMANCE SETTINGS */}
      <div className="bg-[#18181c] border border-slate-800/80 rounded-2xl p-4 shadow-xl space-y-4">
        {/* Category Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-sky-400 inline-block" />
            <span>CẤU HÌNH THÔNG SỐ KHUYÊN DÙNG</span>
          </div>

          <button
            type="button"
            onClick={handleApplyIdealPresets}
            className="bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 font-bold text-[11px] px-3 py-1.5 rounded-xl border border-sky-500/30 transition flex items-center gap-1"
          >
            <RefreshCw className="w-3.5 h-3.5 text-sky-400" />
            <span>Áp Dụng Tối Ưu</span>
          </button>
        </div>

        {/* Iconic Header Box */}
        <div className="flex items-center space-x-3">
          <div className="w-11 h-11 rounded-2xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400 shadow-lg shadow-sky-500/10">
            <SlidersHorizontal className="w-5 h-5 fill-sky-400/20" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">4. Tần Suất Quét & Ngôn Ngữ Dịch</h2>
            <p className="text-[11px] text-slate-400">Tối ưu tốc độ xử lý và độ tin cậy phụ đề</p>
          </div>
        </div>

        {/* Sliders Grid */}
        <div className="space-y-3">
          {/* Scan Interval Slider */}
          <div className="bg-[#121215] p-3 rounded-xl border border-slate-800 space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-slate-200">
              <span>Tần suất quét OCR:</span>
              <span className="font-mono text-sky-400 font-bold">{formData.ocrInterval}s / khung</span>
            </div>
            <input
              type="range"
              min="0.2"
              max="3.0"
              step="0.1"
              value={formData.ocrInterval}
              onChange={(e) => handleChange('ocrInterval', parseFloat(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer"
            />
            <p className="text-[10px] text-slate-500">
              Mức chuẩn PaddleOCR: 0.5 giây/frame cho tốc độ & độ chính xác cao.
            </p>
          </div>

          {/* Confidence Slider */}
          <div className="bg-[#121215] p-3 rounded-xl border border-slate-800 space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-slate-200">
              <span>Độ tin cậy tối thiểu:</span>
              <span className="font-mono text-sky-400 font-bold">{Math.round(formData.confidenceThreshold * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.4"
              max="0.95"
              step="0.05"
              value={formData.confidenceThreshold}
              onChange={(e) => handleChange('confidenceThreshold', parseFloat(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer"
            />
            <p className="text-[10px] text-slate-500">
              Mức chuẩn: 70% để lọc bỏ các nhiễu bóng mờ background.
            </p>
          </div>
        </div>

        {/* Language Selectors */}
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-[#121215] p-2.5 rounded-xl border border-slate-800 space-y-1">
            <label className="block text-[11px] font-semibold text-slate-300">Nguồn OCR:</label>
            <select
              value={formData.sourceLang}
              onChange={(e) => handleChange('sourceLang', e.target.value)}
              className="w-full bg-[#18181c] border border-slate-800 rounded-lg p-1.5 text-xs text-white focus:outline-none focus:border-sky-500"
            >
              <option value="zh_cn">Tiếng Trung (zh_cn)</option>
              <option value="auto">Tự động (Auto)</option>
              <option value="en">Tiếng Anh (en)</option>
              <option value="ja">Tiếng Nhật (ja)</option>
            </select>
          </div>

          <div className="bg-[#121215] p-2.5 rounded-xl border border-slate-800 space-y-1">
            <label className="block text-[11px] font-semibold text-slate-300">Dịch sang:</label>
            <select
              value={formData.targetLang}
              onChange={(e) => handleChange('targetLang', e.target.value)}
              className="w-full bg-[#18181c] border border-slate-800 rounded-lg p-1.5 text-xs text-white focus:outline-none focus:border-sky-500"
            >
              <option value="Tiếng Việt">Tiếng Việt (vi)</option>
              <option value="Tiếng Anh">Tiếng Anh (en)</option>
              <option value="Tiếng Trung">Tiếng Trung (zh)</option>
            </select>
          </div>
        </div>

        {/* Deduplicate Checkbox */}
        <div className="bg-[#121215] p-3 rounded-xl border border-slate-800">
          <label className="flex items-center space-x-2.5 text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.autoFilterDuplicates}
              onChange={(e) => handleChange('autoFilterDuplicates', e.target.checked)}
              className="accent-sky-400 w-4 h-4 rounded"
            />
            <span className="font-semibold text-xs">Tự động lọc dòng trùng lặp & khử khoảng lặng</span>
          </label>
        </div>
      </div>

      {/* CARD 5: MULTI-PLATFORM VIDEO DOWNLOADER API (GenDownload) */}
      <div className="bg-[#18181c] border border-slate-800/80 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-sky-400 inline-block animate-pulse" />
            <span>CẤU HÌNH DOWNLOADER API</span>
          </div>
          <span className="text-[10px] bg-sky-500/20 text-sky-300 font-mono font-bold px-2 py-0.5 rounded-full border border-sky-500/30">
            TikTok / Douyin / YT
          </span>
        </div>

        {/* Iconic Header Box */}
        <div className="flex items-center space-x-3">
          <div className="w-11 h-11 rounded-2xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400 shadow-lg shadow-sky-500/10">
            <DownloadCloud className="w-5 h-5 fill-sky-400/20" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">5. API Tải Video Đa Nền Tảng</h2>
            <p className="text-[11px] text-slate-400">Tải video từ Douyin, Bilibili, YouTube, TikTok...</p>
          </div>
        </div>

        <p className="text-[11px] text-slate-400">
          Hỗ trợ bóc tách link tải video HD không logo từ TikTok, Douyin, YouTube, Facebook, Instagram, Bilibili, Kuaishou qua{' '}
          <a href="https://gendownload.com/" target="_blank" rel="noreferrer" className="text-sky-400 underline hover:text-sky-300 font-bold">
            GenDownload.com
          </a>.
        </p>

        <div className="space-y-2">
          <label className="block text-[11px] font-semibold text-slate-300">GenDownload API Key (Tùy chọn):</label>
          <div className="relative">
            <input
              type="password"
              placeholder="Dán GenDownload API Key (ví dụ: gd_live_...)"
              value={formData.genDownloadApiKey || ''}
              onChange={(e) => handleChange('genDownloadApiKey', e.target.value)}
              className="w-full bg-[#121215] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-sky-500"
            />
          </div>
          <p className="text-[10px] text-slate-500">
            Nếu để trống, hệ thống sẽ sử dụng proxy scraper tự động giải mã link video MP4 gốc.
          </p>
        </div>
      </div>

      {/* CARD 6: CẤU HÌNH HUGGINGFACE NGHI TTS (LỒNG TIẾNG TIẾNG VIỆT) */}
      <div className="bg-[#18181c] border border-slate-800/80 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse" />
            <span>CẤU HÌNH HUGGINGFACE NGHI TTS</span>
          </div>
          <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-mono font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
            puck42/nghi-tts
          </span>
        </div>

        {/* Iconic Header Box */}
        <div className="flex items-center space-x-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-500/10">
            <Volume2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">6. Giọng Đọc AI Nghi TTS (HuggingFace)</h2>
            <p className="text-[11px] text-slate-400">Lồng tiếng phụ đề tiếng Việt chuẩn tự nhiên</p>
          </div>
        </div>

        {/* TTS Provider Radio Options */}
        <div className="space-y-2">
          <label className="block text-[11px] font-semibold text-slate-300">Chọn Engine Đọc Giọng (TTS):</label>

          <label
            className={`flex items-start space-x-3 p-3 rounded-xl border cursor-pointer transition ${
              formData.ttsProvider === 'nghi_tts'
                ? 'bg-emerald-500/15 border-emerald-400 ring-1 ring-emerald-400/40'
                : 'bg-[#121215] border-slate-800 hover:border-slate-700'
            }`}
          >
            <input
              type="radio"
              name="ttsProvider"
              value="nghi_tts"
              checked={formData.ttsProvider === 'nghi_tts'}
              onChange={() => handleChange('ttsProvider', 'nghi_tts')}
              className="mt-1 accent-emerald-400 w-4 h-4"
            />
            <div className="space-y-0.5 flex-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-white">Nghi TTS Sherpa-ONNX (Trỏ HuggingFace)</span>
                <span className="bg-emerald-500/20 text-emerald-300 font-bold text-[9px] px-2 py-0.5 rounded-full border border-emerald-500/30">
                  LOCAL ONNX
                </span>
              </div>
              <p className="text-[10px] text-slate-400">
                Chạy mô hình TTS Sherpa-ONNX trực tiếp với 6 giọng đọc Tiếng Việt chọn lọc từ HuggingFace (Lạc Phi, Duy Oryx, Ngọc Huyền, Ngọc Ngạn, Mai Phương, Minh Quang).
              </p>
            </div>
          </label>

          <label
            className={`flex items-start space-x-3 p-3 rounded-xl border cursor-pointer transition ${
              formData.ttsProvider === 'edge_tts'
                ? 'bg-purple-500/15 border-purple-400 ring-1 ring-purple-400/40'
                : 'bg-[#121215] border-slate-800 hover:border-slate-700'
            }`}
          >
            <input
              type="radio"
              name="ttsProvider"
              value="edge_tts"
              checked={formData.ttsProvider === 'edge_tts'}
              onChange={() => handleChange('ttsProvider', 'edge_tts')}
              className="mt-1 accent-purple-400 w-4 h-4"
            />
            <div className="space-y-0.5 flex-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-white">Microsoft Edge TTS (Trạm tts.quest)</span>
                <span className="bg-purple-500/20 text-purple-300 font-bold text-[9px] px-2 py-0.5 rounded-full border border-purple-500/30">
                  FREE / FAST
                </span>
              </div>
              <p className="text-[10px] text-slate-400">
                Tích hợp qua cổng chuyển tiếp <strong>tts.quest</strong> (Giọng Hoài Mỹ & Nam Minh đọc siêu mượt).
              </p>
            </div>
          </label>

          <label
            className={`flex items-start space-x-3 p-3 rounded-xl border cursor-pointer transition ${
              formData.ttsProvider === 'tiktok_tts'
                ? 'bg-rose-500/15 border-rose-400 ring-1 ring-rose-400/40'
                : 'bg-[#121215] border-slate-800 hover:border-slate-700'
            }`}
          >
            <input
              type="radio"
              name="ttsProvider"
              value="tiktok_tts"
              checked={formData.ttsProvider === 'tiktok_tts'}
              onChange={() => handleChange('ttsProvider', 'tiktok_tts')}
              className="mt-1 accent-rose-400 w-4 h-4"
            />
            <div className="space-y-0.5 flex-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-white">TikTok TTS (Giọng Thuyết Minh TikTok)</span>
                <span className="bg-rose-500/20 text-rose-300 font-bold text-[9px] px-2 py-0.5 rounded-full border border-rose-500/30">
                  HOT TIKTOK
                </span>
              </div>
              <p className="text-[10px] text-slate-400">
                Sử dụng giọng đọc TikTok Tiếng Việt (Nữ Nhanh, Nam Thuyết Minh, Cô Sáu...)
              </p>
            </div>
          </label>

          <label
            className={`flex items-start space-x-3 p-3 rounded-xl border cursor-pointer transition ${
              formData.ttsProvider === 'gemini'
                ? 'bg-sky-500/15 border-sky-400 ring-1 ring-sky-400/40'
                : 'bg-[#121215] border-slate-800 hover:border-slate-700'
            }`}
          >
            <input
              type="radio"
              name="ttsProvider"
              value="gemini"
              checked={formData.ttsProvider === 'gemini'}
              onChange={() => handleChange('ttsProvider', 'gemini')}
              className="mt-1 accent-sky-400 w-4 h-4"
            />
            <div className="space-y-0.5 flex-1">
              <span className="font-bold text-xs text-white">Google Gemini Speech Audio</span>
              <p className="text-[10px] text-slate-400">
                Sử dụng Gemini Flash TTS Audio (Giọng Kore/Puck đa ngôn ngữ).
              </p>
            </div>
          </label>
        </div>

        {/* Nghi TTS Sherpa Voice Selector */}
        {formData.ttsProvider === 'nghi_tts' && (
          <div className="space-y-3 p-3 bg-[#121215] rounded-xl border border-emerald-500/30 animate-fade-in">
            <label className="block text-[11px] font-semibold text-emerald-300">
              Chọn Giọng Đọc Nghi TTS (Sherpa ONNX HuggingFace):
            </label>
            <select
              value={formData.nghiVoice || 'lacphi'}
              onChange={(e) => {
                const v = e.target.value;
                handleChange('nghiVoice', v);
                checkNghiStatus(v);
              }}
              className="w-full bg-[#18181c] border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-emerald-400 font-medium"
            >
              <option value="lacphi">🎙️ Giọng đọc Lạc Phi (lacphi.onnx)</option>
              <option value="duyoryx">👨 Giọng đọc Duy Oryx (duyoryx3175.onnx)</option>
              <option value="ngochuyennew">👩 Giọng đọc Ngọc Huyền - Mới (ngochuyennew.onnx)</option>
              <option value="ngocngan">🎙️ Giọng đọc Ngọc Ngạn (ngocngan3701.onnx)</option>
              <option value="maiphuong">👩 Giọng đọc Mai Phương (maiphuong.onnx)</option>
              <option value="minhquang">👨 Giọng đọc Minh Quang (minhquang.onnx)</option>
            </select>

            <div className="bg-[#18181c] p-3 rounded-lg border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-300">Trạng thái mô hình ONNX:</span>
                {nghiStatus?.ready ? (
                  <span className="bg-emerald-500/20 text-emerald-300 text-[10px] px-2 py-0.5 rounded border border-emerald-500/40 font-bold">
                    ✓ Đã sẵn sàng ({nghiStatus.modelSizeMb} MB)
                  </span>
                ) : (
                  <span className="bg-amber-500/20 text-amber-300 text-[10px] px-2 py-0.5 rounded border border-amber-500/40 font-bold">
                    ⚠️ Chưa tải mô hình này
                  </span>
                )}
              </div>

              {downloadMsg && (
                <div className={`text-[11px] p-2 rounded font-medium ${
                  downloadMsg.startsWith('✓') ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/30' :
                  downloadMsg.startsWith('❌') ? 'bg-rose-950/60 text-rose-300 border border-rose-500/30' :
                  'bg-amber-950/60 text-amber-200 border border-amber-500/30 animate-pulse'
                }`}>
                  {downloadMsg}
                </div>
              )}

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  disabled={isDownloadingNghi}
                  onClick={() => handleDownloadNghiModel(formData.nghiVoice || 'lacphi')}
                  className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold rounded-lg shadow transition flex items-center justify-center space-x-1"
                >
                  {isDownloadingNghi ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Đang tải mô hình từ HuggingFace...</span>
                    </>
                  ) : (
                    <span>⬇️ Tải mô hình {formData.nghiVoice || 'lacphi'} về máy</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => checkNghiStatus(formData.nghiVoice || 'lacphi')}
                  className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-lg transition"
                  title="Kiểm tra lại"
                >
                  🔄
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edge TTS Voice Selector */}
        {formData.ttsProvider === 'edge_tts' && (
          <div className="space-y-1.5 p-3 bg-[#121215] rounded-xl border border-purple-500/30 animate-fade-in">
            <label className="block text-[11px] font-semibold text-purple-300">
              Chọn Giọng Đọc Edge TTS (vi-VN):
            </label>
            <select
              value={formData.edgeVoice || 'vi-VN-HoaiMyNeural'}
              onChange={(e) => handleChange('edgeVoice', e.target.value)}
              className="w-full bg-[#18181c] border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-purple-400 font-medium"
            >
              <option value="vi-VN-HoaiMyNeural">Hoài Mỹ (Giọng Nữ Tiếng Việt - Nhẹ Nhàng)</option>
              <option value="vi-VN-NamMinhNeural">Nam Minh (Giọng Nam Tiếng Việt - Trầm Ấm)</option>
            </select>
          </div>
        )}

        {/* TikTok Voice Selector */}
        {formData.ttsProvider === 'tiktok_tts' && (
          <div className="space-y-1.5 p-3 bg-[#121215] rounded-xl border border-rose-500/30 animate-fade-in">
            <label className="block text-[11px] font-semibold text-rose-300">
              Chọn Giọng Đọc TikTok Tiếng Việt:
            </label>
            <select
              value={formData.tiktokVoice || 'vi_001'}
              onChange={(e) => handleChange('tiktokVoice', e.target.value)}
              className="w-full bg-[#18181c] border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-rose-400 font-medium"
            >
              <option value="vi_001">Nữ Tiếng Việt (Giọng TikTok chuẩn / Cô Sáu)</option>
              <option value="vi_002">Nam Tiếng Việt (Giọng Thuyết Minh)</option>
              <option value="vi_female">Giọng Nữ TikTok Việt Nam (Ngọt Ngào)</option>
              <option value="vi_male">Giọng Nam TikTok Việt Nam (Trầm Ấm)</option>
            </select>
          </div>
        )}
      </div>

      {/* CARD 7: TIKTOK TTS CONFIG (TIKTOK SESSION ID) */}
      <div className="bg-[#18181c] border border-slate-800/80 rounded-2xl p-4 shadow-xl space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-[11px] font-bold text-slate-300 uppercase tracking-wider">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block animate-pulse" />
            <span>TIKTOK TTS CONFIG</span>
          </div>
          <div className="flex items-center space-x-1.5 text-[10px] font-semibold text-slate-400">
            <span className={`w-2 h-2 rounded-full ${formData.tiktokSessionId?.trim() ? 'bg-emerald-400' : 'bg-slate-500'}`} />
            <span>{formData.tiktokSessionId?.trim() ? 'ĐÃ CÀI ĐẶT' : 'CHƯA CÀI ĐẶT'}</span>
          </div>
        </div>

        {/* Description */}
        <p className="text-xs text-slate-300 leading-relaxed">
          Để sử dụng giọng thuyết minh TikTok tiếng Việt, bạn cần điền Session ID được lấy từ cookie trình duyệt sau khi đăng nhập TikTok.
        </p>

        {/* TikTok Session ID Input */}
        <div className="relative">
          <input
            type={showTikTokSessionKey ? 'text' : 'password'}
            placeholder="TikTok Session ID"
            value={formData.tiktokSessionId || ''}
            onChange={(e) => handleChange('tiktokSessionId', e.target.value)}
            className="w-full bg-[#121215] border border-slate-800 rounded-2xl pl-4 pr-11 py-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 font-mono transition"
          />
          <button
            type="button"
            onClick={() => setShowTikTokSessionKey(!showTikTokSessionKey)}
            className="absolute right-3.5 top-3.5 text-slate-400 hover:text-white transition"
            title={showTikTokSessionKey ? 'Ẩn Session ID' : 'Hiện Session ID'}
          >
            {showTikTokSessionKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        {/* Save Button */}
        <button
          type="button"
          onClick={() => {
            onSaveSettings(formData);
            showToastNotification();
          }}
          className="w-full bg-rose-600 hover:bg-rose-500 active:scale-[0.98] text-white font-black text-xs py-3 rounded-xl transition flex items-center justify-center space-x-2 shadow-lg shadow-rose-600/20 uppercase tracking-wider"
        >
          <Save className="w-4 h-4" />
          <span>LƯU</span>
        </button>

        {/* Collapsible Guide */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setShowTikTokGuide(!showTikTokGuide)}
            className="flex items-center space-x-1.5 text-sky-400 hover:text-sky-300 text-xs font-bold transition"
          >
            {showTikTokGuide ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
            <span>Hướng dẫn lấy Session ID từ TikTok</span>
          </button>

          {/* Guide Content Box */}
          {showTikTokGuide && (
            <div className="mt-3 bg-[#121215] border border-slate-800/90 rounded-2xl p-4 text-xs space-y-3 animate-fade-in">
              <div className="flex items-center space-x-1.5 text-white font-bold text-xs">
                <span>💡</span>
                <span>Các bước thực hiện:</span>
              </div>

              <ol className="space-y-2 text-slate-300 text-[11px] leading-relaxed list-decimal list-inside pl-1">
                <li>Đăng nhập <a href="https://tiktok.com" target="_blank" rel="noreferrer" className="text-sky-400 underline hover:text-sky-300">tiktok.com</a> trên trình duyệt máy tính.</li>
                <li>Nhấn phím <kbd className="bg-slate-800 text-slate-200 px-1.5 py-0.5 rounded font-mono border border-slate-700">F12</kbd> để mở Công cụ nhà phát triển.</li>
                <li>Vào tab <strong>Application</strong> (Chrome/Edge) hoặc <strong>Storage</strong> (Firefox).</li>
                <li>Tìm mục <strong>Cookies</strong> bên trái -&gt; Chọn trang web <strong>tiktok.com</strong>.</li>
                <li>Tìm dòng có tên cookie là <code className="text-rose-400 font-mono font-bold bg-rose-500/10 px-1 py-0.5 rounded">sessionid</code> và copy giá trị đó dán vào ô trên.</li>
              </ol>

              {/* Warning Box */}
              <div className="bg-rose-950/40 border border-rose-500/30 rounded-xl p-3 text-rose-300 text-[11px] leading-relaxed">
                <div className="flex items-start space-x-2">
                  <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                  <span>
                    <strong>Lưu ý:</strong> Việc sử dụng Session ID của tài khoản TikTok để gọi API không chính thức có thể khiến TikTok phát hiện và khóa tài khoản của bạn vĩnh viễn. Hãy cân nhắc sử dụng tài khoản phụ.
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* FOOTER ACTIONS */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={handleResetDefaults}
          className="text-xs text-slate-400 hover:text-slate-200 flex items-center space-x-1 underline font-medium transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Khôi phục mặc định</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onSaveSettings(formData);
            showToastNotification();
          }}
          className="bg-sky-500 hover:bg-sky-400 active:scale-95 text-slate-950 font-black text-xs px-5 py-2.5 rounded-full shadow-lg shadow-sky-500/20 transition flex items-center space-x-1.5"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>LƯU CẤU HÌNH</span>
        </button>
      </div>

    </div>
  );
};
