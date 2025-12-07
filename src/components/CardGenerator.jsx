import { useState, useRef } from 'react';
import { useGame } from '../context/GameContext';
import './CardGenerator.css';

export default function CardGenerator({ showBackButton = true, onBack }) {
    const { generateBingoCard, logo, players } = useGame();
    const [cards, setCards] = useState([]);
    const [numCards, setNumCards] = useState(5);
    const [namesPerCard, setNamesPerCard] = useState(15);
    const [gridDimensions, setGridDimensions] = useState({ rows: 3, cols: 9 });
    const printRef = useRef();

    const handleGenerate = () => {
        const newCards = [];

        for (let i = 0; i < numCards; i++) {
            const cardPlayers = generateBingoCard(Math.min(namesPerCard, players.length));
            newCards.push({
                id: `card-${Date.now()}-${i}`,
                players: cardPlayers
            });
        }
        setCards(newCards);
    };

    const handlePrint = () => {
        window.print();
    };

    const handleDimensionChange = (e) => {
        const [rows, cols] = e.target.value.split('x').map(Number);
        setGridDimensions({ rows, cols });

        // Adjust namesPerCard to fit within new grid constraints
        const maxCells = rows * cols;
        const suggestedNames = Math.min(namesPerCard, maxCells);
        if (suggestedNames !== namesPerCard) {
            setNamesPerCard(suggestedNames);
        }
    };

    // Generate dynamic bingo card based on selected dimensions
    const getDynamicBingoGrid = (cardPlayers) => {
        const grid = [];
        const { rows, cols } = gridDimensions;
        const namesPerRow = Math.ceil(namesPerCard / rows);

        const shuffled = [...cardPlayers].sort((a, b) => a.name.localeCompare(b.name));

        for (let row = 0; row < rows; row++) {
            const rowPlayers = shuffled.splice(0, namesPerRow);

            const positions = new Set();
            while (positions.size < Math.min(namesPerRow, rowPlayers.length)) {
                positions.add(Math.floor(Math.random() * cols));
            }

            const positionsArray = Array.from(positions).sort((a, b) => a - b);
            let playerIndex = 0;

            for (let col = 0; col < cols; col++) {
                if (positionsArray.includes(col) && playerIndex < rowPlayers.length) {
                    grid.push({ type: 'player', player: rowPlayers[playerIndex] });
                    playerIndex++;
                } else {
                    grid.push({ type: 'empty' });
                }
            }
        }

        return grid;
    };

    return (
        <div className="generator-container">
            {/* Controls (No se imprimen) */}
            <div className="generator-controls no-print">
                {showBackButton && onBack && (
                    <button className="btn-secondary" onClick={onBack}>
                        ← Volver
                    </button>
                )}

                <div className="controls-group">
                    <div className="control-item">
                        <label>Número de cartones:</label>
                        <input
                            type="number"
                            min="1"
                            max="20"
                            value={numCards}
                            onChange={(e) => setNumCards(parseInt(e.target.value))}
                        />
                    </div>

                    <div className="control-item">
                        <label>Nombres por cartón:</label>
                        <select
                            value={namesPerCard}
                            onChange={(e) => setNamesPerCard(parseInt(e.target.value))}
                        >
                            <option value={9}>9 nombres (3 por fila)</option>
                            <option value={12}>12 nombres (4 por fila)</option>
                            <option value={15}>15 nombres (5 por fila)</option>
                        </select>
                    </div>

                    <div className="control-item">
                        <label>Dimensiones del cartón:</label>
                        <select
                            value={`${gridDimensions.rows}x${gridDimensions.cols}`}
                            onChange={handleDimensionChange}
                        >
                            <option value="3x9">9x3 (Tradicional)</option>
                            <option value="5x5">5x5 (Cuadrado)</option>
                            <option value="4x6">6x4 (Rectangular)</option>
                            <option value="4x8">8x4 (Ancho)</option>
                        </select>
                    </div>

                    <button className="btn-primary" onClick={handleGenerate}>
                        🎲 Generar Cartones
                    </button>

                    {cards.length > 0 && (
                        <button className="btn-success" onClick={handlePrint}>
                            🖨️ Imprimir
                        </button>
                    )}
                </div>
            </div>

            {/* Cards Display */}
            <div className="cards-display" ref={printRef}>
                {cards.length === 0 ? (
                    <div className="no-cards no-print">
                        <p>👆 Genera tus cartones de bingo</p>
                        <p className="hint-text">Formato flexible con dimensiones personalizables</p>
                    </div>
                ) : (
                    <div className="cards-grid-print">
                        {cards.map(card => {
                            const cells = getDynamicBingoGrid(card.players);

                            return (
                                <div key={card.id} className="bingo-card-traditional">
                                    {/* Header con logo */}
                                    <div className="bingo-card-header-compact">
                                        {logo && <img src={logo} alt="Logo" className="card-logo-small" />}
                                        <h2 className="bingo-title-compact">Bingo Cañada las Eras navidad 2025</h2>
                                    </div>

                                    {/* Dynamic Grid */}
                                    <div
                                        className="bingo-grid-dynamic"
                                        style={{
                                            gridTemplateColumns: `repeat(${gridDimensions.cols}, 1fr)`,
                                            gridTemplateRows: `repeat(${gridDimensions.rows}, 1fr)`
                                        }}
                                    >
                                        {cells.map((cell, index) => (
                                            <div
                                                key={`${card.id}-cell-${index}`}
                                                className={`bingo-cell-traditional ${cell.type === 'empty' ? 'empty-cell' : 'name-cell'}`}
                                            >
                                                {cell.type === 'player' ? (
                                                    <span className="cell-name-traditional">{cell.player.name}</span>
                                                ) : (
                                                    <div className="empty-logo">
                                                        {logo && <img src={logo} alt="" className="watermark-logo" />}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>

                                    {/* Footer */}
                                    <div className="bingo-card-footer-compact">
                                        Cartón #{cards.indexOf(card) + 1} • {gridDimensions.cols}x{gridDimensions.rows}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
