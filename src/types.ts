export interface SurahMeta {
  number: number;
  name: string;
  englishName: string;
  ayahsCount: number;
  revelationType: 'مكية' | 'مدنية';
}

export interface Ayah {
  number: number;
  numberInSurah: number;
  text: string;
  juz: number;
  page: number;
  sajda?: boolean | { id: number; recommended: boolean; obligatory: boolean };
}

export interface SurahDetail extends SurahMeta {
  ayahs: Ayah[];
}

export interface MoshafInfo {
  id: number;
  name: string;
  rewaya_id: number;
  server: string;
  surah_total: number;
  surah_list: string;
}

export interface Reciter {
  id: number;
  name: string;
  letter: string;
  moshaf: MoshafInfo[];
}

export interface HadithItem {
  id: string;
  category:
    | 'العقيدة والإخلاص'
    | 'الأخلاق والآداب'
    | 'فضل الذكر والدعاء'
    | 'القرآن والعلم'
    | 'البر والصدقة';
  title: string;
  text: string;
  narrator: string;
  source: string;
  benefit: string;
}

export interface DhikrItem {
  id: string;
  category:
    | 'أذكار الصباح'
    | 'أذكار المساء'
    | 'أذكار بعد الصلاة'
    | 'أذكار النوم'
    | 'أذكار اليوم والليلة'
    | 'أدعية جامعة';
  text: string;
  reference: string;
  targetCount: number;
  virtue?: string;
}

export interface CityPreset {
  id: string;
  nameAr: string;
  countryAr: string;
  lat: number;
  lng: number;
}

export interface PrayerTimings {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
  hijriDate?: string;
  gregorianDate?: string;
}
