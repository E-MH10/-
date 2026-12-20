import { Reciter } from '../types';

const FULL_SURAH_LIST = Array.from({ length: 114 }, (_, i) => i + 1).join(',');

export const FALLBACK_RECITERS: Reciter[] = [
  {
    id: 123,
    name: 'مشاري راشد العفاسي',
    letter: 'م',
    moshaf: [
      {
        id: 12301,
        name: 'حفص عن عاصم - مرتل',
        rewaya_id: 1,
        server: 'https://server8.mp3quran.net/afs/',
        surah_total: 114,
        surah_list: FULL_SURAH_LIST,
      },
    ],
  },
  {
    id: 51,
    name: 'عبد الباسط عبد الصمد',
    letter: 'ع',
    moshaf: [
      {
        id: 5101,
        name: 'حفص عن عاصم - مرتل',
        rewaya_id: 1,
        server: 'https://server7.mp3quran.net/basit/',
        surah_total: 114,
        surah_list: FULL_SURAH_LIST,
      },
      {
        id: 5102,
        name: 'حفص عن عاصم - مجود',
        rewaya_id: 1,
        server: 'https://server7.mp3quran.net/basit/Almusshaf-Al-Mojawwad/',
        surah_total: 114,
        surah_list: FULL_SURAH_LIST,
      },
    ],
  },
  {
    id: 102,
    name: 'ماهر المعيقلي',
    letter: 'م',
    moshaf: [
      {
        id: 10201,
        name: 'حفص عن عاصم - مرتل',
        rewaya_id: 1,
        server: 'https://server12.mp3quran.net/maher/',
        surah_total: 114,
        surah_list: FULL_SURAH_LIST,
      },
    ],
  },
  {
    id: 92,
    name: 'ياسر الدوسري',
    letter: 'ي',
    moshaf: [
      {
        id: 9201,
        name: 'حفص عن عاصم - مرتل',
        rewaya_id: 1,
        server: 'https://server11.mp3quran.net/yasser/',
        surah_total: 114,
        surah_list: FULL_SURAH_LIST,
      },
    ],
  },
  {
    id: 112,
    name: 'محمد صديق المنشاوي',
    letter: 'م',
    moshaf: [
      {
        id: 11201,
        name: 'حفص عن عاصم - مرتل',
        rewaya_id: 1,
        server: 'https://server10.mp3quran.net/minsh/',
        surah_total: 114,
        surah_list: FULL_SURAH_LIST,
      },
    ],
  },
  {
    id: 118,
    name: 'محمود خليل الحصري',
    letter: 'م',
    moshaf: [
      {
        id: 11801,
        name: 'حفص عن عاصم - مرتل',
        rewaya_id: 1,
        server: 'https://server13.mp3quran.net/husr/',
        surah_total: 114,
        surah_list: FULL_SURAH_LIST,
      },
    ],
  },
  {
    id: 30,
    name: 'سعد الغامدي',
    letter: 'س',
    moshaf: [
      {
        id: 3001,
        name: 'حفص عن عاصم - مرتل',
        rewaya_id: 1,
        server: 'https://server7.mp3quran.net/s_gmd/',
        surah_total: 114,
        surah_list: FULL_SURAH_LIST,
      },
    ],
  },
  {
    id: 54,
    name: 'عبد الرحمن السديس',
    letter: 'ع',
    moshaf: [
      {
        id: 5401,
        name: 'حفص عن عاصم - مرتل',
        rewaya_id: 1,
        server: 'https://server11.mp3quran.net/sds/',
        surah_total: 114,
        surah_list: FULL_SURAH_LIST,
      },
    ],
  },
  {
    id: 31,
    name: 'سعود الشريم',
    letter: 'س',
    moshaf: [
      {
        id: 3101,
        name: 'حفص عن عاصم - مرتل',
        rewaya_id: 1,
        server: 'https://server7.mp3quran.net/shur/',
        surah_total: 114,
        surah_list: FULL_SURAH_LIST,
      },
    ],
  },
  {
    id: 81,
    name: 'فارس عباد',
    letter: 'ف',
    moshaf: [
      {
        id: 8101,
        name: 'حفص عن عاصم - مرتل',
        rewaya_id: 1,
        server: 'https://server8.mp3quran.net/frs_a/',
        surah_total: 114,
        surah_list: FULL_SURAH_LIST,
      },
    ],
  },
  {
    id: 132,
    name: 'ناصر القطامي',
    letter: 'ن',
    moshaf: [
      {
        id: 13201,
        name: 'حفص عن عاصم - مرتل',
        rewaya_id: 1,
        server: 'https://server6.mp3quran.net/qtm/',
        surah_total: 114,
        surah_list: FULL_SURAH_LIST,
      },
    ],
  },
  {
    id: 5,
    name: 'أحمد بن علي العجمي',
    letter: 'أ',
    moshaf: [
      {
        id: 501,
        name: 'حفص عن عاصم - مرتل',
        rewaya_id: 1,
        server: 'https://server10.mp3quran.net/ajm/',
        surah_total: 114,
        surah_list: FULL_SURAH_LIST,
      },
    ],
  },
  {
    id: 1,
    name: 'إبراهيم الأخضر',
    letter: 'إ',
    moshaf: [
      {
        id: 101,
        name: 'حفص عن عاصم - مرتل',
        rewaya_id: 1,
        server: 'https://cdn.mp3quran.net/audio/ibrahim-akhdar/r1/',
        surah_total: 114,
        surah_list: FULL_SURAH_LIST,
      },
    ],
  },
  {
    id: 12,
    name: 'إدريس أبكر',
    letter: 'إ',
    moshaf: [
      {
        id: 1201,
        name: 'حفص عن عاصم - مرتل',
        rewaya_id: 1,
        server: 'https://server6.mp3quran.net/abkr/',
        surah_total: 114,
        surah_list: FULL_SURAH_LIST,
      },
    ],
  },
  {
    id: 76,
    name: 'علي بن عبد الرحمن الحذيفي',
    letter: 'ع',
    moshaf: [
      {
        id: 7601,
        name: 'حفص عن عاصم - مرتل',
        rewaya_id: 1,
        server: 'https://server9.mp3quran.net/hthfi/',
        surah_total: 114,
        surah_list: FULL_SURAH_LIST,
      },
    ],
  },
  {
    id: 107,
    name: 'محمد أيوب',
    letter: 'م',
    moshaf: [
      {
        id: 10701,
        name: 'حفص عن عاصم - مرتل',
        rewaya_id: 1,
        server: 'https://server8.mp3quran.net/ayyub/',
        surah_total: 114,
        surah_list: FULL_SURAH_LIST,
      },
    ],
  },
  {
    id: 26,
    name: 'خالد الجليل',
    letter: 'خ',
    moshaf: [
      {
        id: 2601,
        name: 'حفص عن عاصم - مرتل',
        rewaya_id: 1,
        server: 'https://server10.mp3quran.net/jleel/',
        surah_total: 114,
        surah_list: FULL_SURAH_LIST,
      },
    ],
  },
  {
    id: 144,
    name: 'هاني الرفاعي',
    letter: 'ه',
    moshaf: [
      {
        id: 14401,
        name: 'حفص عن عاصم - مرتل',
        rewaya_id: 1,
        server: 'https://server8.mp3quran.net/hani/',
        surah_total: 114,
        surah_list: FULL_SURAH_LIST,
      },
    ],
  },
];
