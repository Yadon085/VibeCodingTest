/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Hole, Scoreboard, GameSettings, GolfHistoryRecord } from '../types';
import { 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Eye, 
  EyeOff, 
  Sparkles, 
  Trophy, 
  HelpCircle, 
  CheckCircle,
  HelpCircle as HelpIcon,
  ChevronsRight,
  ArrowRight,
  RefreshCw,
  Gift,
  Flame,
  Award,
  Target,
  Settings
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface GameUIProps {
  hole: Hole;
  allHoles: Hole[];
  currentHoleIndex: number;
  currentStrokes: number;
  scoreboard: Scoreboard;
  settings: GameSettings;
  setSettings: React.Dispatch<React.SetStateAction<GameSettings>>;
  onResetBall: () => void;
  onNextHole: () => void;
  onPrevHole: () => void;
  onSelectHole: (idx: number) => void;
  onRestartFullGame: () => void;
  isGameComplete: boolean;
  onOpenSettings: () => void;
  history: GolfHistoryRecord[];
  onClearHistory: () => void;
}

export const GameUI: React.FC<GameUIProps> = ({
  hole,
  allHoles,
  currentHoleIndex,
  currentStrokes,
  scoreboard,
  settings,
  setSettings,
  onResetBall,
  onNextHole,
  onPrevHole,
  onSelectHole,
  onRestartFullGame,
  isGameComplete,
  onOpenSettings,
  history,
  onClearHistory,
}) => {
  // Calculate scores
  const totalStrokes = (Object.values(scoreboard) as number[]).reduce((sum: number, s: number) => sum + s, 0);
  const totalPar = allHoles.reduce((sum, h) => sum + h.par, 0);
  const scoreDiff = totalStrokes - totalPar;

  // Formatting strings
  const getScoreTerm = (strokes: number, par: number) => {
    if (strokes === 0) return '-';
    const diff = strokes - par;
    if (strokes === 1) return 'ホールインワン！ 🎯';
    if (diff === -3) return 'アルバトロス 🦅';
    if (diff === -2) return 'イーグル 🦅';
    if (diff === -1) return 'バーディー 🐦';
    if (diff === 0) return 'パー ✊';
    if (diff === 1) return 'ボギー 🪵';
    if (diff === 2) return 'ダブルボギー 🪵🪵';
    return `+${diff} ボギー`;
  };

  // Performance ranking
  const getOverallRank = () => {
    if (totalStrokes <= totalPar - 3) return { label: 'レジェンド・ゴルファー (SSS)', desc: 'プロを遥かに超える神業！パーフェクトプレイングです！', color: 'from-amber-400 to-orange-500' };
    if (totalStrokes <= totalPar) return { label: 'プロフェッショナル (S)', desc: '完璧なコースマネジメント。最高のスコアです！', color: 'from-purple-500 to-pink-500' };
    if (totalStrokes <= totalPar + 4) return { label: 'アマチュア達人 (A)', desc: '極めてスマートな引きと方向コントロールです。良スコア！', color: 'from-blue-500 to-cyan-400' };
    if (totalStrokes <= totalPar + 8) return { label: 'レギュラー会員 (B)', desc: '安定したゴルフです。さらにバンカーを避けて上位へ！', color: 'from-emerald-500 to-teal-400' };
    return { label: 'ビギナー (C)', desc: '池や壁を注意しながら、ベストスコアを目指そう！', color: 'from-slate-500 to-gray-400' };
  };

  const rank = getOverallRank();

  return (
    <div className="flex flex-col gap-6 w-full max-w-7xl mx-auto px-4 lg:px-0">
      
      {/* 1. Header Toolbar (Current Hole Info & Main HUD stats) */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 p-5 rounded-3xl bg-white border border-gray-100 shadow-xl/5">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider">
            <Flame className="w-3.5 h-3.5" /> Hole {hole.id} / {allHoles.length}
          </span>
          <h2 className="text-xl md:text-2xl font-black text-gray-900 mt-1 flex items-center gap-2">
            {hole.name}
          </h2>
          <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-500 font-medium">
            <span className="font-bold text-gray-700 bg-neutral-100 px-2 py-0.5 rounded">PAR {hole.par}</span>
            <span>•</span>
            <span>難易度: <span className="text-orange-500 font-bold">{'★'.repeat(Math.min(hole.id, 5))}</span></span>
          </div>
        </div>

        {/* HUD Live Stats card */}
        <div className="flex items-center gap-3 sm:gap-6 ml-auto md:ml-0">
          <div className="flex flex-col items-center bg-gray-50 px-4 py-2 rounded-2xl border border-gray-100 min-w-20 md:min-w-24">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">打数 / Strokes</span>
            <span className="text-2xl font-black text-emerald-600 animate-duration-300">
              {currentStrokes}
            </span>
          </div>

          <div className="flex flex-col items-center bg-gray-50 px-4 py-2 rounded-2xl border border-gray-100 min-w-20 md:min-w-24">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">合計 / Total</span>
            <span className="text-2xl font-black text-neutral-800">
              {totalStrokes}
            </span>
          </div>
          
          <div className="flex flex-col items-center bg-gray-50 px-4 py-2 rounded-2xl border border-gray-100 min-w-20 md:min-w-24">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">スコア / Score</span>
            <span className={`text-2xl font-black ${scoreDiff <= 0 ? (scoreDiff === 0 ? 'text-gray-600' : 'text-blue-600') : 'text-rose-500'}`}>
              {scoreDiff === 0 ? 'E' : scoreDiff > 0 ? `+${scoreDiff}` : scoreDiff}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Primary layout splits: Settings rail + Help text */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        
        {/* Left column Settings panel */}
        <div className="md:col-span-1 flex flex-col gap-5">
          <div className="bg-slate-950/80 p-5 rounded-3xl border border-emerald-900/30 flex flex-col gap-4 shadow-xl/10 text-white">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Settings className="w-4 h-4 text-emerald-400" /> 設定 / Options
            </h3>

            <button
              onClick={onOpenSettings}
              id="open_settings_panel_btn"
              className="w-full flex items-center justify-center gap-2.5 py-4 px-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:scale-98 text-white text-sm font-black transition-all cursor-pointer border border-emerald-500/30 shadow-lg shadow-emerald-950/40"
            >
              <Settings className="w-4 h-4 animate-spin-slow" />
              設定
            </button>

            <hr className="border-white/10" />

            {/* Interaction Utility Buttons */}
            <div className="flex flex-col gap-2">
              <button
                onClick={onResetBall}
                id="reset_ball_btn"
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 active:scale-98 text-white text-sm font-bold transition-all cursor-pointer border border-white/10 shadow-black/5"
              >
                <RotateCcw className="w-4 h-4 text-emerald-400" />
                打つ前の位置に戻す
              </button>
            </div>
          </div>
        </div>

        {/* Middle and Right columns: Course description + Selection */}
        <div className="md:col-span-3 flex flex-col gap-5">
          {/* Quick Hole Picker toolbar */}
          <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-xl/5">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
              コースセレクト / Select Hole
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {allHoles.map((h, i) => {
                const score = scoreboard[h.id] || 0;
                const isSelected = i === currentHoleIndex;
                const isPlayed = score > 0;

                return (
                  <button
                    key={h.id}
                    id={`hole_picker_${h.id}`}
                    onClick={() => onSelectHole(i)}
                    className={`relative px-4 py-3 rounded-2xl flex flex-col items-center min-w-16 gap-1 border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-600/15 font-bold scale-102'
                        : isPlayed
                          ? 'bg-emerald-50/50 border-emerald-100 text-emerald-800'
                          : 'bg-gray-50 border-gray-200 text-gray-500 hover:bg-gray-100'
                    }`}
                  >
                    <span className="text-[10px] font-bold uppercase">Hole {h.id}</span>
                    <span className="text-base font-black">
                      {isPlayed ? `${score}打` : '-'}
                    </span>
                    {isPlayed && (
                      <span className={`text-[9px] absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full ${isSelected ? 'bg-white text-emerald-600' : 'bg-emerald-200 text-emerald-800'} font-black`}>
                        {score - h.par === 0 ? 'E' : score - h.par > 0 ? `+${score - h.par}` : score - h.par}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Live Scorecard Summary bottom section */}
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xl/5 overflow-hidden">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
          <Trophy className="w-4 h-4 text-yellow-500" />
          全コース・スコアカード / Live Scorecard Overview
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[500px]">
            <thead>
              <tr className="border-b border-gray-100 text-xs font-bold text-gray-400 bg-neutral-55/65">
                <th className="py-2.5 px-3">ホール (HOLE)</th>
                <th className="py-2.5 px-3">基準打数 (PAR)</th>
                <th className="py-2.5 px-3">記録 (STROKES)</th>
                <th className="py-2.5 px-3">判定 (RESULT)</th>
                <th className="py-2.5 px-3 text-right">ステータス</th>
              </tr>
            </thead>
            <tbody className="text-xs md:text-sm">
              {allHoles.map((h, i) => {
                const score = scoreboard[h.id] || 0;
                const isCurrent = i === currentHoleIndex;
                const scoreTerm = getScoreTerm(score, h.par);
                const isOverPar = score - h.par > 0;
                const isUnderPar = score - h.par < 0;

                return (
                  <tr 
                    key={h.id} 
                    className={`border-b border-gray-100 transition-colors ${
                      isCurrent ? 'bg-emerald-50/30' : 'hover:bg-neutral-50/40'
                    }`}
                  >
                    <td className="py-3 px-3 font-semibold text-gray-900">
                      {h.name} {isCurrent && <span className="ml-2 inline-block px-1.5 py-0.5 rounded bg-emerald-500 text-white text-[9px] font-bold">PLAYING</span>}
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-gray-600">
                      PAR {h.par}
                    </td>
                    <td className="py-3 px-3 font-mono font-black text-gray-800">
                      {score > 0 ? `${score} 打` : '--'}
                    </td>
                    <td className="py-3 px-3">
                      {score > 0 ? (
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                          score - h.par < 0 
                            ? 'bg-blue-50 text-blue-700' 
                            : score - h.par === 0 
                              ? 'bg-emerald-50 text-emerald-700' 
                              : 'bg-amber-50 text-amber-700'
                        }`}>
                          {scoreTerm}
                        </span>
                      ) : (
                        <span className="text-gray-300">-</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right">
                      {score > 0 ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 font-bold text-xs">
                          <CheckCircle className="w-3.5 h-3.5" /> 完了
                        </span>
                      ) : (
                        <span className="text-gray-400 text-xs">未挑戦</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3.5. Past Top 5 Leaderboard section */}
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xl/5 overflow-hidden">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-500" />
            過去のスコア TOP5 ランキング / All-Time Best Scores
          </h3>
          {history.length > 0 && (
            <button
              onClick={onClearHistory}
              className="text-[10px] font-bold text-rose-500 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-3 py-1 rounded-full border border-rose-200/30 transition-all cursor-pointer"
            >
              ランキング履歴をリセット
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="text-center py-8 text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200/80">
            <Trophy className="w-8 h-8 mx-auto text-slate-300 opacity-60 mb-2" />
            <p className="text-xs font-medium">まだクリア履歴がありません。全5ホールクリアして、最初の記録を刻みましょう！🏌️‍♂️</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[500px]">
              <thead>
                <tr className="border-b border-gray-100 text-xs font-bold text-gray-400 bg-neutral-55/65">
                  <th className="py-2.5 px-3 w-16">順位</th>
                  <th className="py-2.5 px-3">合計打数</th>
                  <th className="py-2.5 px-3">トータルスコア</th>
                  <th className="py-2.5 px-3">クリア日時</th>
                </tr>
              </thead>
              <tbody className="text-xs md:text-sm">
                {[...history]
                  .sort((a, b) => {
                    if (a.totalStrokes !== b.totalStrokes) {
                      return a.totalStrokes - b.totalStrokes;
                    }
                    return new Date(b.date).getTime() - new Date(a.date).getTime();
                  })
                  .slice(0, 5)
                  .map((record, index) => {
                    const totalPar = allHoles.reduce((sum, h) => sum + h.par, 0);
                    const diff = record.totalStrokes - totalPar;
                    const diffText = diff === 0 ? 'EVEN' : diff > 0 ? `+${diff}` : `${diff}`;
                    const medColor = index === 0 ? 'bg-yellow-105 bg-yellow-100 text-yellow-800 border-yellow-200 font-black' : index === 1 ? 'bg-slate-200 text-slate-800 border-slate-300 font-bold' : index === 2 ? 'bg-amber-100 text-amber-800 border-amber-200 font-bold' : 'bg-slate-100 text-slate-650 border-slate-200';
                    const diffBadgeColor = diff < 0 ? 'bg-blue-50 text-blue-700 font-extrabold border-blue-100' : diff === 0 ? 'bg-emerald-50 text-emerald-700 font-bold border-emerald-100' : 'bg-rose-50 text-rose-700 border-rose-100';

                    return (
                      <tr key={record.id} className="border-b border-gray-100 hover:bg-neutral-50/45 transition-colors">
                        <td className="py-3 px-3">
                          <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-[11px] border ${medColor}`}>
                            {index + 1}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-mono font-black text-slate-800 text-base">
                          {record.totalStrokes} <span className="text-xs text-slate-400 font-medium">打</span>
                        </td>
                        <td className="py-3 px-3">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border ${diffBadgeColor}`}>
                            {diffText}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-slate-500 font-medium">
                          {record.date}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 4. Complete Grand Victory/Achievement Overlay Modal */}
      <AnimatePresence>
        {isGameComplete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/90 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', damping: 20 }}
              className="relative w-full max-w-xl bg-white rounded-4xl p-8 border border-neutral-100 shadow-2xl overflow-hidden"
            >
              {/* Confetti Ribbon Banner Graphic inside modal */}
              <div className="absolute top-0 left-0 w-full h-3 bg-gradient-to-r from-yellow-400 via-emerald-500 to-blue-500" />
              
              <div className="text-center mt-4">
                <div className="inline-flex p-4 rounded-3xl bg-amber-50 text-amber-500 mb-4 animate-bounce">
                  <Award className="w-12 h-12" />
                </div>
                
                <h2 className="text-3xl font-black text-gray-900 tracking-tight">
                  全ホールクリア！🎉
                </h2>
                <p className="text-sm font-medium text-gray-500 mt-1">
                  おめでとうございます！すべてのコースを攻略しました！
                </p>

                {/* Score Stats grid inside victory panel */}
                <div className="grid grid-cols-2 gap-4 my-6">
                  <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-100 text-center">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">合計パット数</span>
                    <span className="text-3xl font-black text-gray-800">{totalStrokes} 打</span>
                  </div>

                  <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-100 text-center">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">総合スコア</span>
                    <span className={`text-3xl font-black ${scoreDiff <= 0 ? (scoreDiff === 0 ? 'text-emerald-600' : 'text-blue-600') : 'text-rose-500'}`}>
                      {scoreDiff === 0 ? 'EVEN' : scoreDiff > 0 ? `+${scoreDiff}` : scoreDiff}
                    </span>
                  </div>
                </div>

                {/* Custom feedback card */}
                <div className={`p-5 rounded-3xl bg-gradient-to-br ${rank.color} text-white text-left shadow-lg`}>
                  <span className="text-[10px] uppercase font-bold tracking-widest bg-white/20 px-2 py-0.5 rounded-full">
                    プレイヤーランク / RANK
                  </span>
                  <h3 className="text-xl font-black mt-1">{rank.label}</h3>
                  <p className="text-xs font-medium opacity-90 mt-1.5 leading-relaxed">
                    {rank.desc}
                  </p>
                </div>

                {/* Navigation / restart actions */}
                <div className="flex flex-col sm:flex-row items-center gap-3 mt-8">
                  <button
                    onClick={onRestartFullGame}
                    id="restart_game_full"
                    className="w-full sm:flex-1 py-4 px-6 rounded-2xl bg-neutral-900 hover:bg-neutral-800 text-white font-extrabold transition-all text-sm flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-neutral-900/10"
                  >
                    <RefreshCw className="w-4 h-4" />
                    最初からもう一度遊ぶ
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
