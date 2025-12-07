import { useState } from 'react';
import { useGame } from '../context/GameContext';
import './Verification.css';

export default function Verification({ onBack }) {
    const { players, drawnIds, verifyCard } = useGame();
    const [selectedPlayers, setSelectedPlayers] = useState([]);
    const [result, setResult] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [showOnlyDrawn, setShowOnlyDrawn] = useState(true);
    const [sortOrder, setSortOrder] = useState('default'); // 'default', 'asc', 'desc'

    const togglePlayer = (playerId) => {
        setSelectedPlayers(prev =>
            prev.includes(playerId)
                ? prev.filter(id => id !== playerId)
                : [...prev, playerId]
        );
        setResult(null);
    };

    const handleVerify = () => {
        const isValid = verifyCard(selectedPlayers);
        setResult(isValid);
    };

    const handleClear = () => {
        setSelectedPlayers([]);
        setResult(null);
    };

    // Filter and sort players
    const getFilteredAndSortedPlayers = () => {
        // First filter
        let filtered = players.filter(player => {
            const matchesSearch = player.name.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesDrawnFilter = showOnlyDrawn ? drawnIds.includes(player.id) : true;
            return matchesSearch && matchesDrawnFilter;
        });

        // Then sort
        if (sortOrder === 'default') {
            return filtered;
        }

        const sorted = [...filtered].sort((a, b) => {
            return a.name.localeCompare(b.name, 'es', { sensitivity: 'base' });
        });

        return sortOrder === 'desc' ? sorted.reverse() : sorted;
    };

    return (
        <div className="verification-container">
            <div className="verification-header no-print">
                <button className="btn-secondary" onClick={onBack}>
                    ← Volver al Juego
                </button>
                <h1>🔍 Verificar Cartón</h1>
            </div>

            <div className="verification-content">
                <div className="instructions card">
                    <h2>📋 Instrucciones</h2>
                    <p>Selecciona los nombres que el jugador tiene en su cartón y verifica si todos han salido.</p>
                    <div className="action-buttons">
                        <button
                            className="btn-primary"
                            onClick={handleVerify}
                            disabled={selectedPlayers.length === 0}
                        >
                            ✅ Verificar ({selectedPlayers.length} seleccionados)
                        </button>
                        <button className="btn-secondary" onClick={handleClear}>
                            🗑️ Limpiar
                        </button>
                    </div>
                </div>

                {/* Search and Filter Controls */}
                <div className="search-controls card">
                    <div className="search-input-wrapper">
                        <input
                            type="text"
                            className="search-input"
                            placeholder="🔍 Buscar por nombre..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        {searchQuery && (
                            <button
                                className="clear-search"
                                onClick={() => setSearchQuery('')}
                            >
                                ✕
                            </button>
                        )}
                    </div>

                    <label className="toggle-label">
                        <input
                            type="checkbox"
                            checked={showOnlyDrawn}
                            onChange={(e) => setShowOnlyDrawn(e.target.checked)}
                        />
                        <span>Solo mostrar los que han salido ({drawnIds.length})</span>
                    </label>

                    <div className="filter-stats">
                        Mostrando {getFilteredAndSortedPlayers().length} de {players.length} participantes
                    </div>

                    {/* Sort Controls */}
                    <div className="sort-controls">
                        <span className="sort-label">🔤 Ordenar:</span>
                        <label className="sort-option">
                            <input
                                type="radio"
                                name="verifySortOrder"
                                value="default"
                                checked={sortOrder === 'default'}
                                onChange={(e) => setSortOrder(e.target.value)}
                            />
                            <span>Por defecto</span>
                        </label>
                        <label className="sort-option">
                            <input
                                type="radio"
                                name="verifySortOrder"
                                value="asc"
                                checked={sortOrder === 'asc'}
                                onChange={(e) => setSortOrder(e.target.value)}
                            />
                            <span>A → Z</span>
                        </label>
                        <label className="sort-option">
                            <input
                                type="radio"
                                name="verifySortOrder"
                                value="desc"
                                checked={sortOrder === 'desc'}
                                onChange={(e) => setSortOrder(e.target.value)}
                            />
                            <span>Z → A</span>
                        </label>
                    </div>
                </div>

                {result !== null && (
                    <div className={`result-card card ${result ? 'valid' : 'invalid'}`}>
                        <div className="result-icon">
                            {result ? '🎉' : '❌'}
                        </div>
                        <h2>{result ? '¡BINGO VÁLIDO!' : 'Cartón Inválido'}</h2>
                        <p>
                            {result
                                ? 'Todos los nombres seleccionados han salido. ¡Tenemos un ganador!'
                                : 'No todos los nombres han salido aún. Sigue jugando.'}
                        </p>
                    </div>
                )}

                <div className="players-selection">
                    <h3>Selecciona los nombres del cartón:</h3>
                    {getFilteredAndSortedPlayers().length === 0 ? (
                        <div className="empty-state">
                            <p>⚠️ No hay participantes que coincidan con tu búsqueda</p>
                        </div>
                    ) : (
                        <div className="players-grid-verify">
                            {getFilteredAndSortedPlayers().map(player => {
                                const isSelected = selectedPlayers.includes(player.id);
                                const hasBeenDrawn = drawnIds.includes(player.id);

                                return (
                                    <div
                                        key={player.id}
                                        className={`player-card ${isSelected ? 'selected' : ''} ${!hasBeenDrawn ? 'not-drawn' : ''}`}
                                        onClick={() => togglePlayer(player.id)}
                                    >
                                        <div className="player-photo">
                                            <img src={player.photoUrl} alt={player.name} />
                                            {isSelected && <div className="check-mark">✓</div>}
                                            {!hasBeenDrawn && <div className="warning-badge">⚠️</div>}
                                        </div>
                                        <p className="player-name-verify">{player.name}</p>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
