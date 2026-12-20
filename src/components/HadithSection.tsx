import React, { useMemo, useState } from 'react';
import { Bookmark, Check, Copy, Search } from 'lucide-react';
import { HADITH_CATEGORIES, HADITHS } from '../data/hadiths';
import { toArabicDigits } from '../data/surahs';

interface HadithSectionProps {
  favoriteHadithIds: string[];
  onToggleFavoriteHadith: (id: string) => void;
}

export const HadithSection: React.FC<HadithSectionProps> = ({
  favoriteHadithIds,
  onToggleFavoriteHadith,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('الكل');
  const [query, setQuery] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredHadiths = useMemo(() => {
    const q = query.trim();
    return HADITHS.filter((h) => {
      if (selectedCategory === 'المفضلة') {
        if (!favoriteHadithIds.includes(h.id)) return false;
      } else if (selectedCategory !== 'الكل' && h.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        h.title.includes(q) ||
        h.text.includes(q) ||
        h.narrator.includes(q) ||
        h.benefit.includes(q)
      );
    });
  }, [selectedCategory, query, favoriteHadithIds]);

  const handleCopy = async (id: string, text: string, source: string) => {
    try {
      await navigator.clipboard.writeText(`${text}\n[${source}]`);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <section
      id="hadiths"
      aria-labelledby="hadiths-heading"
      className="py-16 md:py-20 bg-[#F2EDE4]/50 dark:bg-[#161411] border-b border-[#E2DACB] dark:border-[#2F2B24]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E2DACB] dark:border-[#2F2B24]">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#854D0E] dark:text-[#D97706] mb-2">
              ٠٤ · من جوامع الكلم النبوي
            </p>
            <h2
              id="hadiths-heading"
              className="font-editorial text-3xl sm:text-4xl font-bold text-[#1C1917] dark:text-[#F5F2EB] headline-balance"
            >
              الأحاديث النبوية الصحيحة
            </h2>
            <p className="mt-2 text-base text-[#575047] dark:text-[#CFC8BC] max-w-2xl leading-relaxed">
              مختارات موثقة من الصحيحين والسنن مرتبة موضوعياً مع الراوي والمصدر والفائدة التربوية لكل حديث.
            </p>
          </div>
          <p className="text-sm text-[#575047] dark:text-[#CFC8BC] shrink-0">
            <span className="font-num font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
              {toArabicDigits(filteredHadiths.length)}
            </span>{' '}
            حديثاً معروضاً
          </p>
        </div>

        {/* Search & Category Tabs */}
        <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div
            className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EBE6DF] dark:bg-[#1B1915] rounded-lg"
            role="group"
            aria-label="تصفية الأحاديث حسب الموضوع"
          >
            {['الكل', 'المفضلة', ...HADITH_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-white dark:bg-[#2A2620] text-[#1C1917] dark:text-[#F5F2EB] shadow-xs'
                    : 'text-[#575047] dark:text-[#CFC8BC] hover:text-[#1C1917] dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-80">
            <Search
              className="w-4 h-4 text-[#787066] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث في متن الحديث أو الراوي..."
              aria-label="ابحث في الأحاديث"
              className="w-full pr-10 pl-3 py-2.5 bg-white dark:bg-[#1B1915] border border-[#E2DACB] dark:border-[#2F2B24] rounded-lg text-sm text-[#1C1917] dark:text-[#F5F2EB] placeholder:text-[#787066] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
            />
          </div>
        </div>

        {/* Hadith Editorial Cards */}
        {filteredHadiths.length === 0 ? (
          <div className="mt-10 py-14 text-center bg-white dark:bg-[#1B1915] border border-[#E2DACB] dark:border-[#2F2B24] rounded-xl">
            <p className="text-sm text-[#787066] dark:text-[#9C9386]">
              لا توجد أحاديث مطابقة لخيار التصفية الحالي.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredHadiths.map((hadith) => {
              const isSaved = favoriteHadithIds.includes(hadith.id);
              const isCopied = copiedId === hadith.id;
              return (
                <article
                  key={hadith.id}
                  className="bg-[#FBF9F5] dark:bg-[#1B1915] border border-[#E2DACB] dark:border-[#2F2B24] rounded-xl p-6 flex flex-col justify-between gap-5"
                >
                  <div>
                    <h3 className="font-editorial text-2xl font-bold text-[#1C1917] dark:text-[#F5F2EB]">
                      {hadith.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#787066] dark:text-[#9C9386]">
                      {hadith.category} · {hadith.narrator} · {hadith.source}
                    </p>

                    <p className="mt-4 font-editorial text-xl leading-[1.9] text-[#1C1917] dark:text-[#F5F2EB]">
                      {hadith.text}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#EDE7DC] dark:border-[#2A2620] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <p className="text-sm text-[#575047] dark:text-[#CFC8BC] leading-relaxed">
                      <strong className="font-semibold text-[#14532D] dark:text-[#22C55E]">
                        الفائدة:
                      </strong>{' '}
                      {hadith.benefit}
                    </p>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopy(hadith.id, hadith.text, hadith.source)}
                        aria-label={`نسخ حديث ${hadith.title}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#D6CEBE] dark:border-[#38332B] bg-white dark:bg-[#12110F] text-[#575047] dark:text-[#CFC8BC] hover:text-[#1C1917] dark:hover:text-white transition-colors"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#14532D] dark:text-[#22C55E]" />
                            <span>تم النسخ</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>نسخ</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleFavoriteHadith(hadith.id)}
                        aria-label={`حفظ حديث ${hadith.title}`}
                        className={`p-2 rounded-lg border transition-colors ${
                          isSaved
                            ? 'bg-[#854D0E] text-white border-[#854D0E]'
                            : 'bg-white dark:bg-[#12110F] text-[#575047] dark:text-[#CFC8BC] border-[#D6CEBE] dark:border-[#38332B] hover:text-[#854D0E]'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
