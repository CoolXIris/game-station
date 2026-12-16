import { useCallback, useEffect, useState } from 'react';
import { AchievementsView } from './components/AchievementsView';
import { HubView } from './components/HubView';
import { MinesweeperView } from './components/MinesweeperView';
import { Navbar, type ActiveTab } from './components/Navbar';
import { NonogramView } from './components/NonogramView';
import { SkinsGalleryView } from './components/SkinsGalleryView';
import { SudokuView } from './components/SudokuView';
import { TypingShooterView } from './components/TypingShooterView';
import {
  loadActiveSudokuGame,
  loadPlayerProgress,
  recordMinesweeperWin,
  recordNonogramWin,
  recordSudokuLoss,
  recordSudokuWin,
  recordTypingRun,
  savePlayerProgress,
  spendSudokuHintToken,
} from './systems/progressStorage';
import { getSkinById } from './systems/skins';
import type {
  MinesweeperDifficulty,
  NonogramSizeTier,
  PlayableGameId,
  PlayerProgressState,
  SudokuDifficulty,
  TypingDifficulty,
} from './types/gameStation';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('hub');
  const [progress, setProgress] = useState<PlayerProgressState>(() => loadPlayerProgress());

  useEffect(() => {
    savePlayerProgress(progress);
  }, [progress]);

  const handleEquipSkin = useCallback((skinId: string) => {
    const skin = getSkinById(skinId);
    setProgress((prev) => {
      if (!prev.unlockedSkins.includes(skinId) || skin.id !== skinId) return prev;
      return {
        ...prev,
        equippedSkinByGame: {
          ...prev.equippedSkinByGame,
          [skin.gameId]: skinId,
        },
      };
    });
  }, []);

  const handleGameWon = useCallback(
    (result: {
      difficulty: SudokuDifficulty;
      durationSeconds: number;
      mistakes: number;
      hintsUsed: number;
    }) => {
      const outcome = recordSudokuWin(progress, result);
      setProgress(outcome.nextState);
      return outcome;
    },
    [progress]
  );

  const handleMinesweeperWon = useCallback(
    (result: { difficulty: MinesweeperDifficulty; durationSeconds: number }) => {
      const outcome = recordMinesweeperWin(progress, result);
      setProgress(outcome.nextState);
      return outcome;
    },
    [progress]
  );

  const handleNonogramWon = useCallback(
    (result: { puzzleId: string; tier: NonogramSizeTier; durationSeconds: number }) => {
      const outcome = recordNonogramWin(progress, result);
      setProgress(outcome.nextState);
      return outcome;
    },
    [progress]
  );

  const handleGameLost = useCallback(() => {
    setProgress((prev) => recordSudokuLoss(prev));
  }, []);

  const handleSpendHintToken = useCallback(() => {
    const nextProgress = spendSudokuHintToken(progress);
    if (!nextProgress) return false;
    setProgress(nextProgress);
    return true;
  }, [progress]);

  const handleTypingRunFinished = useCallback(
    (result: {
      difficulty: TypingDifficulty;
      won: boolean;
      score: number;
      wpm: number;
      wordsDestroyed: number;
    }) => {
      const outcome = recordTypingRun(progress, result);
      setProgress(outcome.nextState);
      return outcome;
    },
    [progress]
  );

  const savedGame = activeTab === 'hub' ? loadActiveSudokuGame() : null;

  return (
    <div className="app-shell">
      <Navbar activeTab={activeTab} onChangeTab={setActiveTab} progress={progress} />

      <main className={`main-container ${activeTab === 'typing-shooter' ? 'main-container-typing' : ''}`}>
        {activeTab === 'hub' && (
          <HubView
            progress={progress}
            savedGame={savedGame}
            onPlayGame={(gameId: PlayableGameId) => setActiveTab(gameId)}
            onOpenAchievements={() => setActiveTab('achievements')}
            onOpenSkins={() => setActiveTab('skins')}
          />
        )}

        {activeTab === 'sudoku' && (
          <SudokuView
            progress={progress}
            onGameWon={handleGameWon}
            onGameLost={handleGameLost}
            onSpendHintToken={handleSpendHintToken}
            onEquipSkin={handleEquipSkin}
            onOpenSkins={() => setActiveTab('skins')}
          />
        )}

        {activeTab === 'minesweeper' && (
          <MinesweeperView
            progress={progress}
            onGameWon={handleMinesweeperWon}
            onGameLost={handleGameLost}
            onEquipSkin={handleEquipSkin}
          />
        )}

        {activeTab === 'nonogram' && (
          <NonogramView
            progress={progress}
            onGameWon={handleNonogramWon}
            onEquipSkin={handleEquipSkin}
          />
        )}

        {activeTab === 'typing-shooter' && (
          <TypingShooterView
            progress={progress}
            onRunFinished={handleTypingRunFinished}
            onEquipSkin={handleEquipSkin}
            onOpenSkins={() => setActiveTab('skins')}
          />
        )}

        {activeTab === 'achievements' && (
          <AchievementsView
            progress={progress}
            onEquipSkin={handleEquipSkin}
            onPlayGame={(gameId) => setActiveTab(gameId)}
          />
        )}

        {activeTab === 'skins' && (
          <SkinsGalleryView
            progress={progress}
            onEquipSkin={handleEquipSkin}
            onGoToAchievements={() => setActiveTab('achievements')}
          />
        )}
      </main>
    </div>
  );
}

export default App;
