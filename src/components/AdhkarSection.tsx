import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import {
  ADHKAR,
  ADHKAR_CATEGORIES,
  TASBEEH_PHRASES,
} from '../data/adhkar';
import { toArabicDigits } from '../data/surahs';
import { DhikrItem } from '../types';

export const AdhkarSection: React.FC = () => {
  const [selectedCategory, setSelectedCategory] =
    useState<DhikrItem['category']>('أذكار الصباح');
  const [counts, setCounts] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem('dhikr_adhkar_counts');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Digital Tasbeeh state
  const [tasbeehPhrase, setTasbeehPhrase] = useState<string>(TASBEEH_PHRASES[0]);
  const [tasbeehCount, setTasbeehCount] = useState<number>(0);
  const [totalTasbeeh, setTotalTasbeeh] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('dhikr_total_tasbeeh') || 0);
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('dhikr_adhkar_counts', JSON.stringify(counts));
    } catch {
      // ignore storage errors
    }
  }, [counts]);

  useEffect(() => {
    try {
      localStorage.setItem('dhikr_total_tasbeeh', String(totalTasbeeh));
    } catch {
      // ignore storage errors
    }
  }, [totalTasbeeh]);

  const categoryItems = useMemo(
    () => ADHKAR.filter((item) => item.category === selectedCategory),
    [selectedCategory]
  );

  const completedInCategory = useMemo(
    () =>
      categoryItems.filter((item) => (counts[item.id] || 0) >= item.targetCount)
        .length,
    [categoryItems, counts]
  );

  const handleIncrementDhikr = (item: DhikrItem) => {
    setCounts((prev) => {
      const current = prev[item.id] || 0;
      if (current >= item.targetCount) return prev;
      return { ...prev, [item.id]: current + 1 };
    });
  };

  const handleResetDhikr = (id: string) => {
    setCounts((prev) => ({ ...prev, [id]: 0 }));
  };

  const handleResetCategory = () => {
    setCounts((prev) => {
      const next = { ...prev };
      categoryItems.forEach((item) => {
        next[item.id] = 0;
      });
      return next;
    });
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleTasbeehTap = () => {
    setTasbeehCount((c) => c + 1);
    setTotalTasbeeh((t) => t + 1);
  };

  return (
    <section
      id="adhkar"
      aria-labelledby="adhkar-heading"
      className="py-16 md:py-20 border-b border-[#E2DACB] dark:border-[#2F2B24]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E2DACB] dark:border-[#2F2B24]">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#854D0E] dark:text-[#D97706] mb-2">
              ٠٥ · حصن المسلم والمسبحة الإلكترونية
            </p>
            <h2
              id="adhkar-heading"
              className="font-editorial text-3xl sm:text-4xl font-bold text-[#1C1917] dark:text-[#F5F2EB] headline-balance"
            >
              الأذكار اليومية والأدعية المأثورة
            </h2>
            <p className="mt-2 text-base text-[#575047] dark:text-[#CFC8BC] max-w-2xl leading-relaxed">
              أذكار الصباح والمساء وما بعد الصلاة والنوم مع عداد تفاعلي لكل ذكر ومسبحة إلكترونية تحفظ تسبيحك.
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetCategory}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-[#D6CEBE] dark:border-[#38332B] bg-white dark:bg-[#1B1915] text-[#575047] dark:text-[#CFC8BC] hover:text-[#1C1917] dark:hover:text-white transition-colors self-start md:self-auto whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            <span>إعادة ضبط عداد {selectedCategory}</span>
          </button>
        </div>

        {/* Interactive Tasbeeh Strip */}
        <div className="mt-8 bg-[#F2EDE4] dark:bg-[#1B1915] border border-[#E2DACB] dark:border-[#2F2B24] rounded-xl p-6 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="w-full lg:w-auto flex-1">
            <p className="text-xs text-[#854D0E] dark:text-[#D97706] font-medium mb-1">
              المسبحة الإلكترونية
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <select
                aria-label="اختر صيغة التسبيح"
                value={tasbeehPhrase}
                onChange={(e) => {
                  setTasbeehPhrase(e.target.value);
                  setTasbeehCount(0);
                }}
                className="bg-white dark:bg-[#12110F] border border-[#D6CEBE] dark:border-[#38332B] rounded-lg px-3.5 py-2 font-editorial text-lg font-bold text-[#1C1917] dark:text-[#F5F2EB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
              >
                {TASBEEH_PHRASES.map((phrase) => (
                  <option key={phrase} value={phrase}>
                    {phrase}
                  </option>
                ))}
              </select>
              <span className="text-sm text-[#575047] dark:text-[#CFC8BC]">
                إجمالي التسبيحات المحفوظة:{' '}
                <strong className="font-num text-[#1C1917] dark:text-[#F5F2EB]">
                  {totalTasbeeh.toLocaleString('en-US')}
                </strong>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="text-center px-4">
              <p className="text-xs text-[#787066] dark:text-[#9C9386]">الدورة الحالية</p>
              <p className="font-num text-3xl font-bold text-[#14532D] dark:text-[#22C55E]">
                {toArabicDigits(tasbeehCount)}
              </p>
            </div>

            <button
              type="button"
              onClick={handleTasbeehTap}
              className="px-6 py-3.5 rounded-xl bg-[#14532D] hover:bg-[#166534] active:scale-[0.98] text-white font-bold text-base transition-all whitespace-nowrap shrink-0"
            >
              سبّح ({toArabicDigits(tasbeehCount % 33 || (tasbeehCount > 0 ? 33 : 0))} / ٣٣)
            </button>

            <button
              type="button"
              onClick={() => setTasbeehCount(0)}
              aria-label="تصفير الدورة الحالية"
              title="تصفير الدورة الحالية"
              className="p-3 rounded-xl border border-[#D6CEBE] dark:border-[#38332B] bg-white dark:bg-[#12110F] text-[#575047] dark:text-[#CFC8BC] hover:text-[#1C1917] dark:hover:text-white transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Category Filter Bar */}
        <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div
            className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F2EDE4] dark:bg-[#1B1915] rounded-lg"
            role="group"
            aria-label="أقسام الأذكار"
          >
            {ADHKAR_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === category
                    ? 'bg-white dark:bg-[#2A2620] text-[#1C1917] dark:text-[#F5F2EB] shadow-xs'
                    : 'text-[#575047] dark:text-[#CFC8BC] hover:text-[#1C1917] dark:hover:text-white'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <p className="text-sm text-[#575047] dark:text-[#CFC8BC]">
            أُنجز{' '}
            <span className="font-num font-semibold text-[#14532D] dark:text-[#22C55E]">
              {toArabicDigits(completedInCategory)} / {toArabicDigits(categoryItems.length)}
            </span>{' '}
            من {selectedCategory}
          </p>
        </div>

        {/* Adhkar Cards Grid */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {categoryItems.map((item) => {
            const count = counts[item.id] || 0;
            const isCompleted = count >= item.targetCount;
            const remaining = Math.max(0, item.targetCount - count);
            const progressPct = Math.min(100, Math.round((count / item.targetCount) * 100));

            return (
              <div
                key={item.id}
                className={`rounded-xl border p-6 flex flex-col justify-between gap-5 transition-colors ${
                  isCompleted
                    ? 'bg-[#F2EDE4] dark:bg-[#1D241E] border-[#14532D]/40 dark:border-[#22C55E]/40'
                    : 'bg-white dark:bg-[#1B1915] border-[#E2DACB] dark:border-[#2F2B24]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <span className="text-xs text-[#787066] dark:text-[#9C9386]">
                      {item.reference}
                    </span>
                    <span className="text-xs font-num text-[#854D0E] dark:text-[#D97706]">
                      التكرار المطلوب: {toArabicDigits(item.targetCount)}
                    </span>
                  </div>

                  <p className="font-editorial text-xl leading-[1.9] text-[#1C1917] dark:text-[#F5F2EB]">
                    {item.text}
                  </p>

                  {item.virtue && (
                    <p className="mt-3 text-xs text-[#575047] dark:text-[#CFC8BC]">
                      {item.virtue}
                    </p>
                  )}
                </div>

                <div className="space-y-3 pt-4 border-t border-[#EDE7DC] dark:border-[#2A2620]">
                  {/* Hairline Progress Track */}
                  <div className="w-full h-1.5 rounded-full bg-[#E2DACB] dark:bg-[#2F2B24] overflow-hidden">
                    <div
                      className="h-full bg-[#14532D] dark:bg-[#22C55E] transition-all duration-200"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => handleIncrementDhikr(item)}
                      disabled={isCompleted}
                      className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors ${
                        isCompleted
                          ? 'bg-[#14532D]/15 dark:bg-[#22C55E]/20 text-[#14532D] dark:text-[#22C55E] cursor-default'
                          : 'bg-[#14532D] hover:bg-[#166534] text-white active:scale-[0.99]'
                      }`}
                    >
                      {isCompleted ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>اكتمل الذكر</span>
                        </>
                      ) : (
                        <span>
                          تسبيح (المتبقي {toArabicDigits(remaining)})
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopy(item.id, item.text)}
                      aria-label="نسخ الذكر"
                      className="p-2.5 rounded-lg border border-[#D6CEBE] dark:border-[#38332B] bg-[#FBF9F5] dark:bg-[#12110F] text-[#575047] dark:text-[#CFC8BC] hover:text-[#1C1917] dark:hover:text-white transition-colors"
                    >
                      {copiedId === item.id ? (
                        <Check className="w-4 h-4 text-[#14532D] dark:text-[#22C55E]" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleResetDhikr(item.id)}
                      aria-label="إعادة ضبط الذكر"
                      className="p-2.5 rounded-lg border border-[#D6CEBE] dark:border-[#38332B] bg-[#FBF9F5] dark:bg-[#12110F] text-[#575047] dark:text-[#CFC8BC] hover:text-[#1C1917] dark:hover:text-white transition-colors"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
