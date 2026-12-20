import React, { useEffect, useMemo, useState } from 'react';
import {
  Compass,
  LocateFixed,
  MapPin,
  Navigation,
  RefreshCw,
} from 'lucide-react';
import {
  calculateDistanceKm,
  calculateQiblaBearing,
  CITIES,
} from '../data/adhkar';
import { toArabicDigits } from '../data/surahs';
import { PrayerTimings } from '../types';

export const QiblaPrayerSection: React.FC = () => {
  const [selectedCityId, setSelectedCityId] = useState<string>('cairo');
  const [coords, setCoords] = useState<{ lat: number; lng: number; label: string }>({
    lat: CITIES[0].lat,
    lng: CITIES[0].lng,
    label: `${CITIES[0].nameAr}، ${CITIES[0].countryAr}`,
  });

  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [deviceHeading, setDeviceHeading] = useState<number>(0);
  const [sensorActive, setSensorActive] = useState<boolean>(false);
  const [sensorNotice, setSensorNotice] = useState<string | null>(null);

  const [prayerTimes, setPrayerTimes] = useState<PrayerTimings | null>(null);
  const [loadingPrayers, setLoadingPrayers] = useState<boolean>(false);
  const [prayerError, setPrayerError] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState<boolean>(false);

  const qiblaBearing = useMemo(
    () => calculateQiblaBearing(coords.lat, coords.lng),
    [coords.lat, coords.lng]
  );

  const distanceKm = useMemo(
    () => calculateDistanceKm(coords.lat, coords.lng),
    [coords.lat, coords.lng]
  );

  const relativeQiblaAngle = (qiblaBearing - deviceHeading + 360) % 360;
  const isFacingQibla =
    relativeQiblaAngle <= 6 || relativeQiblaAngle >= 354;

  const fetchPrayerTimes = async (lat: number, lng: number) => {
    setLoadingPrayers(true);
    setPrayerError(null);
    try {
      const today = new Date();
      const dd = String(today.getDate()).padStart(2, '0');
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const yyyy = today.getFullYear();
      const res = await fetch(
        `https://api.aladhan.com/v1/timings/${dd}-${mm}-${yyyy}?latitude=${lat}&longitude=${lng}&method=5`
      );
      if (!res.ok) throw new Error('تعذر جلب مواقيت الصلاة');
      const json = await res.json();
      const timings = json?.data?.timings;
      const hijri = json?.data?.date?.hijri;
      if (!timings) throw new Error('بيانات غير مكتملة');

      setPrayerTimes({
        Fajr: timings.Fajr?.split(' ')[0] || '--:--',
        Sunrise: timings.Sunrise?.split(' ')[0] || '--:--',
        Dhuhr: timings.Dhuhr?.split(' ')[0] || '--:--',
        Asr: timings.Asr?.split(' ')[0] || '--:--',
        Maghrib: timings.Maghrib?.split(' ')[0] || '--:--',
        Isha: timings.Isha?.split(' ')[0] || '--:--',
        hijriDate: hijri
          ? `${hijri.day} ${hijri.month?.ar || ''} ${hijri.year} هـ`
          : undefined,
      });
    } catch {
      setPrayerError('تعذر تحديث مواقيت الصلاة من الخادم حالياً.');
    } finally {
      setLoadingPrayers(false);
    }
  };

  useEffect(() => {
    fetchPrayerTimes(coords.lat, coords.lng);
  }, [coords.lat, coords.lng]);

  const handleSelectCity = (cityId: string) => {
    setSelectedCityId(cityId);
    const city = CITIES.find((c) => c.id === cityId);
    if (city) {
      setCoords({
        lat: city.lat,
        lng: city.lng,
        label: `${city.nameAr}، ${city.countryAr}`,
      });
      setGeoStatus(null);
    }
  };

  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      setGeoStatus('متصفحك لا يدعم تحديد الموقع الجغرافي التلقائي.');
      return;
    }
    setGeoStatus('جارٍ تحديد موقعك بدقة...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setSelectedCityId('custom');
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(4)),
          lng: Number(pos.coords.longitude.toFixed(4)),
          label: 'موقعك الجغرافي الحالي (GPS)',
        });
        setGeoStatus('تم تحديد موقعك وحساب زاوية القبلة بدقة.');
      },
      () => {
        setGeoStatus('لم يتم منح صلاحية الموقع؛ يمكنك اختيار مدينتك من القائمة.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleEnableCompassSensor = async () => {
    setSensorNotice(null);
    const orientationEvt = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (typeof orientationEvt?.requestPermission === 'function') {
      try {
        const perm = await orientationEvt.requestPermission();
        if (perm !== 'granted') {
          setSensorNotice('تم رفض صلاحية حساس البوصلة في الجهاز.');
          return;
        }
      } catch {
        setSensorNotice('تعذر تفعيل حساس البوصلة على هذا المتصفح.');
        return;
      }
    }

    setSensorActive(true);
    setSensorNotice('تم تفعيل حساس الاتجاه؛ حرك الهاتف أفقياً للمعايرة.');
  };

  useEffect(() => {
    if (!sensorActive) return;
    const onOrientation = (event: DeviceOrientationEvent) => {
      const iosHeading = (event as DeviceOrientationEvent & { webkitCompassHeading?: number })
        .webkitCompassHeading;
      if (typeof iosHeading === 'number') {
        setDeviceHeading(Math.round(iosHeading));
      } else if (typeof event.alpha === 'number') {
        setDeviceHeading(Math.round((360 - event.alpha) % 360));
      }
    };
    window.addEventListener('deviceorientation', onOrientation, true);
    return () => window.removeEventListener('deviceorientation', onOrientation, true);
  }, [sensorActive]);

  const prayerList = prayerTimes
    ? [
        { key: 'Fajr', label: 'الفجر', time: prayerTimes.Fajr },
        { key: 'Sunrise', label: 'الشروق', time: prayerTimes.Sunrise },
        { key: 'Dhuhr', label: 'الظهر', time: prayerTimes.Dhuhr },
        { key: 'Asr', label: 'العصر', time: prayerTimes.Asr },
        { key: 'Maghrib', label: 'المغرب', time: prayerTimes.Maghrib },
        { key: 'Isha', label: 'العشاء', time: prayerTimes.Isha },
      ]
    : [];

  return (
    <section
      id="qibla-compass"
      aria-labelledby="qibla-heading"
      className="py-16 md:py-20 border-b border-[#E2DACB] dark:border-[#2F2B24]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E2DACB] dark:border-[#2F2B24]">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#854D0E] dark:text-[#D97706] mb-2">
              ٠٣ · اتجاه القبلة ومواقيت الصلاة
            </p>
            <h2
              id="qibla-heading"
              className="font-editorial text-3xl sm:text-4xl font-bold text-[#1C1917] dark:text-[#F5F2EB] headline-balance"
            >
              بوصلة الصلاة نحو الكعبة المشرفة
            </h2>
            <p className="mt-2 text-base text-[#575047] dark:text-[#CFC8BC] max-w-2xl leading-relaxed">
              حساب فلكي دقيق لزاوية القبلة والمسافة إلى مكة المكرمة مع مواقيت الصلوات الخمس حسب موقعك أو مدينتك.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="اختر المدينة"
              value={selectedCityId}
              onChange={(e) => handleSelectCity(e.target.value)}
              className="bg-white dark:bg-[#1B1915] border border-[#D6CEBE] dark:border-[#38332B] rounded-lg px-3.5 py-2.5 text-sm text-[#1C1917] dark:text-[#F5F2EB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
            >
              {selectedCityId === 'custom' && (
                <option value="custom">موقعك الحالي (GPS)</option>
              )}
              {CITIES.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.nameAr} — {city.countryAr}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleUseGPS}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-[#14532D] hover:bg-[#166534] text-white transition-colors whitespace-nowrap shrink-0"
            >
              <LocateFixed className="w-4 h-4" />
              <span>تحديد موقعي</span>
            </button>
          </div>
        </div>

        {geoStatus && (
          <p className="mt-4 text-sm text-[#14532D] dark:text-[#22C55E]">{geoStatus}</p>
        )}

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Interactive Compass Dial */}
          <div className="lg:col-span-6 bg-white dark:bg-[#1B1915] border border-[#E2DACB] dark:border-[#2F2B24] rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EDE7DC] dark:border-[#2A2620]">
              <div className="flex items-center gap-2 text-sm text-[#575047] dark:text-[#CFC8BC]">
                <MapPin className="w-4 h-4 text-[#854D0E] dark:text-[#D97706] shrink-0" />
                <span>{coords.label}</span>
              </div>
              <span className="font-num text-xs text-[#787066] dark:text-[#9C9386]">
                {coords.lat.toFixed(2)}° N, {coords.lng.toFixed(2)}° E
              </span>
            </div>

            {/* Precision SVG Compass */}
            <div className="my-8 flex flex-col items-center justify-center">
              <div className="relative w-64 h-64 sm:w-72 sm:h-72">
                <svg
                  viewBox="0 0 240 240"
                  className="w-full h-full"
                  role="img"
                  aria-label={`بوصلة القبلة تشير إلى ${Math.round(qiblaBearing)} درجة من الشمال`}
                >
                  {/* Outer Architectural Ring */}
                  <circle
                    cx="120"
                    cy="120"
                    r="112"
                    fill="none"
                    className="stroke-[#E2DACB] dark:stroke-[#2F2B24]"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx="120"
                    cy="120"
                    r="96"
                    fill="none"
                    className="stroke-[#D6CEBE] dark:stroke-[#38332B]"
                    strokeWidth="1"
                    strokeDasharray="3 4"
                  />

                  {/* Rotating Compass Rose based on device heading */}
                  <g
                    style={{
                      transform: `rotate(${-deviceHeading}deg)`,
                      transformOrigin: '120px 120px',
                      transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  >
                    {/* Degree ticks */}
                    {Array.from({ length: 36 }).map((_, i) => {
                      const angle = i * 10;
                      const isMajor = angle % 90 === 0;
                      const r1 = isMajor ? 98 : 104;
                      const r2 = 110;
                      const rad = ((angle - 90) * Math.PI) / 180;
                      return (
                        <line
                          key={angle}
                          x1={120 + r1 * Math.cos(rad)}
                          y1={120 + r1 * Math.sin(rad)}
                          x2={120 + r2 * Math.cos(rad)}
                          y2={120 + r2 * Math.sin(rad)}
                          className={
                            isMajor
                              ? 'stroke-[#854D0E] dark:stroke-[#D97706]'
                              : 'stroke-[#C7BCAA] dark:stroke-[#4A4338]'
                          }
                          strokeWidth={isMajor ? '2' : '1'}
                        />
                      );
                    })}

                    {/* Cardinal Letters */}
                    <text
                      x="120"
                      y="32"
                      textAnchor="middle"
                      className="fill-[#854D0E] dark:fill-[#D97706] text-[13px] font-bold"
                    >
                      ش
                    </text>
                    <text
                      x="208"
                      y="124"
                      textAnchor="middle"
                      className="fill-[#575047] dark:fill-[#CFC8BC] text-[12px] font-medium"
                    >
                      ق
                    </text>
                    <text
                      x="120"
                      y="214"
                      textAnchor="middle"
                      className="fill-[#575047] dark:fill-[#CFC8BC] text-[12px] font-medium"
                    >
                      ج
                    </text>
                    <text
                      x="32"
                      y="124"
                      textAnchor="middle"
                      className="fill-[#575047] dark:fill-[#CFC8BC] text-[12px] font-medium"
                    >
                      غ
                    </text>

                    {/* Qibla Bearing Needle */}
                    <g
                      style={{
                        transform: `rotate(${qiblaBearing}deg)`,
                        transformOrigin: '120px 120px',
                      }}
                    >
                      <polygon
                        points="120,38 128,120 120,108 112,120"
                        className="fill-[#14532D] dark:fill-[#22C55E]"
                      />
                      <polygon
                        points="120,192 126,120 120,130 114,120"
                        className="fill-[#D6CEBE] dark:fill-[#4A4338]"
                      />
                      {/* Kaaba Marker at Tip */}
                      <rect
                        x="114"
                        y="26"
                        width="12"
                        height="12"
                        rx="2"
                        className="fill-[#1C1917] stroke-[#D97706]"
                        strokeWidth="1.5"
                      />
                    </g>
                  </g>

                  {/* Center Pivot */}
                  <circle
                    cx="120"
                    cy="120"
                    r="6"
                    className="fill-[#1C1917] dark:fill-[#F5F2EB]"
                  />
                </svg>
              </div>

              {/* Alignment Text Feedback (accessible, never color-only) */}
              <div className="mt-4 text-center">
                <p className="text-sm font-medium text-[#1C1917] dark:text-[#F5F2EB] flex items-center justify-center gap-2">
                  <Navigation
                    className={`w-4 h-4 ${
                      isFacingQibla
                        ? 'text-[#14532D] dark:text-[#22C55E]'
                        : 'text-[#854D0E] dark:text-[#D97706]'
                    }`}
                  />
                  <span>
                    {isFacingQibla
                      ? 'الاتجاه الحالي موافق للقبلة المشرفة'
                      : `اتجه بزاوية ${toArabicDigits(Math.round(qiblaBearing))}° من الشمال نحو مكة`}
                  </span>
                </p>
              </div>
            </div>

            {/* Compass Telemetry & Desktop Calibration Control */}
            <div className="space-y-4 pt-4 border-t border-[#EDE7DC] dark:border-[#2A2620]">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-xs text-[#787066] dark:text-[#9C9386]">زاوية القبلة</p>
                  <p className="font-num text-lg font-bold text-[#1C1917] dark:text-[#F5F2EB]">
                    {Math.round(qiblaBearing)}°
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#787066] dark:text-[#9C9386]">اتجاه البوصلة</p>
                  <p className="font-num text-lg font-bold text-[#1C1917] dark:text-[#F5F2EB]">
                    {deviceHeading}°
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#787066] dark:text-[#9C9386]">المسافة لمكة</p>
                  <p className="font-num text-lg font-bold text-[#1C1917] dark:text-[#F5F2EB]">
                    {distanceKm.toLocaleString('en-US')} كم
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                <div className="flex-1 flex items-center gap-3">
                  <label
                    htmlFor="compass-heading-slider"
                    className="text-xs text-[#575047] dark:text-[#CFC8BC] whitespace-nowrap"
                  >
                    معايرة يدوية:
                  </label>
                  <input
                    id="compass-heading-slider"
                    type="range"
                    min={0}
                    max={359}
                    value={deviceHeading}
                    onChange={(e) => {
                      setSensorActive(false);
                      setDeviceHeading(Number(e.target.value));
                    }}
                    className="editorial-range flex-1"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleEnableCompassSensor}
                  className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium border border-[#D6CEBE] dark:border-[#38332B] bg-[#FBF9F5] dark:bg-[#12110F] text-[#1C1917] dark:text-[#F5F2EB] hover:bg-[#EBE6DF] dark:hover:bg-[#26231D] transition-colors whitespace-nowrap shrink-0"
                >
                  <Compass className="w-4 h-4" />
                  <span>{sensorActive ? 'الحساس مفعّل' : 'تفعيل حساس الهاتف'}</span>
                </button>
              </div>
              {sensorNotice && (
                <p className="text-xs text-[#575047] dark:text-[#CFC8BC]">{sensorNotice}</p>
              )}
            </div>
          </div>

          {/* Prayer Times & Architectural Figure */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="bg-white dark:bg-[#1B1915] border border-[#E2DACB] dark:border-[#2F2B24] rounded-xl p-6 flex-1">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EDE7DC] dark:border-[#2A2620]">
                <div>
                  <h3 className="font-editorial text-2xl font-bold text-[#1C1917] dark:text-[#F5F2EB]">
                    مواقيت الصلاة اليوم
                  </h3>
                  {prayerTimes?.hijriDate && (
                    <p className="text-xs text-[#854D0E] dark:text-[#D97706] mt-1">
                      {prayerTimes.hijriDate}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => fetchPrayerTimes(coords.lat, coords.lng)}
                  aria-label="تحديث مواقيت الصلاة"
                  className="p-2 rounded-lg border border-[#E2DACB] dark:border-[#2F2B24] text-[#575047] dark:text-[#CFC8BC] hover:bg-[#F2EDE4] dark:hover:bg-[#26231D] transition-colors"
                >
                  <RefreshCw className={`w-4 h-4 ${loadingPrayers ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {loadingPrayers && !prayerTimes ? (
                <div className="py-12 text-center text-sm text-[#787066] dark:text-[#9C9386]">
                  جارٍ حساب مواقيت الصلاة للموقع المختار...
                </div>
              ) : prayerError && !prayerTimes ? (
                <div className="py-12 text-center text-sm text-[#854D0E] dark:text-[#D97706]">
                  {prayerError}
                </div>
              ) : (
                <dl className="mt-4 divide-y divide-[#EDE7DC] dark:divide-[#2A2620]">
                  {prayerList.map((item) => (
                    <div
                      key={item.key}
                      className="py-3.5 flex items-center justify-between gap-4"
                    >
                      <dt className="text-base font-medium text-[#1C1917] dark:text-[#F5F2EB]">
                        {item.label}
                      </dt>
                      <dd className="font-num text-base font-semibold text-[#14532D] dark:text-[#22C55E]">
                        {item.time}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>

            <figure className="bg-white dark:bg-[#1B1915] border border-[#E2DACB] dark:border-[#2F2B24] rounded-xl overflow-hidden p-3">
              {!imgFailed ? (
                <img
                  src="/src/assets/images/kaaba_qibla_horizon_1796866240472.jpg"
                  alt="أروقة العمارة الإسلامية في ضوء الغروب"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-48 object-cover rounded-lg"
                />
              ) : (
                <div className="w-full h-48 rounded-lg bg-[#EBE6DF] dark:bg-[#26231D] flex items-center justify-center p-6 text-center">
                  <p className="font-editorial text-xl text-[#1C1917] dark:text-[#F5F2EB]">
                    ﴿فَوَلِّ وَجْهَكَ شَطْرَ الْمَسْجِدِ الْحَرَامِ﴾
                  </p>
                </div>
              )}
              <figcaption className="mt-2.5 px-1 text-xs font-editorial italic text-[#575047] dark:text-[#CFC8BC]">
                ﴿قَدْ نَرَىٰ تَقَلُّبَ وَجْهِكَ فِي السَّمَاءِ فَلَنُوَلِّيَنَّكَ قِبْلَةً تَرْضَاهَا﴾ — سورة البقرة
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
};
