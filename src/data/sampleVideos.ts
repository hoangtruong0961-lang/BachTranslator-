import { SampleVideo } from '../types';

export const SAMPLE_VIDEOS: SampleVideo[] = [
  {
    id: 'sample-anime',
    title: 'Short Anime Scene (Phụ đề Tiếng Nhật/Anh)',
    description: 'Đoạn phim ngắn có sẵn phụ đề dạng văn bản phía dưới màn hình.',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    language: 'English/Mixed',
    defaultRoi: { x: 10, y: 78, width: 80, height: 18 }
  },
  {
    id: 'sample-nature',
    title: 'Phim Tài Liệu & Thuyết Minh (Tears of Steel)',
    description: 'Video chất lượng cao có lời thoại và tiêu đề giới thiệu.',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    language: 'English',
    defaultRoi: { x: 15, y: 80, width: 70, height: 16 }
  },
  {
    id: 'sample-tech',
    title: 'Video Công Nghệ & Demo (Big Buck Bunny)',
    description: 'Video độ phân giải HD thích hợp test trích xuất chữ OCR.',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    language: 'English',
    defaultRoi: { x: 10, y: 75, width: 80, height: 20 }
  }
];

export const SUPPORTED_LANGUAGES = [
  { code: 'vi', name: 'Tiếng Việt', flag: '🇻🇳' },
  { code: 'en', name: 'English (Tiếng Anh)', flag: '🇺🇸' },
  { code: 'ja', name: '日本語 (Tiếng Nhật)', flag: '🇯🇵' },
  { code: 'ko', name: '한국어 (Tiếng Hàn)', flag: '🇰🇷' },
  { code: 'zh', name: '中文 (Tiếng Trung)', flag: '🇨🇳' },
  { code: 'fr', name: 'Français (Tiếng Pháp)', flag: '🇫🇷' },
  { code: 'de', name: 'Deutsch (Tiếng Đức)', flag: '🇩🇪' },
  { code: 'es', name: 'Español (Tiếng Tây Ban Nha)', flag: '🇪🇸' },
  { code: 'th', name: 'ไทย (Tiếng Thái)', flag: '🇹🇭' },
  { code: 'ru', name: 'Pусский (Tiếng Nga)', flag: '🇷🇺' },
];
