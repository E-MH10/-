import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Minus,
  Play,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { Ayah, SurahMeta } from '../types';
import { SURAHS, toArabicDigits } from '../data/surahs';

interface MushafReaderSectionProps {
  activeSurah: SurahMeta;
  onSelectSurah: (surah: SurahMeta) => void;
  onPlaySurah: (surah: SurahMeta) => void;
  bookmarkedSurahNumber: number | null;
  onBookmarkSurah: (surahNumber: number) => void;
}

const OFFLINE_SURAH_FALLBACK: Record<number, Ayah[]> = {
  1: [
    { number: 1, numberInSurah: 1, text: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', juz: 1, page: 1 },
    { number: 2, numberInSurah: 2, text: 'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ', juz: 1, page: 1 },
    { number: 3, numberInSurah: 3, text: 'ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', juz: 1, page: 1 },
    { number: 4, numberInSurah: 4, text: 'مَٰلِكِ يَوْمِ ٱلدِّينِ', juz: 1, page: 1 },
    { number: 5, numberInSurah: 5, text: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', juz: 1, page: 1 },
    { number: 6, numberInSurah: 6, text: 'ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ', juz: 1, page: 1 },
    {
      number: 7,
      numberInSurah: 7,
      text: 'صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّآلِّينَ',
      juz: 1,
      page: 1,
    },
  ],
  112: [
    { number: 6222, numberInSurah: 1, text: 'قُلْ هُوَ ٱللَّهُ أَحَدٌ', juz: 30, page: 604 },
    { number: 6223, numberInSurah: 2, text: 'ٱللَّهُ ٱلصَّمَدُ', juz: 30, page: 604 },
    { number: 6224, numberInSurah: 3, text: 'لَمْ يَلِدْ وَلَمْ يُولَدْ', juz: 30, page: 604 },
    { number: 6225, numberInSurah: 4, text: 'وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌ', juz: 30, page: 604 },
  ],
};

export const MushafReaderSection: React.FC<MushafReaderSectionProps> = ({
  activeSurah,
  onSelectSurah,
  onPlaySurah,
  bookmarkedSurahNumber,
  onBookmarkSurah,
}) => {
  const [ayahs, setAyahs] = useState<Ayah[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [fontSize, setFontSize] = useState<number>(28);
  const [copiedAyah, setCopiedAyah] = useState<number | null>(null);
  const [imgFailed, setImgFailed] = useState<boolean>(false);

  const loadSurahText = async (surahNumber: number) => {
    const cacheKey = `dhikr_surah_text_${surahNumber}`;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached) as Ayah[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setAyahs(parsed);
          setError(null);
          return;
        }
      }
    } catch {
      // ignore storage errors
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `https://api.alquran.cloud/v1/surah/${surahNumber}/quran-uthmani`
      );
      if (!res.ok) throw new Error('تعذر جلب نص السورة');
      const json = await res.json();
      const fetchedAyahs: Ayah[] = json?.data?.ayahs || [];
      if (fetchedAyahs.length === 0) throw new Error('بيانات السورة فارغة');
      setAyahs(fetchedAyahs);
      try {
        localStorage.setItem(cacheKey, JSON.stringify(fetchedAyahs));
      } catch {
        // ignore quota limits
      }
    } catch {
      if (OFFLINE_SURAH_FALLBACK[surahNumber]) {
        setAyahs(OFFLINE_SURAH_FALLBACK[surahNumber]);
        setError('يتم عرض النص المحفوظ محلياً لعدم توفر الاتصال بالخادم حالياً.');
      } else {
        setAyahs([]);
        setError('تعذر تحميل آيات السورة في الوقت الحالي. يرجى التحقق من الاتصال وإعادة المحاولة.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSurahText(activeSurah.number);
  }, [activeSurah.number]);

  const handleCopyAyah = async (ayah: Ayah) => {
    const formatted = `${ayah.text} ﴿${toArabicDigits(ayah.numberInSurah)}﴾ [سورة ${activeSurah.name}]`;
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedAyah(ayah.numberInSurah);
      setTimeout(() => setCopiedAyah(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handlePrevSurah = () => {
    if (activeSurah.number > 1) {
      const prev = SURAHS.find((s) => s.number === activeSurah.number - 1);
      if (prev) onSelectSurah(prev);
    }
  };

  const handleNextSurah = () => {
    if (activeSurah.number < 114) {
      const next = SURAHS.find((s) => s.number === activeSurah.number + 1);
      if (next) onSelectSurah(next);
    }
  };

  const isBookmarked = bookmarkedSurahNumber === activeSurah.number;

  return (
    <section
      id="mushaf-reader"
      aria-labelledby="mushaf-reader-heading"
      className="py-16 md:py-20 bg-[#F2EDE4]/50 dark:bg-[#161411] border-b border-[#E2DACB] dark:border-[#2F2B24]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E2DACB] dark:border-[#2F2B24]">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#854D0E] dark:text-[#D97706] mb-2">
              ٠٢ · المصحف المقروء بالرسم العثماني
            </p>
            <h2
              id="mushaf-reader-heading"
              className="font-editorial text-3xl sm:text-4xl font-bold text-[#1C1917] dark:text-[#F5F2EB] headline-balance"
            >
              قراءة سورة {activeSurah.name}
            </h2>
            <p className="mt-2 text-sm text-[#575047] dark:text-[#CFC8BC]">
              السورة رقم {toArabicDigits(activeSurah.number)} · {activeSurah.revelationType} ·{' '}
              {toArabicDigits(activeSurah.ayahsCount)} آية
            </p>
          </div>

          {/* Reader Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="اختر السورة للقراءة"
              value={activeSurah.number}
              onChange={(e) => {
                const found = SURAHS.find((s) => s.number === Number(e.target.value));
                if (found) onSelectSurah(found);
              }}
              className="bg-white dark:bg-[#1B1915] border border-[#D6CEBE] dark:border-[#38332B] rounded-lg px-3 py-2 text-sm text-[#1C1917] dark:text-[#F5F2EB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
            >
              {SURAHS.map((s) => (
                <option key={s.number} value={s.number}>
                  {toArabicDigits(s.number)}. سورة {s.name}
                </option>
              ))}
            </select>

            <div className="inline-flex items-center border border-[#D6CEBE] dark:border-[#38332B] bg-white dark:bg-[#1B1915] rounded-lg">
              <button
                type="button"
                onClick={() => setFontSize((f) => Math.max(20, f - 2))}
                aria-label="تصغير خط المصحف"
                className="p-2.5 text-[#575047] dark:text-[#CFC8BC] hover:text-[#1C1917] dark:hover:text-white transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-2 text-xs font-num text-[#575047] dark:text-[#CFC8BC]">
                {toArabicDigits(fontSize)}
              </span>
              <button
                type="button"
                onClick={() => setFontSize((f) => Math.min(42, f + 2))}
                aria-label="تكبير خط المصحف"
                className="p-2.5 text-[#575047] dark:text-[#CFC8BC] hover:text-[#1C1917] dark:hover:text-white transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onBookmarkSurah(activeSurah.number)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium border transition-colors whitespace-nowrap shrink-0 ${
                isBookmarked
                  ? 'bg-[#854D0E] text-white border-[#854D0E]'
                  : 'bg-white dark:bg-[#1B1915] text-[#1C1917] dark:text-[#F5F2EB] border-[#D6CEBE] dark:border-[#38332B] hover:bg-[#EBE6DF] dark:hover:bg-[#26231D]'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
              <span>{isBookmarked ? 'محفوظة للمتابعة' : 'حفظ موضع القراءة'}</span>
            </button>

            <button
              type="button"
              onClick={() => onPlaySurah(activeSurah)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-[#14532D] hover:bg-[#166534] text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>استماع للسورة</span>
            </button>
          </div>
        </div>

        {/* Two-column editorial reading layout: 70% Mushaf Sheet / 30% Margin Illumination & Navigation */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 bg-[#FBF9F5] dark:bg-[#1B1915] border border-[#E2DACB] dark:border-[#2F2B24] rounded-xl p-6 sm:p-10">
            {/* Basmala */}
            {activeSurah.number !== 9 && activeSurah.number !== 1 && (
              <div className="text-center pb-6 mb-6 border-b border-[#E2DACB] dark:border-[#2F2B24]">
                <p className="font-quran text-2xl sm:text-3xl text-[#14532D] dark:text-[#22C55E]">
                  بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                </p>
              </div>
            )}

            {loading ? (
              <div className="py-16 text-center space-y-3">
                <div className="w-8 h-8 border-2 border-[#14532D] border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-sm text-[#575047] dark:text-[#CFC8BC]">
                  جارٍ تحميل آيات سورة {activeSurah.name} بالرسم العثماني...
                </p>
              </div>
            ) : error && ayahs.length === 0 ? (
              <div className="py-16 text-center space-y-4">
                <p className="text-sm text-[#854D0E] dark:text-[#D97706]">{error}</p>
                <button
                  type="button"
                  onClick={() => loadSurahText(activeSurah.number)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-[#14532D] text-white hover:bg-[#166534] transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>إعادة المحاولة</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {error && (
                  <p className="text-xs text-[#854D0E] dark:text-[#D97706] pb-2">{error}</p>
                )}
                <div className="divide-y divide-[#EDE7DC] dark:divide-[#2A2620]">
                  {ayahs.map((ayah) => (
                    <div
                      key={ayah.number}
                      className="py-4 flex items-start justify-between gap-4 group"
                    >
                      <p
                        style={{ fontSize: `${fontSize}px`, lineHeight: 2.05 }}
                        className="font-quran text-[#1C1917] dark:text-[#F5F2EB] flex-1"
                      >
                        {ayah.text}{' '}
                        <span className="text-[#854D0E] dark:text-[#D97706] text-[0.78em] font-editorial inline-block mx-1">
                          ﴿{toArabicDigits(ayah.numberInSurah)}﴾
                        </span>
                      </p>
                      <button
                        type="button"
                        onClick={() => handleCopyAyah(ayah)}
                        title="نسخ الآية"
                        aria-label={`نسخ الآية ${ayah.numberInSurah}`}
                        className="mt-2 p-2 rounded-md text-[#787066] hover:text-[#14532D] dark:hover:text-[#22C55E] hover:bg-[#F2EDE4] dark:hover:bg-[#26231D] transition-colors shrink-0"
                      >
                        {copiedAyah === ayah.numberInSurah ? (
                          <Check className="w-4 h-4 text-[#14532D] dark:text-[#22C55E]" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Surah Prev/Next Footer */}
            <div className="mt-8 pt-6 border-t border-[#E2DACB] dark:border-[#2F2B24] flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={handlePrevSurah}
                disabled={activeSurah.number <= 1}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-[#D6CEBE] dark:border-[#38332B] bg-white dark:bg-[#12110F] text-[#1C1917] dark:text-[#F5F2EB] disabled:opacity-40 hover:bg-[#F2EDE4] dark:hover:bg-[#26231D] transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
                <span>السورة السابقة</span>
              </button>

              <span className="text-xs font-num text-[#787066] dark:text-[#9C9386]">
                {toArabicDigits(activeSurah.number)} / {toArabicDigits(114)}
              </span>

              <button
                type="button"
                onClick={handleNextSurah}
                disabled={activeSurah.number >= 114}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-[#D6CEBE] dark:border-[#38332B] bg-white dark:bg-[#12110F] text-[#1C1917] dark:text-[#F5F2EB] disabled:opacity-40 hover:bg-[#F2EDE4] dark:hover:bg-[#26231D] transition-colors"
              >
                <span>السورة التالية</span>
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Margin Column: Manuscript Illumination & Quick Surahs */}
          <aside className="lg:col-span-4 space-y-6">
            <figure className="bg-[#FBF9F5] dark:bg-[#1B1915] border border-[#E2DACB] dark:border-[#2F2B24] rounded-xl overflow-hidden p-3">
              {!imgFailed ? (
                <img
                  src="/src/assets/images/arabic_calligraphy_manuscript_1796866240209.jpg"
                  alt="زخرفة هندسية إسلامية على ورق مخطوط عتيق"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full aspect-[4/3] object-cover rounded-lg"
                />
              ) : (
                <div className="w-full aspect-[4/3] rounded-lg bg-[#EBE6DF] dark:bg-[#26231D] flex items-center justify-center p-6 text-center">
                  <p className="font-editorial text-xl text-[#854D0E] dark:text-[#D97706]">
                    ﴿إِنَّا نَحْنُ نَزَّلْنَا الذِّكْرَ وَإِنَّا لَهُ لَحَافِظُونَ﴾
                  </p>
                </div>
              )}
              <figcaption className="mt-3 px-1 text-xs font-editorial italic text-[#575047] dark:text-[#CFC8BC]">
                مخطوطة زخرفية مستلهمة من فنون تذهيب المصاحف العربية الكلاسيكية.
              </figcaption>
            </figure>

            <div className="bg-[#FBF9F5] dark:bg-[#1B1915] border border-[#E2DACB] dark:border-[#2F2B24] rounded-xl p-5">
              <h3 className="font-editorial text-lg font-bold text-[#1C1917] dark:text-[#F5F2EB] mb-3">
                سور مختارة للقراءة السريعة
              </h3>
              <div className="divide-y divide-[#EDE7DC] dark:divide-[#2A2620]">
                {[1, 2, 18, 36, 55, 56, 67, 112].map((num) => {
                  const s = SURAHS.find((item) => item.number === num)!;
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => onSelectSurah(s)}
                      className="w-full py-2.5 flex items-center justify-between text-right hover:text-[#14532D] dark:hover:text-[#22C55E] transition-colors"
                    >
                      <span className="text-sm font-medium text-[#1C1917] dark:text-[#F5F2EB]">
                        سورة {s.name}
                      </span>
                      <span className="text-xs text-[#787066] dark:text-[#9C9386]">
                        {toArabicDigits(s.ayahsCount)} آية
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};
