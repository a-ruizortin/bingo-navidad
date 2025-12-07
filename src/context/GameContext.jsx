import { createContext, useContext, useState, useEffect } from 'react';
import { compressImage } from '../utils/imageCompression';

const GameContext = createContext();

export const useGame = () => {
    const context = useContext(GameContext);
    if (!context) {
        throw new Error('useGame must be used within GameProvider');
    }
    return context;
};

export const GameProvider = ({ children }) => {
    // Estado principal
    const [players, setPlayers] = useState([]);
    const [drawnIds, setDrawnIds] = useState([]);
    const [currentCard, setCurrentCard] = useState(null);
    const [logo, setLogo] = useState(null);
    const [gameStarted, setGameStarted] = useState(false);

    // Auto-play settings
    const [autoMode, setAutoMode] = useState(false); // false = manual, true = auto
    const [timerInterval, setTimerInterval] = useState(5); // seconds
    const [isPaused, setIsPaused] = useState(false);

    // Cargar desde localStorage
    useEffect(() => {
        const savedData = localStorage.getItem('bingoGameData');
        if (savedData) {
            try {
                const data = JSON.parse(savedData);
                setPlayers(data.players || []);
                setLogo(data.logo || null);

                // Cargar estado del juego
                setDrawnIds(data.drawnIds || []);
                setCurrentCard(data.currentCard || null);
                setGameStarted(data.gameStarted || false);

                // Cargar configuración de auto-play
                setAutoMode(data.autoMode || false);
                setTimerInterval(data.timerInterval || 5);
                setIsPaused(data.isPaused || false);
            } catch (e) {
                console.error('Error loading saved data:', e);
            }
        }
    }, []);

    // Guardar en localStorage (incluye estado del juego)
    useEffect(() => {
        // Solo guardar si hay datos relevantes
        if (players.length > 0 || drawnIds.length > 0 || gameStarted) {
            try {
                const dataToSave = {
                    players,
                    logo,
                    drawnIds,
                    currentCard,
                    gameStarted,
                    autoMode,
                    timerInterval,
                    isPaused
                };

                localStorage.setItem('bingoGameData', JSON.stringify(dataToSave));
            } catch (error) {
                if (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED') {
                    console.warn('⚠️ No se pueden guardar todos los datos. Intenta exportar a archivo.');
                    // Intentar guardar solo sin el logo
                    try {
                        localStorage.setItem('bingoGameData', JSON.stringify({
                            players,
                            logo: null,
                            drawnIds,
                            currentCard,
                            gameStarted,
                            autoMode,
                            timerInterval,
                            isPaused
                        }));
                    } catch (e) {
                        console.error('No se puede guardar. Usa la opción de exportar.');
                    }
                } else {
                    console.error('Error guardando datos:', error);
                }
            }
        }
    }, [players, logo, drawnIds, currentCard, gameStarted, autoMode, timerInterval, isPaused]);

    // Añadir jugador con compresión de imagen
    const addPlayer = (name, photoFile) => {
        return new Promise(async (resolve, reject) => {
            try {
                // Compress image before storing
                const compressedPhoto = await compressImage(photoFile);

                const newPlayer = {
                    id: `player-${Date.now()}-${Math.random()}`,
                    name,
                    photoUrl: compressedPhoto,
                    weight: 1 // Default weight (1 = normal, 2 = high, 4 = very high)
                };
                setPlayers(prev => [...prev, newPlayer]);
                resolve(newPlayer);
            } catch (error) {
                console.error('Error compressing image:', error);
                reject(error);
            }
        });
    };

    // Eliminar jugador
    const removePlayer = (id) => {
        setPlayers(prev => prev.filter(p => p.id !== id));
    };

    // Actualizar jugador (nombre, peso, etc)
    const updatePlayer = (id, updates) => {
        setPlayers(prev => prev.map(p =>
            p.id === id ? { ...p, ...updates } : p
        ));
    };

    // Sacar bola (No repetir)
    const drawCard = () => {
        const remainingPlayers = players.filter(p => !drawnIds.includes(p.id));
        if (remainingPlayers.length === 0) {
            return null;
        }

        const randomPlayer = remainingPlayers[Math.floor(Math.random() * remainingPlayers.length)];
        setDrawnIds(prev => [...prev, randomPlayer.id]);
        setCurrentCard(randomPlayer);
        return randomPlayer;
    };

    // Resetear juego
    const resetGame = () => {
        setDrawnIds([]);
        setCurrentCard(null);
        setGameStarted(false);
        setIsPaused(false);
    };

    // Limpiar todos los datos (participantes, juego, todo)
    const clearAllData = () => {
        setPlayers([]);
        setDrawnIds([]);
        setCurrentCard(null);
        setLogo(null);
        setGameStarted(false);
        setAutoMode(false);
        setTimerInterval(5);
        setIsPaused(false);
        localStorage.removeItem('bingoGameData');
    };

    // Helper para selección ponderada
    const weightedRandomSelect = (availablePlayers) => {
        const totalWeight = availablePlayers.reduce((sum, p) => sum + (p.weight || 1), 0);
        let randomValue = Math.random() * totalWeight;

        for (let i = 0; i < availablePlayers.length; i++) {
            const player = availablePlayers[i];
            const weight = player.weight || 1;
            randomValue -= weight;
            if (randomValue <= 0) {
                return player;
            }
        }
        return availablePlayers[availablePlayers.length - 1];
    };

    // Generar cartón aleatorio con pesos
    const generateBingoCard = (size = 9) => {
        const selectedPlayers = [];
        let available = [...players]; // Copia de los jugadores disponibles

        // Seleccionar jugadores uno por uno basándose en sus pesos
        while (selectedPlayers.length < size && available.length > 0) {
            const selected = weightedRandomSelect(available);
            selectedPlayers.push(selected);
            // Eliminar del pool disponible para no repetir en el mismo cartón
            available = available.filter(p => p.id !== selected.id);
        }

        // Devolver mezclado para que no sigan siempre el orden de peso/probabilidad visualmente
        return selectedPlayers.sort(() => Math.random() - 0.5);
    };

    // Verificar cartón ganador
    const verifyCard = (cardPlayerIds) => {
        return cardPlayerIds.every(id => drawnIds.includes(id));
    };

    // Subir logo con compresión
    const uploadLogo = (file) => {
        return new Promise(async (resolve, reject) => {
            try {
                const compressedLogo = await compressImage(file);
                setLogo(compressedLogo);
                resolve(compressedLogo);
            } catch (error) {
                console.error('Error compressing logo:', error);
                reject(error);
            }
        });
    };

    // Exportar datos a archivo JSON
    const exportData = async () => {
        const dataToExport = {
            players,
            logo,
            drawnIds,
            currentCard,
            gameStarted,
            autoMode,
            timerInterval,
            isPaused,
            exportDate: new Date().toISOString()
        };

        const dataStr = JSON.stringify(dataToExport, null, 2);
        const fileName = `bingo-canadas-${new Date().toISOString().split('T')[0]}.json`;

        try {
            // Modern way: File System Access API
            if (window.showSaveFilePicker) {
                const handle = await window.showSaveFilePicker({
                    suggestedName: fileName,
                    types: [{
                        description: 'JSON Backup',
                        accept: { 'application/json': ['.json'] },
                    }],
                });
                const writable = await handle.createWritable();
                await writable.write(dataStr);
                await writable.close();
                return true; // Success
            }
        } catch (err) {
            // User cancelled the picker is not an error we need to alert loudly, but we should stop
            if (err.name === 'AbortError') return false;
            throw err;
        }

        // Fallback for other browsers (Safari/Firefox strict mode)
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);

        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        // Delay revocation to ensure download starts
        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 100);

        return true;
    };

    // Importar datos desde archivo JSON
    const importData = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);

                    // Validate data structure
                    if (!data.players || !Array.isArray(data.players)) {
                        throw new Error('Archivo inválido: no contiene participantes');
                    }

                    // Import all data
                    setPlayers(data.players || []);
                    setLogo(data.logo || null);
                    setDrawnIds(data.drawnIds || []);
                    setCurrentCard(data.currentCard || null);
                    setGameStarted(data.gameStarted || false);
                    setAutoMode(data.autoMode || false);
                    setTimerInterval(data.timerInterval || 5);
                    setIsPaused(data.isPaused || false);

                    resolve(data);
                } catch (error) {
                    reject(error);
                }
            };

            reader.onerror = reject;
            reader.readAsText(file);
        });
    };

    const value = {
        players,
        drawnIds,
        currentCard,
        logo,
        gameStarted,
        autoMode,
        timerInterval,
        isPaused,
        addPlayer,
        removePlayer,
        updatePlayer,
        drawCard,
        resetGame,
        clearAllData,
        generateBingoCard,
        verifyCard,
        uploadLogo,
        exportData,
        importData,
        setGameStarted,
        setAutoMode,
        setTimerInterval,
        setIsPaused
    };

    return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};
