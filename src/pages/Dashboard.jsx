
import { useState } from "react";
import { Plus, MoreHorizontal, Wifi, Monitor } from "lucide-react";
import { defaultButtons } from "../data/defaultButtons";
import DeckButton from "../components/DeckButton";

export default function Dashboard() {
  const [buttons] = useState(defaultButtons);

  function handleAddButton() {
    alert("Add Button configuration is coming next!");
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

        <button className="primary-button" onClick={handleAddButton}>
          <Plus size={17} />
          Add button
        </button>
      </section>

      <section className="workspace-grid">
        <div className="deck-panel">
          <div className="panel-header">
            <div>
              <h3>My Stream Deck</h3>
              <span>3 × 3 button layout</span>
            </div>

            <button className="icon-button">
              <MoreHorizontal size={19} />
            </button>
          </div>

          <div className="deck-grid">
            {buttons.map((button) => (
              <DeckButton
                key={button.id}
                button={button}
                onAdd={handleAddButton}
              />
            ))}
          </div>

          <div className="deck-footer">
            <span>9 BUTTONS</span>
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
    </main>
  );
}
