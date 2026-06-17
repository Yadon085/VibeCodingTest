/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { COURSES } from './data/courses';
import { Scoreboard, GameSettings, GolfHistoryRecord } from './types';
import { GolfCanvas } from './components/GolfCanvas';
import { GameUI } from './components/GameUI';
import { sounds } from './components/SoundEffects';
import { 
  Compass, 
  HelpCircle, 
  Flag, 
  Trophy, 
  ChevronRight, 
  ChevronLeft,
  Sparkles,
  Info,
  Volume2,
  VolumeX,
  Target,
  Zap,
  Play,
  Settings
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [currentHoleIndex, setCurrentHoleIndex] = useState<number>(0);
  const [currentStrokes, setCurrentStrokes] = useState<number>(0);
  const [scoreboard, setScoreboard] = useState<Scoreboard>({});
  const [resetTrigger, setResetTrigger] = useState<number>(0);
  const [isGameComplete, setIsGameComplete] = useState<boolean>(false);
  const [showTutorial, setShowTutorial] = useState<boolean>(true);
  const [showStartMenu, setShowStartMenu] = useState<boolean>(true);
  const [menuMode, setMenuMode] = useState<'main' | 'settings'>('main');
  const [history, setHistory] = useState<GolfHistoryRecord[]>([]);

  // Default game configurations
  const [settings, setSettings] = useState<GameSettings>({
    soundEnabled: true,
    guideLines: true,
    easyMode: false,
  });

  const activeHole = COURSES[currentHoleIndex];

  // Retrieve scoreboard and history from localStorage for persistence, if desired
  useEffect(() => {
    const saved = localStorage.getItem('topdown_golf_saved_scores');
    if (saved) {
      try {
        setScoreboard(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load saved scores", e);
      }
    }

    const savedHistory = localStorage.getItem('topdown_golf_history_v1');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to load history scores", e);
      }
    }
  }, []);

  // Save scores to localStorage
  const saveScoresPreserve = (newScores: Scoreboard) => {
    setScoreboard(newScores);
    localStorage.setItem('topdown_golf_saved_scores', JSON.stringify(newScores));
  };

  // Called whenever current strokes increases
  const handleStrokeUpdate = (count: number) => {
    setCurrentStrokes(count);
  };

  // Triggers when ball lands inside the cup successfully
  const handleCupIn = (finalStrokes: number) => {
    // Record score for this hole
    const updatedScores = {
      ...scoreboard,
      [activeHole.id]: finalStrokes,
    };
    saveScoresPreserve(updatedScores);

    // Check if tournament is completely cleared
    const allCleared = COURSES.every(h => updatedScores[h.id] > 0);
    if (allCleared) {
      setIsGameComplete(true);
      
      // Calculate and save overall performance to history top list
      const totalStrokes = (Object.values(updatedScores) as number[]).reduce((sum, s) => sum + s, 0);
      const totalPar = COURSES.reduce((sum, h) => sum + h.par, 0);
      const scoreDiff = totalStrokes - totalPar;
      const now = new Date();
      
      const dateStr = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      
      const newRecord: GolfHistoryRecord = {
        id: Math.random().toString(36).substring(2, 11) + Date.now().toString(),
        totalStrokes,
        scoreDiff,
        date: dateStr,
      };

      const loadedHistoryStr = localStorage.getItem('topdown_golf_history_v1');
      let loadedHistory: GolfHistoryRecord[] = [];
      if (loadedHistoryStr) {
        try {
          loadedHistory = JSON.parse(loadedHistoryStr);
        } catch (_) {}
      }

      const updatedHistory = [...loadedHistory, newRecord];
      setHistory(updatedHistory);
      localStorage.setItem('topdown_golf_history_v1', JSON.stringify(updatedHistory));
    } else {
      // Auto move to next hole if not completed, after a brief user preview
      setTimeout(() => {
        if (currentHoleIndex < COURSES.length - 1) {
          setCurrentHoleIndex(prev => prev + 1);
        }
      }, 1000);
    }
  };

  // Action handlers
  const handleResetBall = () => {
    setResetTrigger(prev => prev + 1);
  };

  const handleNextHole = () => {
    if (currentHoleIndex < COURSES.length - 1) {
      setCurrentHoleIndex(prev => prev + 1);
    }
  };

  const handlePrevHole = () => {
    if (currentHoleIndex > 0) {
      setCurrentHoleIndex(prev => prev - 1);
    }
  };

  const handleSelectHole = (idx: number) => {
    if (idx >= 0 && idx < COURSES.length) {
      setCurrentHoleIndex(idx);
    }
  };

  const handleRestartFullGame = () => {
    setScoreboard({});
    localStorage.removeItem('topdown_golf_saved_scores');
    setCurrentHoleIndex(0);
    setCurrentStrokes(0);
    setResetTrigger(prev => prev + 1);
    setIsGameComplete(false);
  };

  const handleStartGame = () => {
    setShowStartMenu(false);
    // Initialize Web Audio user interaction validation
    sounds.setEnabled(settings.soundEnabled);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-16 font-sans">
      
      {/* Aesthetic Top Club Banner */}
      <header className="bg-emerald-950 text-emerald-100 shadow-md">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-800 text-yellow-300 rounded-2xl shadow-inner shadow-black/20">
              <Compass className="w-6 h-6 animate-spin-slow" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black tracking-tight flex items-center gap-2">
                2D DRAG GOLF <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-900 border border-emerald-800 text-yellow-300">PREMIUM CLUB</span>
              </h1>
              <p className="text-xs text-emerald-300/80 font-medium">
                俯瞰（トップダウン）視点で楽しむ、引っ張りショットの本格2Dミニゴルフ
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!showStartMenu && (
              <button
                onClick={() => {
                  setShowStartMenu(true);
                }}
                className="text-xs font-bold px-5 py-2.5 bg-transparent hover:bg-emerald-900/45 text-emerald-100 rounded-full border border-emerald-500/70 transition-all cursor-pointer"
              >
                タイトルに戻る
              </button>
            )}
            <button
              onClick={handleRestartFullGame}
              id="tournament_reset_btn"
              className="text-xs font-bold px-5 py-2.5 bg-emerald-805 bg-emerald-800 hover:bg-gradient-to-r hover:from-emerald-700 hover:to-emerald-800 text-emerald-100 rounded-full border border-transparent hover:border-emerald-600 transition-all cursor-pointer shadow-md"
            >
              スコアをリセット
            </button>
          </div>
        </div>
      </header>

      {/* Start Menu Overlay */}
      <AnimatePresence>
        {showStartMenu && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-emerald-950/98 backdrop-blur-xl flex items-center justify-center p-4 overflow-y-auto"
          >
            <div className="w-full max-w-2xl bg-slate-900 border border-emerald-900/40 rounded-3xl p-6 md:p-10 shadow-2xl relative my-auto">
              
              {/* Outer decorative ring */}
              <div className="absolute -top-12 -left-12 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-yellow-500/10 rounded-full blur-3xl pointer-events-none" />

              {menuMode === 'main' ? (
                <>
                  {/* Title Section */}
                  <div className="text-center mb-8">
                    <div className="inline-flex p-4 bg-emerald-800/30 text-yellow-300 rounded-2xl shadow-xl shadow-black/40 mb-4 animate-bounce">
                      <Compass className="w-10 h-10" />
                    </div>
                    <h1 className="text-3xl md:text-5xl font-black text-white tracking-wider flex items-center justify-center gap-1">
                      2D DRAG GOLF
                    </h1>
                    <p className="text-xs md:text-sm text-yellow-300 font-bold tracking-widest uppercase mt-1">
                      PREMIUM TOURNAMENT
                    </p>
                    <p className="text-xs text-gray-400 mt-3 max-w-md mx-auto leading-relaxed">
                      引っ張りショットで攻略する本格2Dミニゴルフ。<br />
                      傾斜グリーン、ブースター、バンカー、ウォーターハザードを乗り越えろ！
                    </p>
                  </div>

                  {/* Quick Instructions list */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-8">
                    <div className="bg-slate-950/60 p-3 rounded-xl border border-white/5 text-center">
                      <Target className="w-5 h-5 text-emerald-400 mx-auto mb-1.5" />
                      <span className="block text-xs font-bold text-gray-300">① 引っ張る</span>
                      <span className="block text-[10px] text-gray-500 mt-0.5">ボールを逆方向に引いて狙います</span>
                    </div>
                    <div className="bg-slate-950/60 p-3 rounded-xl border border-white/5 text-center">
                      <Zap className="w-5 h-5 text-yellow-400 mx-auto mb-1.5" />
                      <span className="block text-xs font-bold text-gray-300">② ブースト</span>
                      <span className="block text-[10px] text-gray-500 mt-0.5">ダッシュ板に乗せて高速加速！</span>
                    </div>
                    <div className="bg-slate-950/60 p-3 rounded-xl border border-white/5 text-center">
                      <Flag className="w-5 h-5 text-rose-400 mx-auto mb-1.5" />
                      <span className="block text-xs font-bold text-gray-300">③ カップイン</span>
                      <span className="block text-[10px] text-gray-500 mt-0.5">優しいスピードでピンに沈めよう</span>
                    </div>
                  </div>

                  {/* Primary Start and Settings Buttons */}
                  <div className="flex flex-col gap-3">
                    <button
                      onClick={handleStartGame}
                      className="w-full flex items-center justify-center gap-3 cursor-pointer py-4 bg-emerald-500 hover:bg-emerald-400 active:scale-98 text-white font-black text-lg rounded-2xl shadow-xl shadow-emerald-950/50 hover:shadow-emerald-400/20 transition-all border border-emerald-400"
                    >
                      <Play className="w-5 h-5 fill-current" />
                      ゲームを始める / PLAY TOURNAMENT
                    </button>

                    <button
                      onClick={() => setMenuMode('settings')}
                      className="w-full flex items-center justify-center gap-3 cursor-pointer py-3.5 bg-slate-800 hover:bg-slate-700 active:scale-98 text-slate-200 font-bold text-base rounded-2xl shadow-md hover:shadow-slate-700/10 transition-all border border-slate-700"
                    >
                      <Settings className="w-5 h-5 text-emerald-400" />
                      設定を変更する / SETTINGS
                    </button>
                  </div>
                </>
              ) : (
                <>
                  {/* Settings Page Title Section */}
                  <div className="text-center mb-6">
                    <div className="inline-flex p-3 bg-emerald-850/40 text-emerald-400 rounded-2xl shadow-lg mb-3">
                      <Settings className="w-8 h-8" />
                    </div>
                    <h2 className="text-2xl md:text-3xl font-black text-white tracking-wider">
                      設定 / GAME SETTINGS
                    </h2>
                    <p className="text-xs text-gray-400 mt-1">
                      プレイスタイルやゲーム物理の各種カスタマイズ
                    </p>
                  </div>

                  {/* Game Settings Deck */}
                  <div className="bg-slate-950/80 rounded-2xl p-5 border border-emerald-900/30 mb-8 flex flex-col gap-4">
                    {/* 1. Mute/Unmute */}
                    <div className="flex justify-between items-center bg-white/5 p-3 rounded-xl hover:bg-white/10 transition-colors">
                      <div className="flex items-center gap-3">
                        {settings.soundEnabled ? (
                          <Volume2 className="w-5 h-5 text-emerald-400" />
                        ) : (
                          <VolumeX className="w-5 h-5 text-gray-500" />
                        )}
                        <div>
                          <span className="block text-sm font-semibold text-white">音響効果 ＆ 自然の環境音</span>
                          <span className="block text-[10px] text-gray-400">爽快ショット音と小鳥のさえずり</span>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          const updated = !settings.soundEnabled;
                          setSettings(prev => ({ ...prev, soundEnabled: updated }));
                          sounds.setEnabled(updated);
                        }}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          settings.soundEnabled ? 'bg-emerald-500' : 'bg-slate-700'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                            settings.soundEnabled ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    {/* 2. Helper guides */}
                    <div className="flex justify-between items-center bg-white/5 p-3 rounded-xl hover:bg-white/10 transition-colors">
                      <div className="flex items-center gap-3">
                        <Target className="w-5 h-5 text-yellow-400" />
                        <div>
                          <span className="block text-sm font-semibold text-white">予測ガイドライン表示</span>
                          <span className="block text-[10px] text-gray-400">狙いを定めやすいリアルタイム軌道線</span>
                        </div>
                      </div>
                      <button
                        onClick={() => setSettings(prev => ({ ...prev, guideLines: !prev.guideLines }))}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          settings.guideLines ? 'bg-emerald-500' : 'bg-slate-700'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                            settings.guideLines ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    {/* 3. Easy Physics */}
                    <div className="flex justify-between items-center bg-white/5 p-3 rounded-xl hover:bg-white/10 transition-colors">
                      <div className="flex items-center gap-3">
                        <Sparkles className="w-5 h-5 text-cyan-400" />
                        <div>
                          <span className="block text-sm font-semibold text-white">初心者向けイージーモード</span>
                          <span className="block text-[10px] text-gray-400">カップが少し広くなり、摩擦が軽減します</span>
                        </div>
                      </div>
                      <button
                        onClick={() => setSettings(prev => ({ ...prev, easyMode: !prev.easyMode }))}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          settings.easyMode ? 'bg-emerald-500' : 'bg-slate-700'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                            settings.easyMode ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Return Back Button */}
                  <button
                    onClick={() => setMenuMode('main')}
                    className="w-full flex items-center justify-center gap-2 cursor-pointer py-3.5 bg-emerald-600 hover:bg-emerald-500 active:scale-98 text-white font-bold text-base rounded-2xl shadow-md transition-all border border-emerald-500 animate-pulse"
                  >
                    設定を保存して戻る / SAVE & BACK
                  </button>
                </>
              )}

              <div className="text-center mt-6">
                <span className="text-[10px] text-gray-600 font-mono tracking-widest uppercase">
                  HEIWA GOLF CLUBS SYSTEM CORP © 2026
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Game Interface Container */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 mt-8 flex flex-col gap-6">
        


        {/* The Golf Field Canvas Stage container */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          
          {/* Main Stage (Left / 3 cols) */}
          <div className="lg:col-span-3 flex flex-col gap-4">
            
            {/* Nav Arrows & Level Selection Title */}
            <div className="flex items-center justify-between px-3 py-1 text-sm font-bold text-slate-600">
              <button
                onClick={handlePrevHole}
                id="prev_hole_arrow_btn"
                disabled={currentHoleIndex === 0}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-white hover:shadow-sm border border-transparent text-slate-600 hover:text-emerald-600 disabled:opacity-20 disabled:pointer-events-none transition-all cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 shrink-0" /> 前のホール
              </button>

              <span className="text-xs font-bold text-slate-500 bg-slate-100/80 px-4 py-1.5 rounded-full border border-slate-200/40 shadow-[inset_0_1px_2px_rgba(0,0,0,0.02)]">
                ベストスコア: {scoreboard[activeHole.id] ? `${scoreboard[activeHole.id]}打` : '未クリア'}
              </span>

              <button
                onClick={handleNextHole}
                id="next_hole_arrow_btn"
                disabled={currentHoleIndex === COURSES.length - 1}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-white hover:shadow-sm border border-transparent text-slate-600 hover:text-emerald-600 disabled:opacity-20 disabled:pointer-events-none transition-all cursor-pointer"
              >
                次のホール <ChevronRight className="w-4 h-4 shrink-0" />
              </button>
            </div>

            {/* Canvas Core Graphic element */}
            <GolfCanvas
              hole={activeHole}
              settings={settings}
              onStroke={handleStrokeUpdate}
              onCupIn={handleCupIn}
              resetTrigger={resetTrigger}
              allHoles={COURSES}
              scoreboard={scoreboard}
            />
          </div>

          {/* Quick tips panel sidebar */}
          <div className="lg:col-span-1 hidden lg:flex flex-col gap-5">
            <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-xl/5">
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                <Trophy className="w-4 h-4 text-emerald-600" /> PRO SCORE TIPS
              </h3>
              <p className="text-xs text-neutral-500 leading-relaxed">
                カップに入れるためのボール速度（勢い）に気を付けましょう。打つ力が強すぎると、カップを通り抜けてしまいます！優しくパッティングするように狙おう。
              </p>
              
              <div className="mt-4 flex flex-col gap-2">
                <div className="flex justify-between items-center text-xs p-2 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="font-semibold text-gray-600">イーグル (Eagle)</span>
                  <span className="text-blue-600 font-extrabold font-mono">PAR - 2</span>
                </div>
                <div className="flex justify-between items-center text-xs p-2 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="font-semibold text-gray-600">バーディー (Birdie)</span>
                  <span className="text-teal-600 font-extrabold font-mono">PAR - 1</span>
                </div>
                <div className="flex justify-between items-center text-xs p-2 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="font-semibold text-gray-600">パー (Par)</span>
                  <span className="text-emerald-600 font-bold font-mono">EVEN</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* HUD control deck, scores tables */}
        <GameUI
          hole={activeHole}
          allHoles={COURSES}
          currentHoleIndex={currentHoleIndex}
          currentStrokes={currentStrokes}
          scoreboard={scoreboard}
          settings={settings}
          setSettings={setSettings}
          onResetBall={handleResetBall}
          onNextHole={handleNextHole}
          onPrevHole={handlePrevHole}
          onSelectHole={handleSelectHole}
          onRestartFullGame={handleRestartFullGame}
          isGameComplete={isGameComplete}
          onOpenSettings={() => {
            setMenuMode('settings');
            setShowStartMenu(true);
          }}
          history={history}
          onClearHistory={() => {
            setHistory([]);
            localStorage.removeItem('topdown_golf_history_v1');
          }}
        />
      </main>
    </div>
  );
}

