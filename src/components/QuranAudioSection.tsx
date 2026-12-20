import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Download,
  Heart,
  Pause,
  Play,
  Search,
  Volume2,
} from 'lucide-react';
import { MoshafInfo, Reciter, SurahMeta } from '../types';
import { padSurahNumber, SURAHS, toArabicDigits } from '../data/surahs';

interface QuranAudioSectionProps {
  reciters: Reciter[];
  isLoadingReciters: boolean;
  recitersError: string | null;
  selectedReciter: Reciter;
  selectedMoshaf: MoshafInfo;
  onSelectReciter: (reciter: Reciter) => void;
  onSelectMoshaf: (moshaf: MoshafInfo) => void;
  currentSurah: SurahMeta;
  isPlaying: boolean;
  onPlaySurah: (surah: SurahMeta) => void;
  onReadSurah: (surah: SurahMeta) => void;
  favoriteReciterIds: number[];
  onToggleFavoriteReciter: (id: number) => void;
}

const ARABIC_LETTERS = [
  'الكل',
  'المفضلة',
  'أ',
  'إ',
  'ت',
  'ح',
  'خ',
  'ز',
  'س',
  'ش',
  'ص',
  'ط',
  'ع',
  'ف',
  'م',
  'ن',
  'ه',
  'و',
  'ي',
];

export const QuranAudioSection: React.FC<QuranAudioSectionProps> = ({
  reciters,
  isLoadingReciters,
  recitersError,
  selectedReciter,
  selectedMoshaf,
  onSelectReciter,
  onSelectMoshaf,
  currentSurah,
  isPlaying,
  onPlaySurah,
  onReadSurah,
  favoriteReciterIds,
  onToggleFavoriteReciter,
}) => {
  const [reciterQuery, setReciterQuery] = useState('');
  const [letterFilter, setLetterFilter] = useState('الكل');
  const [surahQuery, setSurahQuery] = useState('');
  const [revelationFilter, setRevelationFilter] = useState<'الكل' | 'مكية' | 'مدنية'>('الكل');

  const availableSurahSet = useMemo(() => {
    const raw = selectedMoshaf?.surah_list || '';
    const nums = raw
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n) && n > 0);
    return new Set(nums);
  }, [selectedMoshaf]);

  const filteredReciters = useMemo(() => {
    return reciters.filter((r) => {
      const matchesQuery =
        !reciterQuery.trim() ||
        r.name.includes(reciterQuery.trim()) ||
        r.moshaf.some((m) => m.name.includes(reciterQuery.trim()));

      if (!matchesQuery) return false;
      if (letterFilter === 'الكل') return true;
      if (letterFilter === 'المفضلة') return favoriteReciterIds.includes(r.id);

      const firstChar = r.letter || r.name.trim().charAt(0);
      if (letterFilter === 'أ') {
        return firstChar === 'أ' || firstChar === 'ا' || firstChar === 'آ';
      }
      if (letterFilter === 'ه') {
        return firstChar === 'ه' || firstChar === 'هـ';
      }
      return firstChar === letterFilter;
    });
  }, [reciters, reciterQuery, letterFilter, favoriteReciterIds]);

  const filteredSurahs = useMemo(() => {
    const q = surahQuery.trim().toLowerCase();
    return SURAHS.filter((s) => {
      if (revelationFilter !== 'الكل' && s.revelationType !== revelationFilter) {
        return false;
      }
      if (!q) return true;
      return (
        s.name.includes(q) ||
        s.englishName.toLowerCase().includes(q) ||
        String(s.number) === q ||
        toArabicDigits(s.number) === q
      );
    });
  }, [surahQuery, revelationFilter]);

  const buildAudioUrl = (surahNum: number) => {
    const base = selectedMoshaf.server.endsWith('/')
      ? selectedMoshaf.server
      : `${selectedMoshaf.server}/`;
    return `${base}${padSurahNumber(surahNum)}.mp3`;
  };

  return (
    <section
      id="quran-audio"
      aria-labelledby="quran-audio-heading"
      className="py-16 md:py-20 border-b border-[#E2DACB] dark:border-[#2F2B24]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E2DACB] dark:border-[#2F2B24]">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#854D0E] dark:text-[#D97706] mb-2">
              ٠١ · المصحف المرتل والمجود
            </p>
            <h2
              id="quran-audio-heading"
              className="font-editorial text-3xl sm:text-4xl font-bold text-[#1C1917] dark:text-[#F5F2EB] headline-balance"
            >
              القرآن الكريم كاملاً بأصوات القراء العرب
            </h2>
            <p className="mt-2 text-base text-[#575047] dark:text-[#CFC8BC] max-w-2xl leading-relaxed">
              اختر القارئ والرواية واستمع إلى جميع سور القرآن الكريم المائة وأربع عشرة سورة بجودة صوتية نقية، أو انتقل مباشرة إلى قراءة الآيات.
            </p>
          </div>
          <div className="text-sm text-[#575047] dark:text-[#CFC8BC] flex items-center gap-3 shrink-0">
            <span className="font-num font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
              {toArabicDigits(reciters.length)}
            </span>
            <span>قارئاً متاحاً</span>
            <span aria-hidden="true">·</span>
            <span className="font-num font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
              {toArabicDigits(114)}
            </span>
            <span>سورة كاملة</span>
          </div>
        </div>

        {/* Active Reciter Banner */}
        <div className="mt-8 bg-[#F2EDE4] dark:bg-[#1B1915] border border-[#E2DACB] dark:border-[#2F2B24] rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-[#14532D] dark:bg-[#166534] text-white flex items-center justify-center shrink-0">
              <Volume2 className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs text-[#787066] dark:text-[#9C9386]">القارئ المختار حالياً</p>
              <h3 className="font-editorial text-2xl font-bold text-[#1C1917] dark:text-[#F5F2EB]">
                الشيخ {selectedReciter.name}
              </h3>
              <p className="text-sm text-[#575047] dark:text-[#CFC8BC] mt-0.5">
                {selectedMoshaf.name}
                <span aria-hidden="true" className="mx-2">·</span>
                <span>{toArabicDigits(selectedMoshaf.surah_total)} سورة مسجلة</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {selectedReciter.moshaf.length > 1 && (
              <div className="flex items-center gap-2">
                <label
                  htmlFor="moshaf-select"
                  className="text-xs font-medium text-[#575047] dark:text-[#CFC8BC] whitespace-nowrap"
                >
                  الرواية:
                </label>
                <select
                  id="moshaf-select"
                  value={selectedMoshaf.id}
                  onChange={(e) => {
                    const found = selectedReciter.moshaf.find(
                      (m) => m.id === Number(e.target.value)
                    );
                    if (found) onSelectMoshaf(found);
                  }}
                  className="bg-white dark:bg-[#12110F] border border-[#D6CEBE] dark:border-[#38332B] rounded-lg px-3 py-2 text-sm text-[#1C1917] dark:text-[#F5F2EB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
                >
                  {selectedReciter.moshaf.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({toArabicDigits(m.surah_total)} سورة)
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="button"
              onClick={() => onToggleFavoriteReciter(selectedReciter.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border transition-colors whitespace-nowrap shrink-0 ${
                favoriteReciterIds.includes(selectedReciter.id)
                  ? 'bg-[#14532D] text-white border-[#14532D]'
                  : 'bg-white dark:bg-[#1F1D18] text-[#1C1917] dark:text-[#F5F2EB] border-[#D6CEBE] dark:border-[#38332B] hover:bg-[#EBE6DF] dark:hover:bg-[#2A2620]'
              }`}
            >
              <Heart
                className={`w-4 h-4 ${
                  favoriteReciterIds.includes(selectedReciter.id) ? 'fill-current' : ''
                }`}
                aria-hidden="true"
              />
              <span>
                {favoriteReciterIds.includes(selectedReciter.id) ? 'في المفضلة' : 'إضافة للمفضلة'}
              </span>
            </button>
          </div>
        </div>

        {/* Two-Column Workspace: Reciters Directory (Right in RTL) + 114 Surahs List (Left in RTL) */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Reciters Directory */}
          <div className="lg:col-span-5 bg-white dark:bg-[#1B1915] border border-[#E2DACB] dark:border-[#2F2B24] rounded-xl p-5">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h3 className="font-editorial text-xl font-bold text-[#1C1917] dark:text-[#F5F2EB]">
                قائمة القراء العرب
              </h3>
              {isLoadingReciters && (
                <span className="text-xs text-[#787066] dark:text-[#9C9386]">
                  جارٍ تحديث القائمة...
                </span>
              )}
            </div>

            {recitersError && (
              <p className="text-xs text-[#854D0E] dark:text-[#D97706] mb-3">
                {recitersError}
              </p>
            )}

            <div className="relative mb-3">
              <Search
                className="w-4 h-4 text-[#787066] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={reciterQuery}
                onChange={(e) => setReciterQuery(e.target.value)}
                placeholder="ابحث باسم القارئ أو الرواية..."
                aria-label="ابحث باسم القارئ"
                className="w-full pr-10 pl-3 py-2.5 bg-[#FBF9F5] dark:bg-[#12110F] border border-[#E2DACB] dark:border-[#2F2B24] rounded-lg text-sm text-[#1C1917] dark:text-[#F5F2EB] placeholder:text-[#787066] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
              />
            </div>

            {/* Letter Filter Tabs */}
            <div
              className="flex flex-wrap gap-1.5 mb-4 pb-3 border-b border-[#E2DACB] dark:border-[#2F2B24]"
              role="group"
              aria-label="تصفية القراء بالحرف"
            >
              {ARABIC_LETTERS.map((letter) => (
                <button
                  key={letter}
                  type="button"
                  onClick={() => setLetterFilter(letter)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    letterFilter === letter
                      ? 'bg-[#14532D] text-white'
                      : 'bg-[#F2EDE4] dark:bg-[#24211C] text-[#575047] dark:text-[#CFC8BC] hover:text-[#1C1917] dark:hover:text-white'
                  }`}
                >
                  {letter}
                </button>
              ))}
            </div>

            <div className="max-h-[540px] overflow-y-auto divide-y divide-[#EDE7DC] dark:divide-[#2A2620] pl-1">
              {filteredReciters.length === 0 ? (
                <div className="py-12 text-center text-sm text-[#787066] dark:text-[#9C9386]">
                  لا توجد نتائج مطابقة للبحث في قائمة القراء.
                </div>
              ) : (
                filteredReciters.map((reciter) => {
                  const isActive = reciter.id === selectedReciter.id;
                  const isFav = favoriteReciterIds.includes(reciter.id);
                  return (
                    <div
                      key={reciter.id}
                      className={`py-3 px-3 flex items-center justify-between gap-3 rounded-lg transition-colors ${
                        isActive
                          ? 'bg-[#F2EDE4] dark:bg-[#26231D]'
                          : 'hover:bg-[#FBF9F5] dark:hover:bg-[#1F1D18]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectReciter(reciter)}
                        className="flex-1 text-right min-w-0 focus:outline-none focus-visible:underline"
                      >
                        <p className="text-sm font-bold text-[#1C1917] dark:text-[#F5F2EB] truncate">
                          {reciter.name}
                        </p>
                        <p className="text-xs text-[#787066] dark:text-[#9C9386] mt-0.5 truncate">
                          {reciter.moshaf[0]?.name} · {toArabicDigits(reciter.moshaf.length)}{' '}
                          {reciter.moshaf.length === 1 ? 'مصحف' : 'مصاحف'}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleFavoriteReciter(reciter.id)}
                        aria-label={isFav ? `إزالة ${reciter.name} من المفضلة` : `إضافة ${reciter.name} للمفضلة`}
                        className="p-2 rounded-md text-[#787066] hover:text-[#854D0E] dark:hover:text-[#D97706] transition-colors shrink-0"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            isFav ? 'fill-[#854D0E] text-[#854D0E] dark:fill-[#D97706] dark:text-[#D97706]' : ''
                          }`}
                        />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* 114 Surahs Grid & Audio Controls */}
          <div className="lg:col-span-7 bg-white dark:bg-[#1B1915] border border-[#E2DACB] dark:border-[#2F2B24] rounded-xl p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <h3 className="font-editorial text-xl font-bold text-[#1C1917] dark:text-[#F5F2EB]">
                فهرس السور ({toArabicDigits(filteredSurahs.length)})
              </h3>

              {/* Segmented Revelation Filter */}
              <div
                className="inline-flex items-center gap-1 p-1 bg-[#F2EDE4] dark:bg-[#12110F] rounded-lg self-start"
                role="group"
                aria-label="تصفية السور حسب النزول"
              >
                {(['الكل', 'مكية', 'مدنية'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setRevelationFilter(type)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      revelationFilter === type
                        ? 'bg-white dark:bg-[#26231D] text-[#1C1917] dark:text-[#F5F2EB] shadow-xs'
                        : 'text-[#575047] dark:text-[#CFC8BC] hover:text-[#1C1917] dark:hover:text-white'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative mb-4">
              <Search
                className="w-4 h-4 text-[#787066] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={surahQuery}
                onChange={(e) => setSurahQuery(e.target.value)}
                placeholder="ابحث باسم السورة (مثلاً: البقرة، الكهف، يس) أو رقمها..."
                aria-label="ابحث باسم السورة"
                className="w-full pr-10 pl-3 py-2.5 bg-[#FBF9F5] dark:bg-[#12110F] border border-[#E2DACB] dark:border-[#2F2B24] rounded-lg text-sm text-[#1C1917] dark:text-[#F5F2EB] placeholder:text-[#787066] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
              />
            </div>

            <div className="max-h-[540px] overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3 pl-1">
              {filteredSurahs.map((surah) => {
                const isSelected = currentSurah.number === surah.number;
                const isThisPlaying = isSelected && isPlaying;
                const isAvailableForReciter =
                  availableSurahSet.size === 0 || availableSurahSet.has(surah.number);

                return (
                  <div
                    key={surah.number}
                    className={`p-3.5 rounded-lg border transition-colors flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-[#F2EDE4] dark:bg-[#26231D] border-[#14532D] dark:border-[#22C55E]'
                        : 'bg-[#FBF9F5] dark:bg-[#12110F] border-[#E2DACB] dark:border-[#2F2B24] hover:border-[#C7BCAA] dark:hover:border-[#4A4338]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-num text-xs font-semibold w-8 h-8 rounded-md bg-white dark:bg-[#1B1915] border border-[#E2DACB] dark:border-[#2F2B24] flex items-center justify-center text-[#575047] dark:text-[#CFC8BC] shrink-0">
                        {toArabicDigits(surah.number)}
                      </span>
                      <div className="min-w-0">
                        <p className="font-editorial text-lg font-bold text-[#1C1917] dark:text-[#F5F2EB] truncate">
                          سورة {surah.name}
                        </p>
                        <p className="text-xs text-[#787066] dark:text-[#9C9386] truncate">
                          {surah.revelationType} · {toArabicDigits(surah.ayahsCount)} آية
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onReadSurah(surah)}
                        title="قراءة السورة في المصحف"
                        aria-label={`قراءة سورة ${surah.name}`}
                        className="p-2 rounded-md text-[#575047] dark:text-[#CFC8BC] hover:bg-white dark:hover:bg-[#2A2620] hover:text-[#14532D] dark:hover:text-[#22C55E] transition-colors"
                      >
                        <BookOpen className="w-4 h-4" />
                      </button>

                      {isAvailableForReciter ? (
                        <>
                          <a
                            href={buildAudioUrl(surah.number)}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="تنزيل أو فتح التلاوة"
                            aria-label={`تنزيل تلاوة سورة ${surah.name}`}
                            className="p-2 rounded-md text-[#575047] dark:text-[#CFC8BC] hover:bg-white dark:hover:bg-[#2A2620] hover:text-[#854D0E] transition-colors"
                          >
                            <Download className="w-4 h-4" />
                          </a>
                          <button
                            type="button"
                            onClick={() => onPlaySurah(surah)}
                            aria-label={
                              isThisPlaying
                                ? `إيقاف سورة ${surah.name}`
                                : `تشغيل سورة ${surah.name}`
                            }
                            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                              isThisPlaying
                                ? 'bg-[#14532D] text-white'
                                : 'bg-white dark:bg-[#1B1915] border border-[#D6CEBE] dark:border-[#38332B] text-[#14532D] dark:text-[#22C55E] hover:bg-[#14532D] hover:text-white dark:hover:bg-[#22C55E] dark:hover:text-[#12110F]'
                            }`}
                          >
                            {isThisPlaying ? (
                              <Pause className="w-4 h-4" />
                            ) : (
                              <Play className="w-4 h-4 fill-current" />
                            )}
                          </button>
                        </>
                      ) : (
                        <span className="text-xs text-[#787066] dark:text-[#9C9386] px-2">
                          غير متوفرة
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
