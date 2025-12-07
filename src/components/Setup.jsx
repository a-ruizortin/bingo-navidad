import { useState } from 'react';
import { useGame } from '../context/GameContext';
import CardGenerator from './CardGenerator';
import ConfirmModal from './ConfirmModal';
import './Setup.css';

export default function Setup({ onStart }) {
    const { players, addPlayer, removePlayer, updatePlayer, uploadLogo, logo, clearAllData, exportData, importData } = useGame();
    const [name, setName] = useState('');
    const [photo, setPhoto] = useState(null);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('participants');
    const [editingId, setEditingId] = useState(null);
    const [editingName, setEditingName] = useState('');
    const [sortOrder, setSortOrder] = useState('default');
    const [searchTerm, setSearchTerm] = useState('');

    // Modal state
    const [modalConfig, setModalConfig] = useState({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: () => { }
    });

    const handleAddPlayer = async (e) => {
        e.preventDefault();
        if (!name || !photo) return;

        setLoading(true);
        try {
            await addPlayer(name, photo);
            setName('');
            setPhoto(null);
            document.getElementById('photoInput').value = '';
        } catch (error) {
            alert('Error al añadir participante: ' + error.message);
        }
        setLoading(false);
    };

    const handleLogoUpload = async (e) => {
        const file = e.target.files[0];
        if (file) {
            await uploadLogo(file);
        }
    };

    const handleStartEdit = (player) => {
        setEditingId(player.id);
        setEditingName(player.name);
    };

    const handleSaveEdit = (id) => {
        if (editingName.trim()) {
            updatePlayer(id, { name: editingName.trim() });
        }
        setEditingId(null);
        setEditingName('');
    };

    const handleToggleWeight = (player) => {
        const currentWeight = player.weight || 1;
        let newWeight = 1;
        if (currentWeight === 1) newWeight = 2;
        else if (currentWeight === 2) newWeight = 4;
        else newWeight = 1;

        updatePlayer(player.id, { weight: newWeight });
    };

    const handleCancelEdit = () => {
        setEditingId(null);
        setEditingName('');
    };

    const handleBulkUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        setLoading(true);

        for (const file of files) {
            const fileName = file.name;
            const nameWithoutExt = fileName.substring(0, fileName.lastIndexOf('.')) || fileName;
            await addPlayer(nameWithoutExt, file);
        }

        document.getElementById('bulkPhotoInput').value = '';
        setLoading(false);
    };

    const handleClearAll = () => {
        setModalConfig({
            isOpen: true,
            title: '⚠️ Borrar Todos los Datos',
            message: 'Esto eliminará TODOS los datos (participantes, logo y progreso del juego). ¿Estás seguro?',
            onConfirm: () => {
                clearAllData();
                setModalConfig(prev => ({ ...prev, isOpen: false }));
            }
        });
    };

    const handleRemovePlayer = (player) => {
        setModalConfig({
            isOpen: true,
            title: '🗑️ Eliminar Participante',
            message: `¿Estás seguro de que quieres eliminar a "${player.name}"?`,
            onConfirm: () => {
                removePlayer(player.id);
                setModalConfig(prev => ({ ...prev, isOpen: false }));
            }
        });
    };

    const closeModal = () => {
        setModalConfig(prev => ({ ...prev, isOpen: false }));
    };

    const getSortedPlayers = () => {
        let filtered = players;

        if (searchTerm) {
            filtered = players.filter(player =>
                player.name.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        if (sortOrder === 'default') {
            return filtered;
        }

        const sorted = [...filtered].sort((a, b) => {
            return a.name.localeCompare(b.name, 'es', { sensitivity: 'base' });
        });

        return sortOrder === 'desc' ? sorted.reverse() : sorted;
    };

    const handleExport = async () => {
        try {
            const success = await exportData();
            if (success) {
                alert('✅ Datos exportados correctamente. Guarda el archivo en un lugar seguro.');
            }
        } catch (error) {
            console.error(error);
            alert('❌ Error al exportar: ' + error.message);
        }
    };

    const handleImport = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setLoading(true);
        try {
            await importData(file);
            alert('✅ Datos importados correctamente. ¡Todo listo para la fiesta!');
            e.target.value = ''; // Reset input
        } catch (error) {
            alert('❌ Error al importar: ' + error.message);
        }
        setLoading(false);
    };

    const canStart = players.length >= 9;

    return (
        <div className="setup-container">
            <div className="setup-header">
                <div className="header-left">
                    <h1 className="setup-title">🎉 Bingo navideño Cañada las Eras 2025</h1>
                    <p className="setup-subtitle">Configura tu fiesta perfecta</p>
                </div>
                <div className="header-actions">
                    {players.length > 0 && (
                        <>
                            <button className="btn-secondary btn-small" onClick={handleExport}>
                                💾 Exportar Datos
                            </button>
                            <label className="btn-secondary btn-small" style={{ cursor: 'pointer', margin: 0 }}>
                                📂 Importar Datos
                                <input
                                    type="file"
                                    accept=".json"
                                    onChange={handleImport}
                                    style={{ display: 'none' }}
                                    disabled={loading}
                                />
                            </label>
                            <button className="btn-danger btn-small" onClick={handleClearAll}>
                                🗑️ Borrar Todo
                            </button>
                        </>
                    )}
                    {players.length === 0 && (
                        <label className="btn-primary btn-small" style={{ cursor: 'pointer', margin: 0 }}>
                            📂 Importar Datos
                            <input
                                type="file"
                                accept=".json"
                                onChange={handleImport}
                                style={{ display: 'none' }}
                                disabled={loading}
                            />
                        </label>
                    )}
                </div>
            </div>

            {/* Tabs Navigation */}
            <div className="setup-tabs">
                <button
                    className={`tab-button ${activeTab === 'participants' ? 'active' : ''}`}
                    onClick={() => setActiveTab('participants')}
                >
                    👥 Participantes
                </button>
                <button
                    className={`tab-button ${activeTab === 'cards' ? 'active' : ''}`}
                    onClick={() => setActiveTab('cards')}
                    disabled={players.length < 9}
                >
                    🎴 Generar Cartones
                </button>
            </div>

            {/* Participants Tab */}
            {activeTab === 'participants' && (
                <>
                    <div className="setup-grid">
                        {/* Logo Upload */}
                        <div className="card setup-card">
                            <h2>🏫 Logo del Centro</h2>
                            <div className="logo-upload-area">
                                {logo ? (
                                    <div className="logo-preview">
                                        <img src={logo} alt="Logo" />
                                        <button
                                            className="btn-secondary btn-small"
                                            onClick={() => document.getElementById('logoInput').click()}
                                        >
                                            Cambiar
                                        </button>
                                    </div>
                                ) : (
                                    <label htmlFor="logoInput" className="logo-upload-label">
                                        <div className="upload-icon">📷</div>
                                        <p>Click para subir logo</p>
                                    </label>
                                )}
                                <input
                                    id="logoInput"
                                    type="file"
                                    accept="image/*"
                                    onChange={handleLogoUpload}
                                    style={{ display: 'none' }}
                                />
                            </div>
                        </div>

                        {/* Add Player Form */}
                        <div className="card setup-card">
                            <h2>👥 Añadir Participante</h2>
                            <form onSubmit={handleAddPlayer} className="player-form">
                                <div className="form-group">
                                    <label>Nombre</label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Ej: Juan Pérez"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Foto</label>
                                    <input
                                        id="photoInput"
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => setPhoto(e.target.files[0])}
                                        required
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="btn-primary"
                                    disabled={loading}
                                >
                                    {loading ? 'Añadiendo...' : '➕ Añadir'}
                                </button>
                            </form>
                        </div>

                        {/* Bulk Upload Card */}
                        <div className="card setup-card bulk-upload-card">
                            <h2>📁 Carga Masiva</h2>
                            <p className="bulk-description">
                                Selecciona múltiples imágenes. El nombre de cada archivo se usará como nombre del participante.
                            </p>
                            <div className="bulk-upload-area">
                                <label htmlFor="bulkPhotoInput" className="bulk-upload-label">
                                    <div className="upload-icon">🖼️</div>
                                    <p className="upload-text">Click para seleccionar varias fotos</p>
                                    <p className="upload-hint">Los nombres de archivo se convertirán en nombres de participantes</p>
                                </label>
                                <input
                                    id="bulkPhotoInput"
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    onChange={handleBulkUpload}
                                    style={{ display: 'none' }}
                                    disabled={loading}
                                />
                            </div>
                            {loading && (
                                <p className="loading-text">⏳ Cargando imágenes...</p>
                            )}
                        </div>
                    </div>

                    {/* Players List */}
                    <div className="card players-card">
                        <div className="players-header">
                            <h2>👥 Participantes ({players.length})</h2>
                            {canStart && (
                                <button
                                    className="btn-success btn-large"
                                    onClick={onStart}
                                >
                                    🎮 ¡Empezar Juego!
                                </button>
                            )}
                        </div>

                        {players.length === 0 ? (
                            <div className="empty-state">
                                <p>⚠️ Añade al menos 9 participantes para empezar</p>
                            </div>
                        ) : (
                            <>
                                {/* Sort and Search Controls */}
                                <div className="sort-controls">
                                    <div className="search-box">
                                        <span className="search-icon">🔍</span>
                                        <input
                                            type="text"
                                            placeholder="Buscar por nombre..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="search-input"
                                        />
                                    </div>
                                    <div className="sort-options">
                                        <span className="sort-label">🔤 Ordenar:</span>
                                        <label className="sort-option">
                                            <input
                                                type="radio"
                                                name="sortOrder"
                                                value="default"
                                                checked={sortOrder === 'default'}
                                                onChange={(e) => setSortOrder(e.target.value)}
                                            />
                                            <span>Por defecto</span>
                                        </label>
                                        <label className="sort-option">
                                            <input
                                                type="radio"
                                                name="sortOrder"
                                                value="asc"
                                                checked={sortOrder === 'asc'}
                                                onChange={(e) => setSortOrder(e.target.value)}
                                            />
                                            <span>A → Z</span>
                                        </label>
                                        <label className="sort-option">
                                            <input
                                                type="radio"
                                                name="sortOrder"
                                                value="desc"
                                                checked={sortOrder === 'desc'}
                                                onChange={(e) => setSortOrder(e.target.value)}
                                            />
                                            <span>Z → A</span>
                                        </label>
                                    </div>
                                </div>

                                <div className="players-grid">
                                    {getSortedPlayers().map(player => (
                                        <div key={player.id} className="player-item">
                                            <img src={player.photoUrl} alt={player.name} />
                                            <div className="player-info">
                                                {editingId === player.id ? (
                                                    <div className="edit-mode">
                                                        <input
                                                            type="text"
                                                            className="edit-input"
                                                            value={editingName}
                                                            onChange={(e) => setEditingName(e.target.value)}
                                                            onKeyDown={(e) => {
                                                                if (e.key === 'Enter') handleSaveEdit(player.id);
                                                                if (e.key === 'Escape') handleCancelEdit();
                                                            }}
                                                            autoFocus
                                                        />
                                                        <div className="edit-buttons">
                                                            <button
                                                                onClick={() => handleSaveEdit(player.id)}
                                                                className="btn-save"
                                                                title="Guardar"
                                                            >
                                                                ✓
                                                            </button>
                                                            <button
                                                                onClick={handleCancelEdit}
                                                                className="btn-cancel"
                                                                title="Cancelar"
                                                            >
                                                                ✕
                                                            </button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <>
                                                        <p className="player-name">{player.name}</p>
                                                        <div className="player-actions">
                                                            <button
                                                                onClick={() => handleToggleWeight(player)}
                                                                className={`btn-weight weight-${player.weight || 1}`}
                                                                title={`Frecuencia: ${player.weight === 4 ? 'Muy Alta' : player.weight === 2 ? 'Alta' : 'Normal'}`}
                                                            >
                                                                {player.weight === 4 ? '🔥' : player.weight === 2 ? '⭐' : '👤'}
                                                            </button>
                                                            <button
                                                                onClick={() => handleStartEdit(player)}
                                                                className="btn-edit"
                                                                title="Editar nombre"
                                                            >
                                                                ✏️
                                                            </button>
                                                            <button
                                                                onClick={() => handleRemovePlayer(player)}
                                                                className="btn-remove"
                                                                title="Eliminar"
                                                            >
                                                                ❌
                                                            </button>
                                                        </div>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {!canStart && players.length > 0 && (
                                    <p className="warning-text">
                                        ⚠️ Faltan {9 - players.length} participantes para empezar
                                    </p>
                                )}
                            </>
                        )}
                    </div>
                </>
            )}

            {/* Cards Generator Tab */}
            {activeTab === 'cards' && (
                <CardGenerator showBackButton={false} />
            )}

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
