
import { useState, useEffect, useRef } from 'react';
import { useGame } from '../context/GameContext';
import ConfirmModal from './ConfirmModal';
import './GameBoard.css';

export default function GameBoard({ onBack }) {
    const {
        players,
        drawnIds,
        currentCard,
        drawCard,
        resetGame,
        autoMode,
        setAutoMode,
        timerInterval,
        setTimerInterval,
        isPaused,
        setIsPaused
    } = useGame();

    const [history, setHistory] = useState([]);
    const [isDrawing, setIsDrawing] = useState(false);
    const [timeLeft, setTimeLeft] = useState(timerInterval);
    const [modalConfig, setModalConfig] = useState({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: () => { }
    });
    const timerRef = useRef(null);

    const remainingCount = players.length - drawnIds.length;

    const handleDraw = () => {
        if (isDrawing || remainingCount === 0) return;

        setIsDrawing(true);

        // Animación de "barajar"
        setTimeout(() => {
            const drawn = drawCard();
            if (drawn) {
                setHistory(prev => [drawn, ...prev].slice(0, 5));
            }
            setIsDrawing(false);

            // Reset timer in auto mode
            if (autoMode && !isPaused) {
                setTimeLeft(timerInterval);
            }
        }, 1500);
    };

    // Auto-play timer effect
    useEffect(() => {
        if (!autoMode || isPaused || isDrawing || remainingCount === 0) {
            return;
        }

        // Countdown timer
        timerRef.current = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    handleDraw();
                    return timerInterval;
                }
                return prev - 1;
            });
        }, 1000);

        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
        };
    }, [autoMode, isPaused, isDrawing, remainingCount, timerInterval]);

    // Reset timeLeft when interval changes
    useEffect(() => {
        setTimeLeft(timerInterval);
    }, [timerInterval]);

    // Spacebar behavior: Manual = draw, Auto = pause/resume
    useEffect(() => {
        const handleKeyPress = (e) => {
            if (e.code === 'Space') {
                e.preventDefault();

                if (autoMode) {
                    // In auto mode: pause/resume
                    setIsPaused(prev => !prev);
                } else {
                    // In manual mode: draw
                    if (!isDrawing && remainingCount > 0) {
                        handleDraw();
                    }
                }
            }
        };

        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, [autoMode, isDrawing, remainingCount, isPaused]);

    const handleReset = () => {
        setModalConfig({
            isOpen: true,
            title: '🔄 Reiniciar Juego',
            message: '¿Seguro que quieres reiniciar el juego? Se perderá todo el progreso actual.',
            onConfirm: () => {
                resetGame();
                setHistory([]);
                setTimeLeft(timerInterval);
                setModalConfig(prev => ({ ...prev, isOpen: false }));
            }
        });
    };

    const closeModal = () => {
        setModalConfig(prev => ({ ...prev, isOpen: false }));
    };

    const togglePause = () => {
        setIsPaused(prev => !prev);
    };

    return (
        <div className="gameboard-container">
            {/* Header */}
            <header className="gameboard-header no-print">
                <h1>🎉 Bingo navideño Cañada las Eras 2025</h1>
                <div className="header-actions">
                    <button className="btn-secondary" onClick={handleReset}>
                        🔄 Reiniciar
                    </button>
                    <button className="btn-secondary" onClick={onExit}>
                        ⚙️ Config
                    </button>
                </div>
            </header>

            {/* Mode Controls */}
            <div className="mode-controls no-print">
                <div className="mode-selector">
                    <button
                        className={`mode-btn ${!autoMode ? 'active' : ''}`}
                        onClick={() => setAutoMode(false)}
                    >
                        👆 Manual
                    </button>
                    <button
                        className={`mode-btn ${autoMode ? 'active' : ''}`}
                        onClick={() => setAutoMode(true)}
                    >
                        ⏱️ Automático
                    </button>
                </div>

                {autoMode && (
                    <div className="timer-controls">
                        <label>Intervalo (segundos):</label>
                        <input
                            type="number"
                            min="1"
                            max="30"
                            value={timerInterval}
                            onChange={(e) => setTimerInterval(parseInt(e.target.value))}
                        />
                        <button
                            className={`pause-btn ${isPaused ? 'btn-success' : 'btn-secondary'}`}
                            onClick={togglePause}
                        >
                            {isPaused ? '▶️ Reanudar' : '⏸️ Pausar'} (Espacio)
                        </button>
                    </div>
                )}
            </div>

            <div className="game-layout">
                {/* Main Card Display */}
                <div className="main-display">
                    <div className="stats-bar">
                        <div className="stat-item">
                            <span className="stat-label">Total</span>
                            <span className="stat-value">{players.length}</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">Han salido</span>
                            <span className="stat-value">{drawnIds.length}</span>
                        </div>
                        <div className="stat-item highlight">
                            <span className="stat-label">Quedan</span>
                            <span className="stat-value">{remainingCount}</span>
                        </div>
                        {autoMode && (
                            <div className="stat-item timer-display">
                                <span className="stat-label">Siguiente en</span>
                                <span className="stat-value timer-value">{isPaused ? '⏸️' : timeLeft}s</span>
                            </div>
                        )}
                    </div>

                    <div className={`current-card-wrapper ${isDrawing ? 'shuffling' : ''}`}>
                        {currentCard ? (
                            <div className="current-card">
                                <div className="card-photo-wrapper">
                                    <img src={currentCard.photoUrl} alt={currentCard.name} />
                                </div>
                                <h2 className="card-name">{currentCard.name}</h2>
                            </div>
                        ) : (
                            <div className="current-card placeholder">
                                <div className="placeholder-icon">🎲</div>
                                <h2>
                                    {autoMode
                                        ? (isPaused ? 'Pausado - Presiona ESPACIO para continuar' : 'Modo Automático Activado')
                                        : 'Presiona el botón o ESPACIO'}
                                </h2>
                                <p>
                                    {autoMode
                                        ? `Las fotos saldrán cada ${timerInterval} segundos`
                                        : 'para sacar la primera foto'}
                                </p>
                            </div>
                        )}
                    </div>

                    {!autoMode && (
                        <button
                            className="draw-button btn-primary"
                            onClick={handleDraw}
                            disabled={isDrawing || remainingCount === 0}
                        >
                            {isDrawing ? '🎰 Sacando...' : remainingCount === 0 ? '✅ Fin del juego' : '🎲 Sacar Bola (Espacio)'}
                        </button>
                    )}
                </div>

                {/* History */}
                <div className="history-section">
                    <h3>📜 Últimas fotos</h3>
                    {history.length > 0 ? (
                        <div className="history-grid">
                            {history.map((player, index) => (
                                <div key={`${player.id}-${index}`} className="history-item">
                                    <img src={player.photoUrl} alt={player.name} />
                                    <p>{player.name}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="history-empty">
                            <p>Aquí aparecerán las fotos anteriores</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Confirmation Modal */}
            <ConfirmModal
                isOpen={modalConfig.isOpen}
                title={modalConfig.title}
                message={modalConfig.message}
                onConfirm={modalConfig.onConfirm}
                onCancel={closeModal}
            />
        </div>
    );
}
