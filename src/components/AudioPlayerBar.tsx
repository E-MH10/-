import React from 'react';
import {
  Pause,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { MoshafInfo, Reciter, SurahMeta } from '../types';
import { toArabicDigits } from '../data/surahs';

interface AudioPlayerBarProps {
  surah: SurahMeta;
  reciter: Reciter;
  moshaf: MoshafInfo;
  isPlaying: boolean;
  isLoadingAudio: boolean;
  audioError: string | null;
  currentTime: number;
  duration: number;
  playbackRate: number;
  isRepeat: boolean;
  isMuted: boolean;
  onTogglePlay: () => void;
  onPrevSurah: () => void;
  onNextSurah: () => void;
  onSeek: (time: number) => void;
  onCycleRate: () => void;
  onToggleRepeat: () => void;
  onToggleMute: () => void;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const AudioPlayerBar: React.FC<AudioPlayerBarProps> = ({
  surah,
  reciter,
  moshaf,
  isPlaying,
  isLoadingAudio,
  audioError,
  currentTime,
  duration,
  playbackRate,
  isRepeat,
  isMuted,
  onTogglePlay,
  onPrevSurah,
  onNextSurah,
  onSeek,
  onCycleRate,
  onToggleRepeat,
  onToggleMute,
}) => {
  return (
    <div
      role="region"
      aria-label="مشغل التلاوة الصوتية"
      className="fixed bottom-0 inset-x-0 z-40 bg-[#FBF9F5]/95 dark:bg-[#161411]/95 backdrop-blur-md border-t border-[#D6CEBE] dark:border-[#2F2B24]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-6">
          {/* Active Surah & Reciter */}
          <div className="flex items-center justify-between sm:justify-start gap-3 min-w-0 sm:w-64">
            <div className="min-w-0">
              <p className="font-editorial text-base font-bold text-[#1C1917] dark:text-[#F5F2EB] truncate">
                سورة {surah.name} · {reciter.name}
              </p>
              <p className="text-xs text-[#787066] dark:text-[#9C9386] truncate">
                {audioError
                  ? audioError
                  : isLoadingAudio
                  ? 'جارٍ تحميل التلاوة...'
                  : `${moshaf.name} · ${toArabicDigits(surah.ayahsCount)} آية`}
              </p>
            </div>
          </div>

          {/* Playback Controls & Progress */}
          <div className="flex-1 flex items-center gap-3">
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onNextSurah}
                disabled={surah.number >= 114}
                aria-label="السورة التالية"
                title="السورة التالية"
                className="p-2 rounded-lg text-[#575047] dark:text-[#CFC8BC] hover:bg-[#EBE6DF] dark:hover:bg-[#26231D] disabled:opacity-40 transition-colors"
              >
                <SkipForward className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل التلاوة'}
                className="w-10 h-10 rounded-full bg-[#14532D] hover:bg-[#166534] text-white flex items-center justify-center transition-colors shrink-0"
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4 fill-current" />
                )}
              </button>

              <button
                type="button"
                onClick={onPrevSurah}
                disabled={surah.number <= 1}
                aria-label="السورة السابقة"
                title="السورة السابقة"
                className="p-2 rounded-lg text-[#575047] dark:text-[#CFC8BC] hover:bg-[#EBE6DF] dark:hover:bg-[#26231D] disabled:opacity-40 transition-colors"
              >
                <SkipBack className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 flex items-center gap-2.5 min-w-0">
              <span className="font-num text-xs text-[#575047] dark:text-[#CFC8BC] shrink-0">
                {formatTime(currentTime)}
              </span>
              <input
                type="range"
                min={0}
                max={duration || 100}
                value={Math.min(currentTime, duration || 100)}
                onChange={(e) => onSeek(Number(e.target.value))}
                aria-label="شريط تقدم التلاوة"
                className="editorial-range flex-1 min-w-0"
              />
              <span className="font-num text-xs text-[#787066] dark:text-[#9C9386] shrink-0">
                {formatTime(duration)}
              </span>
            </div>
          </div>

          {/* Extra Controls */}
          <div className="hidden md:flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onCycleRate}
              title="سرعة التلاوة"
              className="px-2.5 py-1.5 rounded-md text-xs font-num font-medium text-[#575047] dark:text-[#CFC8BC] hover:bg-[#EBE6DF] dark:hover:bg-[#26231D] transition-colors"
            >
              {playbackRate}x
            </button>
            <button
              type="button"
              onClick={onToggleRepeat}
              aria-label="تكرار السورة"
              title="تكرار السورة"
              className={`p-2 rounded-lg transition-colors ${
                isRepeat
                  ? 'bg-[#14532D] text-white'
                  : 'text-[#575047] dark:text-[#CFC8BC] hover:bg-[#EBE6DF] dark:hover:bg-[#26231D]'
              }`}
            >
              <Repeat className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? 'إلغاء كتم الصوت' : 'كتم الصوت'}
              className="p-2 rounded-lg text-[#575047] dark:text-[#CFC8BC] hover:bg-[#EBE6DF] dark:hover:bg-[#26231D] transition-colors"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
