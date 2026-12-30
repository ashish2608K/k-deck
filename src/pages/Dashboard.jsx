import { useState } from "react";
import { Plus, MoreHorizontal, Wifi, Monitor } from "lucide-react";
import useButtons from "../hooks/useButtons";
import DeckButton from "../components/DeckButton";
import ActionModal from "../components/ActionModal";

export default function Dashboard() {
    const { buttons, addButton, updateButton, deleteButton } = useButtons();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingButton, setEditingButton] = useState(null);

    async function handleLaunch(button) {
        if (!window.nexdeck?.launchAction) {
            alert("Launching only works in the Electron window. Check preload.cjs and restart the app.");
            return;
        }

        try {
            const result = await window.nexdeck.launchAction(button);
            if (!result.success) {
                alert(result.error || "Could not launch this action.");
            }
        } catch (error) {
            alert(error.message);
        }
    }

    function handleAdd() {
        setEditingButton(null);
        setIsModalOpen(true);
    }

    function handleEdit(button) {
        setEditingButton(button);
        setIsModalOpen(true);
    }

    function handleSave(button) {
        if (editingButton) {
            updateButton(editingButton.id, button);
        } else {
            addButton(button);
        }
    }

    function handleDelete(id) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this button?"
        );

        if (confirmed) deleteButton(id);
    }

    return (
        <main className="dashboard">
            <header className="topbar">
                <div>
                    <div className="breadcrumb">Workspace / Overview</div>
                    <h1>Dashboard</h1>
                    <p>Manage your shortcuts and control your workflow.</p>
                </div>

                <div className="topbar-actions">
                    <div className="connection-badge">
                        <span className="status-dot" />
                        Disconnected
                    </div>

                    <button className="icon-button">
                        <MoreHorizontal size={20} />
                    </button>
                </div>
            </header>

            <section className="welcome-row">
                <div>
                    <h2>Your workspace</h2>
                    <p>Everything you need, one tap away.</p>
                </div>

                <button className="primary-button" onClick={handleAdd}>
                    <Plus size={17} />
                    Add button
                </button>
            </section>

            <section className="workspace-grid">
                <div className="deck-panel">
                    <div className="panel-header">
                        <div>
                            <h3>My Stream Deck</h3>
                            <span>{buttons.length} configured buttons</span>
                        </div>

                        <button className="icon-button" onClick={handleAdd}>
                            <MoreHorizontal size={19} />
                        </button>
                    </div>

                    <div className="deck-grid">
                        {buttons.map((button) => (
                            <DeckButton
                                key={button.id}
                                button={button}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                                onLaunch={handleLaunch}
                            />
                        ))}

                        {buttons.length < 9 &&
                            Array.from({ length: 9 - buttons.length }).map((_, index) => (
                                <button
                                    key={`empty-${index}`}
                                    className="deck-button empty-deck-button"
                                    onClick={handleAdd}
                                >
                                    <Plus size={25} />
                                    <span>Add button</span>
                                </button>
                            ))}
                    </div>

                    <div className="deck-footer">
                        <span>{buttons.length} BUTTONS</span>
                        <span>PROFILE: DEVELOPER</span>
                    </div>
                </div>

                <div className="device-panel">
                    <div className="panel-header">
                        <div>
                            <h3>Device status</h3>
                            <span>Hardware connection</span>
                        </div>
                        <Monitor size={19} className="muted-icon" />
                    </div>

                    <div className="device-visual">
                        <div className="device-illustration">
                            <Wifi size={38} />
                        </div>
                        <h3>No device connected</h3>
                        <p>
                            Connect your NEXDECK hardware using USB
                            to start controlling your workspace.
                        </p>
                    </div>

                    <div className="device-info">
                        <div>
                            <span>Connection</span>
                            <strong>USB Serial</strong>
                        </div>
                        <div>
                            <span>Device</span>
                            <strong>Not detected</strong>
                        </div>
                    </div>
                </div>
            </section>

            <ActionModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSave}
                editingButton={editingButton}
            />
        </main>
    );
}