import React, { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Compass,
  Mail,
  Menu,
  Moon,
  Play,
  Sun,
  X,
} from 'lucide-react';
import { AdhkarSection } from './components/AdhkarSection';
import { AudioPlayerBar } from './components/AudioPlayerBar';
import { HadithSection } from './components/HadithSection';
import { MushafReaderSection } from './components/MushafReaderSection';
import { QiblaPrayerSection } from './components/QiblaPrayerSection';
import { QuranAudioSection } from './components/QuranAudioSection';
import { FALLBACK_RECITERS } from './data/recitersFallback';
import { padSurahNumber, SURAHS, toArabicDigits } from './data/surahs';
import { MoshafInfo, Reciter, SurahMeta } from './types';

export default function App() {
  // Light / Dark Theme
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('dhikr_theme') === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('dhikr_theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  // Mobile Menu Drawer
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  // Reciters Directory State (Live fetch from mp3quran.net + curated fallback)
  const [reciters, setReciters] = useState<Reciter[]>(FALLBACK_RECITERS);
  const [isLoadingReciters, setIsLoadingReciters] = useState<boolean>(true);
  const [recitersError, setRecitersError] = useState<string | null>(null);

  const [selectedReciter, setSelectedReciter] = useState<Reciter>(FALLBACK_RECITERS[0]);
  const [selectedMoshaf, setSelectedMoshaf] = useState<MoshafInfo>(
    FALLBACK_RECITERS[0].moshaf[0]
  );

  // Active Surahs (Reading & Playing)
  const [readingSurah, setReadingSurah] = useState<SurahMeta>(SURAHS[0]);
  const [playingSurah, setPlayingSurah] = useState<SurahMeta>(SURAHS[0]);

  // Favorites & Bookmark Persistence
  const [favoriteReciterIds, setFavoriteReciterIds] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem('dhikr_fav_reciters');
      return saved ? JSON.parse(saved) : [123, 51, 102];
    } catch {
      return [123, 51, 102];
    }
  });

  const [favoriteHadithIds, setFavoriteHadithIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('dhikr_fav_hadiths');
      return saved ? JSON.parse(saved) : ['h-1', 'h-10'];
    } catch {
      return ['h-1', 'h-10'];
    }
  });

  const [bookmarkedSurahNumber, setBookmarkedSurahNumber] = useState<number | null>(() => {
    try {
      const val = localStorage.getItem('dhikr_bookmark_surah');
      return val ? Number(val) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('dhikr_fav_reciters', JSON.stringify(favoriteReciterIds));
    } catch {
      // ignore
    }
  }, [favoriteReciterIds]);

  useEffect(() => {
    try {
      localStorage.setItem('dhikr_fav_hadiths', JSON.stringify(favoriteHadithIds));
    } catch {
      // ignore
    }
  }, [favoriteHadithIds]);

  // Fetch complete list of Arab reciters from mp3quran.net v3 API
  useEffect(() => {
    let cancelled = false;
    const loadAllReciters = async () => {
      setIsLoadingReciters(true);
      try {
        const res = await fetch('https://www.mp3quran.net/api/v3/reciters?language=ar');
        if (!res.ok) throw new Error('تعذر جلب القائمة الكاملة للقراء');
        const json = await res.json();
        const apiList: Reciter[] = Array.isArray(json?.reciters) ? json.reciters : [];
        const validReciters = apiList.filter(
          (r) =>
            r.name &&
            Array.isArray(r.moshaf) &&
            r.moshaf.some((m) => m.server && m.surah_total > 0)
        );
        if (!cancelled && validReciters.length > 0) {
          // Put well-known popular reciters at top or preserve clean Arabic alphabetical order
          validReciters.sort((a, b) => a.name.localeCompare(b.name, 'ar'));
          setReciters(validReciters);
          setRecitersError(null);
        }
      } catch {
        if (!cancelled) {
          setRecitersError('تم عرض قائمة القراء المختارة لعدم استقرار الاتصال بالخادم.');
        }
      } finally {
        if (!cancelled) setIsLoadingReciters(false);
      }
    };
    loadAllReciters();
    return () => {
      cancelled = true;
    };
  }, []);

  // Audio Player State
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isRepeat, setIsRepeat] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [hasInteractedWithAudio, setHasInteractedWithAudio] = useState(false);

  const buildAudioUrl = (moshaf: MoshafInfo, surahNum: number) => {
    const base = moshaf.server.endsWith('/') ? moshaf.server : `${moshaf.server}/`;
    return `${base}${padSurahNumber(surahNum)}.mp3`;
  };

  const startPlayback = (surah: SurahMeta, moshafOverride?: MoshafInfo) => {
    const activeMoshaf = moshafOverride || selectedMoshaf;
    const url = buildAudioUrl(activeMoshaf, surah.number);
    const audio = audioRef.current;
    if (!audio) return;

    setHasInteractedWithAudio(true);
    setPlayingSurah(surah);
    setAudioError(null);

    if (audio.src !== url) {
      audio.src = url;
      audio.load();
    }
    audio.playbackRate = playbackRate;
    setIsLoadingAudio(true);
    audio
      .play()
      .then(() => {
        setIsPlaying(true);
        setIsLoadingAudio(false);
      })
      .catch(() => {
        setIsPlaying(false);
        setIsLoadingAudio(false);
        setAudioError('تعذر تشغيل التلاوة من الخادم لهذا القارئ.');
      });
  };

  const handlePlaySurahClick = (surah: SurahMeta) => {
    if (playingSurah.number === surah.number && hasInteractedWithAudio) {
      handleTogglePlay();
    } else {
      startPlayback(surah);
    }
  };

  const handleTogglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!hasInteractedWithAudio || !audio.src) {
      startPlayback(playingSurah);
      return;
    }
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          setAudioError(null);
        })
        .catch(() => {
          setAudioError('تعذر استئناف التشغيل.');
        });
    }
  };

  const handleSelectReciter = (reciter: Reciter) => {
    const firstMoshaf =
      reciter.moshaf.find((m) => m.surah_total === 114) || reciter.moshaf[0];
    setSelectedReciter(reciter);
    if (firstMoshaf) {
      setSelectedMoshaf(firstMoshaf);
      if (isPlaying || hasInteractedWithAudio) {
        startPlayback(playingSurah, firstMoshaf);
      }
    }
  };

  const handleSelectMoshaf = (moshaf: MoshafInfo) => {
    setSelectedMoshaf(moshaf);
    if (isPlaying || hasInteractedWithAudio) {
      startPlayback(playingSurah, moshaf);
    }
  };

  const handleReadSurah = (surah: SurahMeta) => {
    setReadingSurah(surah);
    const el = document.getElementById('mushaf-reader');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handlePrevSurahAudio = () => {
    if (playingSurah.number > 1) {
      const prev = SURAHS.find((s) => s.number === playingSurah.number - 1);
      if (prev) startPlayback(prev);
    }
  };

  const handleNextSurahAudio = () => {
    if (playingSurah.number < 114) {
      const next = SURAHS.find((s) => s.number === playingSurah.number + 1);
      if (next) startPlayback(next);
    }
  };

  const handleSeek = (time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const handleCycleRate = () => {
    const rates = [1, 1.25, 1.5, 0.75];
    const nextRate = rates[(rates.indexOf(playbackRate) + 1) % rates.length];
    setPlaybackRate(nextRate);
    if (audioRef.current) audioRef.current.playbackRate = nextRate;
  };

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    if (audioRef.current) audioRef.current.muted = next;
  };

  const toggleFavoriteReciter = (id: number) => {
    setFavoriteReciterIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleFavoriteHadith = (id: string) => {
    setFavoriteHadithIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBookmarkSurah = (surahNumber: number) => {
    setBookmarkedSurahNumber(surahNumber);
    try {
      localStorage.setItem('dhikr_bookmark_surah', String(surahNumber));
    } catch {
      // ignore
    }
  };

  const bookmarkedSurah = bookmarkedSurahNumber
    ? SURAHS.find((s) => s.number === bookmarkedSurahNumber)
    : null;

  const navLinks = [
    { href: '#quran-audio', label: 'القرآن والقراء' },
    { href: '#mushaf-reader', label: 'المصحف المقروء' },
    { href: '#qibla-compass', label: 'بوصلة القبلة' },
    { href: '#hadiths', label: 'الأحاديث' },
    { href: '#adhkar', label: 'الأذكار' },
  ];

  return (
    <div className="min-h-screen bg-[#FBF9F5] dark:bg-[#12110F] text-[#1C1917] dark:text-[#F5F2EB] transition-colors duration-200">
      {/* Hidden Real Audio Element */}
      <audio
        ref={audioRef}
        preload="none"
        loop={isRepeat}
        onTimeUpdate={() => {
          if (audioRef.current) setCurrentTime(audioRef.current.currentTime);
        }}
        onLoadedMetadata={() => {
          if (audioRef.current) {
            setDuration(audioRef.current.duration);
            setIsLoadingAudio(false);
          }
        }}
        onEnded={() => {
          if (!isRepeat) {
            if (playingSurah.number < 114) {
              handleNextSurahAudio();
            } else {
              setIsPlaying(false);
            }
          }
        }}
        onError={() => {
          setIsPlaying(false);
          setIsLoadingAudio(false);
          setAudioError('ملف السورة غير متوفر حالياً لدى هذا القارئ.');
        }}
      />

      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#FBF9F5]/95 dark:bg-[#12110F]/95 backdrop-blur-md border-b border-[#E2DACB] dark:border-[#2F2B24]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-Element Brand Wordmark */}
          <a
            href="#"
            className="font-editorial text-2xl font-bold tracking-tight text-[#1C1917] dark:text-[#F5F2EB] whitespace-nowrap shrink-0"
          >
            الذَكر العربي
          </a>

          {/* Zone 2: 5 Concise Single-Line Nav Links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#575047] dark:text-[#CFC8BC]"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-[#14532D] dark:hover:text-[#22C55E] hover:underline underline-offset-8 transition-colors whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                startPlayback(playingSurah);
                const el = document.getElementById('quran-audio');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-[#14532D] hover:bg-[#166534] text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>استمع الآن</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
              className="md:hidden p-2 rounded-lg border border-[#E2DACB] dark:border-[#2F2B24] text-[#1C1917] dark:text-[#F5F2EB]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E2DACB] dark:border-[#2F2B24] bg-[#FBF9F5] dark:bg-[#12110F] px-4 py-4 space-y-2">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2.5 px-3 rounded-lg text-sm font-medium text-[#1C1917] dark:text-[#F5F2EB] hover:bg-[#F2EDE4] dark:hover:bg-[#1B1915]"
              >
                {link.label}
              </a>
            ))}
          </div>
        )}
      </header>

      <main>
        {/* Institutional Hero Section */}
        <section className="py-12 md:py-16 border-b border-[#E2DACB] dark:border-[#2F2B24]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              {/* Hero Editorial Copy */}
              <div className="lg:col-span-6 flex flex-col justify-between gap-8">
                <div>
                  <p className="text-xs font-medium tracking-wide text-[#854D0E] dark:text-[#D97706] mb-3">
                    تحت رعاية مجموعة EMH · إعداد وتطوير إياد هشام
                  </p>
                  <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-bold text-[#1C1917] dark:text-[#F5F2EB] leading-[1.2] headline-balance">
                    الذَكر العربي — واحة القرآن والسنة والقبلة
                  </h1>
                  <p className="mt-5 text-base sm:text-lg text-[#575047] dark:text-[#CFC8BC] leading-relaxed max-w-xl">
                    منصة إسلامية متكاملة تجمع بين تلاوات القرآن الكريم كاملةً بأصوات أشهر القراء العرب، والمصحف المقروء، وبوصلة القبلة ومواقيت الصلاة، ومكتبة الأحاديث الصحيحة، والأذكار اليومية.
                  </p>
                </div>

                {/* Primary Hero Actions + Workspace Utilities */}
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href="#quran-audio"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm sm:text-base font-medium bg-[#14532D] hover:bg-[#166534] text-white transition-colors whitespace-nowrap shrink-0"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>تصفح السور والقراء</span>
                    </a>

                    <a
                      href="#qibla-compass"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm sm:text-base font-medium border border-[#D6CEBE] dark:border-[#38332B] bg-white dark:bg-[#1B1915] text-[#1C1917] dark:text-[#F5F2EB] hover:bg-[#F2EDE4] dark:hover:bg-[#26231D] transition-colors whitespace-nowrap shrink-0"
                    >
                      <Compass className="w-4 h-4 text-[#854D0E] dark:text-[#D97706]" />
                      <span>بوصلة القبلة</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => setIsDark((d) => !d)}
                      aria-label={isDark ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الليلي'}
                      className="inline-flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium border border-[#D6CEBE] dark:border-[#38332B] bg-[#F2EDE4] dark:bg-[#1B1915] text-[#1C1917] dark:text-[#F5F2EB] hover:bg-[#EBE6DF] dark:hover:bg-[#26231D] transition-colors whitespace-nowrap shrink-0"
                    >
                      {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                      <span>{isDark ? 'الوضع النهاري' : 'الوضع الليلي'}</span>
                    </button>
                  </div>

                  {bookmarkedSurah && (
                    <div className="pt-4 border-t border-[#E2DACB] dark:border-[#2F2B24] flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2 text-sm text-[#575047] dark:text-[#CFC8BC]">
                        <Bookmark className="w-4 h-4 text-[#854D0E] dark:text-[#D97706]" />
                        <span>
                          آخر موضع قراءة محفوظ:{' '}
                          <strong className="text-[#1C1917] dark:text-[#F5F2EB]">
                            سورة {bookmarkedSurah.name}
                          </strong>
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleReadSurah(bookmarkedSurah)}
                        className="text-sm font-medium text-[#14532D] dark:text-[#22C55E] hover:underline whitespace-nowrap shrink-0"
                      >
                        متابعة القراءة
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Hero Visual Frame */}
              <div className="lg:col-span-6">
                <figure className="h-full bg-white dark:bg-[#1B1915] border border-[#E2DACB] dark:border-[#2F2B24] rounded-xl p-3 flex flex-col">
                  {!heroImgFailed ? (
                    <img
                      src="/src/assets/images/hero_mushaf_sanctuary_1796866239532.jpg"
                      alt="مصحف مفتوح على رحل خشبي داخل صحن مسجد مضاء بأشعة الصباح"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full h-72 sm:h-80 lg:h-full lg:min-h-[360px] object-cover rounded-lg"
                    />
                  ) : (
                    <div className="w-full h-72 sm:h-80 lg:h-full lg:min-h-[360px] rounded-lg bg-[#EBE6DF] dark:bg-[#26231D] flex items-center justify-center p-8 text-center">
                      <p className="font-editorial text-2xl text-[#14532D] dark:text-[#22C55E]">
                        ﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾
                      </p>
                    </div>
                  )}
                </figure>
              </div>
            </div>

            {/* Full-Width 4-Column Operational Utility Strip */}
            <div className="mt-10 pt-8 border-t border-[#E2DACB] dark:border-[#2F2B24] grid grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <p className="font-num text-2xl font-bold text-[#1C1917] dark:text-[#F5F2EB]">
                  {toArabicDigits(114)}
                </p>
                <p className="text-sm text-[#575047] dark:text-[#CFC8BC] mt-1">
                  سورة قرآنية كاملة للنص والتلاوة
                </p>
              </div>
              <div>
                <p className="font-num text-2xl font-bold text-[#1C1917] dark:text-[#F5F2EB]">
                  {toArabicDigits(reciters.length)}+
                </p>
                <p className="text-sm text-[#575047] dark:text-[#CFC8BC] mt-1">
                  قارئ عربي بمختلف الروايات
                </p>
              </div>
              <div>
                <p className="font-num text-2xl font-bold text-[#1C1917] dark:text-[#F5F2EB]">
                  ٣٦٠°
                </p>
                <p className="text-sm text-[#575047] dark:text-[#CFC8BC] mt-1">
                  بوصلة قبلة فلكية ومواقيت الصلاة
                </p>
              </div>
              <div>
                <p className="font-num text-2xl font-bold text-[#1C1917] dark:text-[#F5F2EB]">
                  أذكار وأحاديث
                </p>
                <p className="text-sm text-[#575047] dark:text-[#CFC8BC] mt-1">
                  مأثورات صحيحة مع عداد تسبيح يومي
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 1: Complete Quran & Arab Reciters Audio */}
        <QuranAudioSection
          reciters={reciters}
          isLoadingReciters={isLoadingReciters}
          recitersError={recitersError}
          selectedReciter={selectedReciter}
          selectedMoshaf={selectedMoshaf}
          onSelectReciter={handleSelectReciter}
          onSelectMoshaf={handleSelectMoshaf}
          currentSurah={playingSurah}
          isPlaying={isPlaying}
          onPlaySurah={handlePlaySurahClick}
          onReadSurah={handleReadSurah}
          favoriteReciterIds={favoriteReciterIds}
          onToggleFavoriteReciter={toggleFavoriteReciter}
        />

        {/* Section 2: Full Mushaf Uthmani Reader */}
        <MushafReaderSection
          activeSurah={readingSurah}
          onSelectSurah={setReadingSurah}
          onPlaySurah={handlePlaySurahClick}
          bookmarkedSurahNumber={bookmarkedSurahNumber}
          onBookmarkSurah={handleBookmarkSurah}
        />

        {/* Section 3: Qibla Compass & Prayer Times */}
        <QiblaPrayerSection />

        {/* Section 4: Authentic Hadiths Library */}
        <HadithSection
          favoriteHadithIds={favoriteHadithIds}
          onToggleFavoriteHadith={toggleFavoriteHadith}
        />

        {/* Section 5: Complete Adhkar & Digital Tasbeeh */}
        <AdhkarSection />
      </main>

      {/* Institutional Footer */}
      <footer
        className={`bg-[#F2EDE4] dark:bg-[#161411] border-t border-[#E2DACB] dark:border-[#2F2B24] py-12 ${
          hasInteractedWithAudio ? 'pb-28' : 'pb-12'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-8 border-b border-[#D6CEBE] dark:border-[#2F2B24]">
            <div>
              <h2 className="font-editorial text-2xl font-bold text-[#1C1917] dark:text-[#F5F2EB]">
                الذَكر العربي
              </h2>
              <p className="mt-1 text-sm text-[#575047] dark:text-[#CFC8BC]">
                منصة قرآنية ودعوية شاملة تحت رعاية <strong className="font-semibold">مجموعة EMH</strong>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-sm text-[#575047] dark:text-[#CFC8BC]">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="hover:text-[#14532D] dark:hover:text-[#22C55E] transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#787066] dark:text-[#9C9386]">
            <p>
              إعداد وتطوير: <strong className="text-[#1C1917] dark:text-[#F5F2EB]">إياد هشام (Eyad Hesham / eyadhesham)</strong> · جميع الحقوق محفوظة لمجموعة EMH © {toArabicDigits(new Date().getFullYear())}
            </p>
            <a
              href="mailto:eyadh6636@gmail.com"
              className="inline-flex items-center gap-1.5 text-[#14532D] dark:text-[#22C55E] hover:underline font-num"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>eyadh6636@gmail.com</span>
            </a>
          </div>
        </div>
      </footer>

      {/* Persistent Compact Audio Player Bar (activates once user starts playback) */}
      {hasInteractedWithAudio && (
        <AudioPlayerBar
          surah={playingSurah}
          reciter={selectedReciter}
          moshaf={selectedMoshaf}
          isPlaying={isPlaying}
          isLoadingAudio={isLoadingAudio}
          audioError={audioError}
          currentTime={currentTime}
          duration={duration}
          playbackRate={playbackRate}
          isRepeat={isRepeat}
          isMuted={isMuted}
          onTogglePlay={handleTogglePlay}
          onPrevSurah={handlePrevSurahAudio}
          onNextSurah={handleNextSurahAudio}
          onSeek={handleSeek}
          onCycleRate={handleCycleRate}
          onToggleRepeat={() => setIsRepeat((r) => !r)}
          onToggleMute={handleToggleMute}
        />
      )}
    </div>
  );
}
