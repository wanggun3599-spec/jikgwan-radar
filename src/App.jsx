import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Calendar,
  Check,
  ExternalLink,
  Filter,
  Flame,
  Info,
  MapPin,
  Plus,
  Radar,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  Smartphone,
  Sparkles,
  Ticket,
  Trash2,
  X,
} from 'lucide-react';

const STORAGE_KEY = 'jikgwan_radar_v1';

const KBO_TEAMS = {
  ALL: { name: '전체 구단', short: 'ALL', color: '#38bdf8', bg: 'rgba(56,189,248,0.14)' },
  LG: { name: 'LG 트윈스', short: 'LG', color: '#c30452', bg: 'rgba(195,4,82,0.18)' },
  KT: { name: 'KT 위즈', short: 'KT', color: '#e11d48', bg: 'rgba(225,29,72,0.16)' },
  SSG: { name: 'SSG 랜더스', short: 'SSG', color: '#ef4444', bg: 'rgba(239,68,68,0.16)' },
  NC: { name: 'NC 다이노스', short: 'NC', color: '#3b82f6', bg: 'rgba(59,130,246,0.16)' },
  DOOSAN: { name: '두산 베어스', short: '두산', color: '#60a5fa', bg: 'rgba(96,165,250,0.16)' },
  KIA: { name: 'KIA 타이거즈', short: 'KIA', color: '#f43f5e', bg: 'rgba(244,63,94,0.16)' },
  LOTTE: { name: '롯데 자이언츠', short: '롯데', color: '#fb7185', bg: 'rgba(251,113,133,0.16)' },
  SAMSUNG: { name: '삼성 라이온즈', short: '삼성', color: '#2563eb', bg: 'rgba(37,99,235,0.18)' },
  HANWHA: { name: '한화 이글스', short: '한화', color: '#f97316', bg: 'rgba(249,115,22,0.18)' },
  KIWOOM: { name: '키움 히어로즈', short: '키움', color: '#a855f7', bg: 'rgba(168,85,247,0.18)' },
};

const INITIAL_GAMES = [
  {
    id: 'g1',
    home: 'LG',
    away: 'KT',
    stadium: '잠실야구장',
    date: '2027-03-27 (토) 14:00',
    dday: 'D-2',
    stage: '선예매',
    openAt: '오늘 14:00',
    vendor: '티켓링크',
    url: 'https://www.ticketlink.co.kr',
    alertOn: true,
  },
  {
    id: 'g2',
    home: 'HANWHA',
    away: 'KIA',
    stadium: '대전 한화생명 볼파크',
    date: '2027-03-28 (일) 14:00',
    dday: 'D-3',
    stage: '일반예매',
    openAt: '내일 11:00',
    vendor: 'NOL 티켓',
    url: 'https://tickets.interpark.com',
    alertOn: true,
  },
  {
    id: 'g3',
    home: 'SAMSUNG',
    away: 'LOTTE',
    stadium: '대구 삼성라이온즈파크',
    date: '2027-04-02 (금) 18:30',
    dday: 'D-8',
    stage: '일반예매',
    openAt: '03-30 14:00',
    vendor: '티켓링크',
    url: 'https://www.ticketlink.co.kr',
    alertOn: false,
  },
  {
    id: 'g4',
    home: 'DOOSAN',
    away: 'SSG',
    stadium: '잠실야구장',
    date: '2027-04-03 (토) 14:00',
    dday: 'D-9',
    stage: '선예매',
    openAt: '03-31 10:00',
    vendor: 'NOL 티켓',
    url: 'https://tickets.interpark.com',
    alertOn: false,
  },
  {
    id: 'g5',
    home: 'KIWOOM',
    away: 'NC',
    stadium: '고척스카이돔',
    date: '2027-04-04 (일) 14:00',
    dday: 'D-10',
    stage: '일반예매',
    openAt: '04-01 14:00',
    vendor: 'NOL 티켓',
    url: 'https://tickets.interpark.com',
    alertOn: false,
  },
];

const INITIAL_RADAR = [
  {
    id: 'r1',
    team: 'LG',
    gameLabel: '03/27(토) LG vs KT',
    zone: '1루 블루석',
    seatsLeft: 3,
    found: true,
    updatedAt: '방금 전',
    vendor: '티켓링크',
    url: 'https://www.ticketlink.co.kr',
  },
  {
    id: 'r2',
    team: 'HANWHA',
    gameLabel: '03/28(일) 한화 vs KIA',
    zone: '중앙 테이블석',
    seatsLeft: 0,
    found: false,
    updatedAt: '18초 전',
    vendor: 'NOL 티켓',
    url: 'https://tickets.interpark.com',
  },
  {
    id: 'r3',
    team: 'SAMSUNG',
    gameLabel: '04/02(금) 삼성 vs 롯데',
    zone: '응원지정석',
    seatsLeft: 0,
    found: false,
    updatedAt: '42초 전',
    vendor: '티켓링크',
    url: 'https://www.ticketlink.co.kr',
  },
];

export default function App() {
  const [tab, setTab] = useState('schedule');
  const [teamFilter, setTeamFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('ALL');
  const [games, setGames] = useState(INITIAL_GAMES);
  const [radar, setRadar] = useState(INITIAL_RADAR);
  const [leadTime, setLeadTime] = useState('10m');
  const [pwaPlatform, setPwaPlatform] = useState('android');
  const [toast, setToast] = useState('');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newTeam, setNewTeam] = useState('LG');
  const [newGameLabel, setNewGameLabel] = useState('04/10(토) LG vs 두산');
  const [newZone, setNewZone] = useState('3루 레드석');
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved) {
        if (saved.games) setGames(saved.games);
        if (saved.radar) setRadar(saved.radar);
        if (saved.leadTime) setLeadTime(saved.leadTime);
        if (saved.teamFilter) setTeamFilter(saved.teamFilter);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ games, radar, leadTime, teamFilter })
      );
    } catch {
      // ignore storage errors
    }
  }, [games, radar, leadTime, teamFilter]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const foundCount = useMemo(() => radar.filter((r) => r.found).length, [radar]);
  const activeAlertCount = useMemo(
    () => games.filter((g) => g.alertOn).length,
    [games]
  );

  const filteredGames = useMemo(() => {
    return games.filter((g) => {
      const matchesTeam =
        teamFilter === 'ALL' || g.home === teamFilter || g.away === teamFilter;
      const matchesStage =
        stageFilter === 'ALL' ||
        (stageFilter === 'ON' ? g.alertOn : g.stage === stageFilter);
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        g.stadium.toLowerCase().includes(q) ||
        g.vendor.toLowerCase().includes(q) ||
        KBO_TEAMS[g.home]?.name.toLowerCase().includes(q) ||
        KBO_TEAMS[g.away]?.name.toLowerCase().includes(q);
      return matchesTeam && matchesStage && matchesSearch;
    });
  }, [games, teamFilter, stageFilter, search]);

  const filteredRadar = useMemo(() => {
    return radar.filter((r) => teamFilter === 'ALL' || r.team === teamFilter);
  }, [radar, teamFilter]);

  const toggleAlert = (id) => {
    setGames((prev) =>
      prev.map((g) => {
        if (g.id !== id) return g;
        const next = !g.alertOn;
        setToast(next ? '예매 오픈 알림을 켰습니다.' : '예매 오픈 알림을 껐습니다.');
        return { ...g, alertOn: next };
      })
    );
  };

  const simulateCancelSeat = () => {
    setScanning(true);
    setTimeout(() => {
      setRadar((prev) => {
        const targetIndex = prev.findIndex((r) => !r.found);
        const idx = targetIndex >= 0 ? targetIndex : 0;
        const nextSeats = (prev[idx].seatsLeft || 0) + 2;
        const updated = prev.map((item, i) =>
          i === idx
            ? { ...item, found: true, seatsLeft: nextSeats, updatedAt: '방금 포착' }
            : item
        );
        setToast(`취소표 포착! ${updated[idx].gameLabel} (${updated[idx].zone})`);
        return updated;
      });
      setScanning(false);
    }, 450);
  };

  const addRadarItem = (e) => {
    e.preventDefault();
    if (!newGameLabel.trim() || !newZone.trim()) return;
    const item = {
      id: `r_${Date.now()}`,
      team: newTeam,
      gameLabel: newGameLabel.trim(),
      zone: newZone.trim(),
      seatsLeft: 0,
      found: false,
      updatedAt: '방금 등록',
      vendor: '티켓링크',
      url: 'https://www.ticketlink.co.kr',
    };
    setRadar((prev) => [item, ...prev]);
    setAddModalOpen(false);
    setToast('취켓팅 레이더에 구역을 추가했습니다.');
  };

  const removeRadarItem = (id) => {
    setRadar((prev) => prev.filter((r) => r.id !== id));
    setToast('모니터링 구역을 삭제했습니다.');
  };

  const resetAll = () => {
    localStorage.removeItem(STORAGE_KEY);
    setGames(INITIAL_GAMES);
    setRadar(INITIAL_RADAR);
    setTeamFilter('ALL');
    setLeadTime('10m');
    setToast('프로토타입 데이터를 초기화했습니다.');
  };

  const currentTeamToken = KBO_TEAMS[teamFilter] || KBO_TEAMS.ALL;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex justify-center">
      <div
        className="w-full max-w-[430px] min-h-screen bg-slate-950 border-x border-slate-800/80 flex flex-col relative"
        style={{
          boxShadow: `0 0 80px ${currentTeamToken.bg}`,
        }}
      >
        {/* 상단 헤더 */}
        <header className="sticky top-0 z-20 bg-slate-950/90 backdrop-blur border-b border-slate-800/80 px-4 pt-4 pb-3 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center border border-white/10"
                style={{ backgroundColor: currentTeamToken.bg }}
              >
                <Radar className="w-5 h-5" style={{ color: currentTeamToken.color }} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-bold text-base tracking-tight">직관레이더</h1>
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    PROTOTYPE
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  예시 데이터 기반 · 피드백 수렴용
                </p>
              </div>
            </div>

            <select
              aria-label="응원팀 필터"
              value={teamFilter}
              onChange={(e) => setTeamFilter(e.target.value)}
              className="bg-slate-900 border border-slate-700/80 text-xs rounded-lg px-2.5 py-1.5 text-slate-100 focus:outline-none"
            >
              {Object.entries(KBO_TEAMS).map(([key, info]) => (
                <option key={key} value={key}>
                  {info.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl bg-slate-900/90 border border-slate-800 px-3 py-2 flex items-center justify-between">
              <span className="text-slate-400">활성 알림</span>
              <span className="font-semibold text-sky-300">{activeAlertCount}건</span>
            </div>
            <div className="rounded-xl bg-slate-900/90 border border-slate-800 px-3 py-2 flex items-center justify-between">
              <span className="text-slate-400">포착 취소표</span>
              <span className="font-semibold text-amber-300">{foundCount}건</span>
            </div>
          </div>
        </header>

        {/* 메인 콘텐츠 */}
        <main className="flex-1 px-4 py-4 pb-24 space-y-4">
          {tab === 'schedule' && (
            <>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="구단, 구장, 예매처 검색"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-sm placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {[
                  ['ALL', '전체'],
                  ['선예매', '선예매'],
                  ['일반예매', '일반예매'],
                  ['ON', '알림 ON'],
                ].map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setStageFilter(key)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition ${
                      stageFilter === key
                        ? 'bg-sky-500/20 text-sky-200 border-sky-400/50'
                        : 'bg-slate-900 text-slate-400 border-slate-800'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="space-y-2.5">
                {filteredGames.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-800 p-6 text-center space-y-3">
                    <Filter className="w-6 h-6 text-slate-500 mx-auto" />
                    <p className="text-sm text-slate-400">조건에 맞는 경기가 없습니다.</p>
                    <button
                      onClick={() => {
                        setTeamFilter('ALL');
                        setStageFilter('ALL');
                        setSearch('');
                      }}
                      className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200"
                    >
                      필터 초기화
                    </button>
                  </div>
                ) : (
                  filteredGames.map((g) => (
                    <div
                      key={g.id}
                      className="rounded-2xl bg-slate-900/90 border border-slate-800 p-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-1.5 text-[11px]">
                          <span className="px-1.5 py-0.5 rounded bg-slate-800 text-sky-300 font-semibold">
                            {g.dday}
                          </span>
                          <span className="text-slate-400">{g.stage}</span>
                          <span className="text-slate-500">·</span>
                          <span className="text-amber-300 font-medium">{g.openAt}</span>
                        </div>
                        <p className="font-semibold text-sm truncate">
                          {KBO_TEAMS[g.home]?.short} vs {KBO_TEAMS[g.away]?.short}
                        </p>
                        <p className="text-xs text-slate-400 flex items-center gap-1 truncate">
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          {g.stadium} · {g.date}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <button
                          onClick={() => toggleAlert(g.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium border active:scale-95 transition ${
                            g.alertOn
                              ? 'bg-sky-500/20 text-sky-200 border-sky-400/50'
                              : 'bg-slate-800/80 text-slate-400 border-slate-700'
                          }`}
                        >
                          <Bell className="w-3.5 h-3.5" />
                          {g.alertOn ? 'ON' : 'OFF'}
                        </button>
                        <a
                          href={g.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-white"
                        >
                          {g.vendor}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}

          {tab === 'radar' && (
            <>
              <div className="rounded-2xl bg-slate-900 border border-slate-800 p-3.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <RefreshCw
                    className={`w-4 h-4 text-emerald-400 ${scanning ? 'animate-spin' : ''}`}
                  />
                  <div>
                    <p className="text-xs font-semibold">취소표 스캔 시뮬레이터</p>
                    <p className="text-[11px] text-slate-400">
                      실시간 연동 전 샘플 감지 테스트
                    </p>
                  </div>
                </div>
                <button
                  onClick={simulateCancelSeat}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500 text-slate-950 active:scale-95 transition"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  시뮬레이션
                </button>
              </div>

              <button
                onClick={() => setAddModalOpen(true)}
                className="w-full py-2.5 rounded-xl border border-dashed border-slate-700 text-xs text-slate-300 flex items-center justify-center gap-1.5 hover:border-sky-500"
              >
                <Plus className="w-4 h-4" />
                원하는 경기·구역 알림 추가
              </button>

              <div className="space-y-2.5">
                {filteredRadar.map((r) => (
                  <div
                    key={r.id}
                    className={`rounded-2xl border p-3.5 space-y-2.5 ${
                      r.found
                        ? 'bg-amber-500/10 border-amber-400/50'
                        : 'bg-slate-900/90 border-slate-800'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          {r.found && <Flame className="w-4 h-4 text-amber-400" />}
                          <span className="font-semibold text-sm">{r.gameLabel}</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {r.zone} · {r.updatedAt}
                        </p>
                      </div>
                      <button
                        onClick={() => removeRadarItem(r.id)}
                        aria-label="삭제"
                        className="text-slate-500 hover:text-rose-400 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${
                          r.found
                            ? 'bg-amber-400/20 text-amber-200'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {r.found ? `잔여 ${r.seatsLeft}석 포착` : '대기 중'}
                      </span>
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-sky-300"
                      >
                        {r.vendor} 바로가기
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'settings' && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-3">
                <h2 className="text-sm font-semibold flex items-center gap-1.5">
                  <Bell className="w-4 h-4 text-sky-400" />
                  알림 리드타임
                </h2>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    ['10m', '10분 전'],
                    ['30m', '30분 전'],
                    ['1h', '1시간 전'],
                  ].map(([val, label]) => (
                    <button
                      key={val}
                      onClick={() => {
                        setLeadTime(val);
                        setToast(`알림 기준을 ${label}으로 변경했습니다.`);
                      }}
                      className={`py-2 rounded-xl text-xs font-medium border ${
                        leadTime === val
                          ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-3">
                <h2 className="text-sm font-semibold flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-emerald-400" />
                  홈 화면에 앱처럼 추가
                </h2>
                <div className="flex gap-2">
                  {[
                    ['android', 'Android'],
                    ['ios', 'iPhone (Safari)'],
                  ].map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => setPwaPlatform(key)}
                      className={`flex-1 py-1.5 rounded-lg text-xs border ${
                        pwaPlatform === key
                          ? 'bg-slate-800 border-slate-600 text-white'
                          : 'border-slate-800 text-slate-400'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {pwaPlatform === 'android'
                    ? '크롬 메뉴(⋮) → "홈 화면에 추가"를 누르면 아이콘이 생성됩니다.'
                    : 'Safari 공유 버튼(□↑) → "홈 화면에 추가"를 선택하세요.'}
                </p>
              </div>

              <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Info className="w-4 h-4" />
                  <span>광고 영역 미리보기 (추후 AdSense/AdMob 연동 자리)</span>
                </div>
                <div className="h-14 rounded-xl bg-slate-950 border border-dashed border-slate-700 flex items-center justify-center text-xs text-slate-500">
                  BANNER AD SLOT (320 × 50)
                </div>
              </div>

              <button
                onClick={resetAll}
                className="w-full py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-medium flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                저장된 상태 초기화
              </button>
            </div>
          )}
        </main>

        {/* 하단 탭 */}
        <nav className="sticky bottom-0 z-20 bg-slate-950/95 backdrop-blur border-t border-slate-800 grid grid-cols-3 py-2">
          {[
            ['schedule', '예매 일정', Calendar],
            ['radar', '취켓팅 레이더', Ticket],
            ['settings', '설정', Settings],
          ].map(([key, label, Icon]) => {
            const active = tab === key;
            return (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`flex flex-col items-center gap-1 py-1 text-xs ${
                  active ? 'text-sky-400 font-semibold' : 'text-slate-500'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* 구역 추가 모달 */}
        {addModalOpen && (
          <div className="fixed inset-0 z-40 bg-black/70 flex items-end justify-center">
            <form
              onSubmit={addRadarItem}
              className="w-full max-w-[430px] bg-slate-900 border-t border-slate-700 rounded-t-3xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-sm">모니터링 구역 추가</h3>
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="text-slate-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <select
                value={newTeam}
                onChange={(e) => setNewTeam(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm"
              >
                {Object.entries(KBO_TEAMS)
                  .filter(([k]) => k !== 'ALL')
                  .map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.name}
                    </option>
                  ))}
              </select>
              <input
                value={newGameLabel}
                onChange={(e) => setNewGameLabel(e.target.value)}
                placeholder="경기명 (예: 04/10(토) LG vs 두산)"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm"
              />
              <input
                value={newZone}
                onChange={(e) => setNewZone(e.target.value)}
                placeholder="구역 (예: 3루 레드석)"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-sky-500 text-slate-950 font-semibold text-sm"
              >
                추가하기
              </button>
            </form>
          </div>
        )}

        {/* 토스트 */}
        {toast && (
          <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-slate-800 border border-slate-600 text-white text-xs px-4 py-2 rounded-full flex items-center gap-1.5 shadow-lg">
            <Check className="w-3.5 h-3.5 text-emerald-400" />
            <span>{toast}</span>
          </div>
        )}
      </div>
    </div>
  );
}
