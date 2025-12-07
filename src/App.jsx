import { useState } from 'react';
import { GameProvider, useGame } from './context/GameContext';
import Setup from './components/Setup';
import GameBoard from './components/GameBoard';
import Verification from './components/Verification';
import ErrorBoundary from './components/ErrorBoundary';
import './App.css';

const SnowEffect = () => {
  const snowflakes = Array.from({ length: 50 }).map((_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    animationDuration: `${Math.random() * 3 + 5}s`, // Slower fall (5-8s)
    animationDelay: `${Math.random() * 5}s`,
    width: `${Math.random() * 5 + 3}px`,
    height: `${Math.random() * 5 + 3}px`,
    opacity: Math.random() * 0.5 + 0.3
  }));

  return (
    <div className="snow-container no-print">
      {snowflakes.map((flake) => (
        <div
          key={flake.id}
          className="snowflake"
          style={{
            left: flake.left,
            width: flake.width,
            height: flake.height,
            opacity: flake.opacity,
            animationDuration: flake.animationDuration,
            animationDelay: flake.animationDelay,
          }}
        />
      ))}
    </div>
  );
};

function AppContent() {
  const { gameStarted, setGameStarted } = useGame();
  const [currentView, setCurrentView] = useState('setup'); // 'setup', 'game', 'verify'

  const handleStartGame = () => {
    setGameStarted(true);
    setCurrentView('game');
  };

  const handleExitGame = () => {
    setCurrentView('setup');
  };

  return (
    <div className="app">
      <SnowEffect />

      {/* Navigation Menu (solo visible cuando el juego ha comenzado) */}
      {gameStarted && currentView !== 'setup' && (
        <nav className="app-nav no-print">
          <button
            className={currentView === 'game' ? 'active' : ''}
            onClick={() => setCurrentView('game')}
          >
            🎮 Juego
          </button>
          <button
            className={currentView === 'verify' ? 'active' : ''}
            onClick={() => setCurrentView('verify')}
          >
            🔍 Verificar
          </button>
        </nav>
      )}

      {/* Views */}
      {currentView === 'setup' && <Setup onStart={handleStartGame} />}
      {currentView === 'game' && <GameBoard onExit={handleExitGame} />}
      {currentView === 'verify' && <Verification onBack={() => setCurrentView('game')} />}
    </div>
  );
}

export default function App() {
  return (
    <GameProvider>
      <ErrorBoundary>
        <AppContent />
      </ErrorBoundary>
    </GameProvider>
  );
}
