import { useState, useEffect } from 'react';
import { Bus, Clock, MapPin, Navigation, ArrowRight } from 'lucide-react';
import { BUS_ROUTES, CAMPUS_BUILDINGS } from '../data/campusData';
import type { BusRoute, CampusBuilding } from '../types';

function formatTime12h(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

function getNextDepartures(route: BusRoute, now: Date) {
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  const parsed = route.departures.map((dep) => {
    const [hStr, mStr] = dep.split(':');
    let mins = Number(hStr) * 60 + Number(mStr);
    // Handle midnight/00:30 as next-day evening continuation when checking late night
    if (mins < 60 && nowMinutes > 18 * 60) {
      mins += 24 * 60;
    }
    return { raw: dep, mins };
  });

  const upcoming = parsed
    .filter((d) => d.mins >= nowMinutes)
    .sort((a, b) => a.mins - b.mins);

  if (upcoming.length > 0) {
    const first = upcoming[0];
    return {
      nextTime: formatTime12h(first.raw),
      minutesAway: first.mins - nowMinutes,
      following: upcoming.slice(1, 4).map((d) => formatTime12h(d.raw)),
    };
  }

  // Wrap around to first departure tomorrow morning
  return {
    nextTime: formatTime12h(route.departures[0]),
    minutesAway: null,
    following: route.departures.slice(1, 4).map(formatTime12h),
  };
}

export function CampusMapBusSection() {
  const [selectedBuilding, setSelectedBuilding] = useState<CampusBuilding>(
    CAMPUS_BUILDINGS[0]
  );
  const [selectedRouteId, setSelectedRouteId] = useState<string>(BUS_ROUTES[0].id);
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const selectedRoute =
    BUS_ROUTES.find((r) => r.id === selectedRouteId) || BUS_ROUTES[0];
  const nextInfo = getNextDepartures(selectedRoute, now);

  return (
    <section
      id="campus-map-bus"
      aria-labelledby="map-bus-heading"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-7 shadow-xs"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
        <div>
          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 tracking-wide">
            Navigation & Transit
          </p>
          <h2
            id="map-bus-heading"
            className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5 tracking-tight"
          >
            Campus Map & Bus Timings
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Tap any building pin for hours, rooms, and walking distance from the Quad.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Interactive SVG Campus Map */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="relative rounded-2xl border border-blue-100 dark:border-slate-800 bg-gradient-to-br from-sky-50 via-blue-50/60 to-indigo-50/70 dark:from-slate-950 dark:via-slate-900 dark:to-slate-900 overflow-hidden p-4 min-h-[300px] sm:min-h-[340px]">
            {/* Stylized Campus Quad Blueprint SVG */}
            <svg
              viewBox="0 0 100 90"
              className="w-full h-64 sm:h-72 select-none"
              role="img"
              aria-label="Interactive Campus Quad Map"
            >
              {/* Soft Grid */}
              <defs>
                <pattern
                  id="campusGrid"
                  width="10"
                  height="10"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 10 0 L 0 0 0 10"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="0.2"
                    className="text-blue-200/70 dark:text-slate-800"
                  />
                </pattern>
              </defs>
              <rect width="100" height="90" fill="url(#campusGrid)" rx="4" />

              {/* Central Green Lawn */}
              <rect
                x="35"
                y="34"
                width="26"
                height="24"
                rx="5"
                className="fill-emerald-200/70 dark:fill-emerald-950/50 stroke-emerald-400/50 dark:stroke-emerald-800/60"
                strokeWidth="0.5"
              />
              <text
                x="48"
                y="47"
                textAnchor="middle"
                className="fill-emerald-800 dark:fill-emerald-300 text-[3px] font-semibold"
              >
                CENTRAL QUAD
              </text>

              {/* Walkways & Shuttle Loop */}
              <path
                d="M 18 74 L 24 42 L 46 22 L 68 34 L 52 66 Z"
                fill="none"
                strokeDasharray="1.8 1.5"
                strokeWidth="0.8"
                className="stroke-blue-500/70 dark:stroke-blue-400/60"
              />

              {/* Building Pins */}
              {CAMPUS_BUILDINGS.map((b) => {
                const isSelected = selectedBuilding.id === b.id;
                return (
                  <g
                    key={b.id}
                    onClick={() => setSelectedBuilding(b)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`Select ${b.name}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedBuilding(b);
                      }
                    }}
                  >
                    {isSelected && (
                      <circle
                        cx={b.x}
                        cy={b.y}
                        r="7.2"
                        fill={b.accent}
                        fillOpacity="0.18"
                      />
                    )}
                    <circle
                      cx={b.x}
                      cy={b.y}
                      r={isSelected ? '5.2' : '4.3'}
                      fill={b.accent}
                      stroke="white"
                      strokeWidth="0.9"
                    />
                    <text
                      x={b.x}
                      y={b.y + 1.1}
                      textAnchor="middle"
                      fill="white"
                      className="text-[2.9px] font-bold pointer-events-none"
                    >
                      {b.code}
                    </text>
                    <text
                      x={b.x}
                      y={b.y + 8.8}
                      textAnchor="middle"
                      className="fill-slate-800 dark:fill-slate-200 text-[2.9px] font-semibold pointer-events-none"
                    >
                      {b.name}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Quick Building Selector Strip */}
            <div className="flex flex-wrap gap-2 mt-2">
              {CAMPUS_BUILDINGS.map((b) => {
                const active = selectedBuilding.id === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBuilding(b)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-white/90 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-blue-300'
                    }`}
                  >
                    {b.code} · {b.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Building Details */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span className="font-semibold text-blue-600 dark:text-blue-400">
                    Building {selectedBuilding.code}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedBuilding.zone}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Navigation className="w-3 h-3" aria-hidden="true" />
                    {selectedBuilding.walkMinutes} min walk
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                  {selectedBuilding.name}
                </h3>
              </div>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300 tabular-nums">
                {selectedBuilding.hours}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              {selectedBuilding.highlights.map((item, i) => (
                <span key={item} className="inline-flex items-center gap-2">
                  {i > 0 && (
                    <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                      ·
                    </span>
                  )}
                  <span>{item}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Live Bus Timings Column */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 sm:p-5">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                  <Bus className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Campus Shuttle Timings
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Real-time departures from your local clock
                  </p>
                </div>
              </div>
            </div>

            {/* Route Selector */}
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-xl mb-4">
              {BUS_ROUTES.map((route) => {
                const active = selectedRoute.id === route.id;
                return (
                  <button
                    key={route.id}
                    type="button"
                    onClick={() => setSelectedRouteId(route.id)}
                    className={`min-h-[40px] px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {route.code}
                  </button>
                );
              })}
            </div>

            {/* Highlighted Next Bus Card */}
            <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white p-4 sm:p-5 shadow-sm">
              <div className="flex items-center justify-between gap-2 text-xs text-blue-100">
                <span className="font-medium">{selectedRoute.name}</span>
                <span className="tabular-nums">Every {selectedRoute.frequencyMinutes}m</span>
              </div>

              <div className="mt-3 flex items-baseline justify-between gap-3">
                <div>
                  <div className="text-xs text-blue-100">Next Departure</div>
                  <div className="text-2xl sm:text-3xl font-bold tabular-nums mt-0.5">
                    {nextInfo.nextTime}
                  </div>
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/15 px-3 py-1.5 rounded-xl tabular-nums">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    {nextInfo.minutesAway !== null
                      ? nextInfo.minutesAway === 0
                        ? 'Departing now'
                        : `In ${nextInfo.minutesAway} min`
                      : 'Tomorrow morning'}
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-white/15 flex flex-wrap items-center gap-1.5 text-xs text-blue-50">
                <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {selectedRoute.stops.map((stop, idx) => (
                  <span key={stop} className="inline-flex items-center gap-1.5">
                    {idx > 0 && <ArrowRight className="w-3 h-3 text-blue-200" aria-hidden="true" />}
                    <span>{stop}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Upcoming Times */}
            <div className="mt-4">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                Following departures
              </p>
              <div className="grid grid-cols-3 gap-2">
                {nextInfo.following.map((timeStr) => (
                  <div
                    key={timeStr}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-center text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 tabular-nums"
                  >
                    {timeStr}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <p className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            Status: <span className="font-medium text-slate-700 dark:text-slate-200">{selectedRoute.statusNote}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
