import { Pencil, Trash2 } from "lucide-react";
import { getButtonIcon } from "./IconPicker";

function DeckButton({ button, onEdit, onDelete, onLaunch }) {
  const iconData = getButtonIcon(button.iconKey);
  const Icon = iconData.icon;

  function handleKeyDown(event) {
    // Ignore key presses coming from the edit and delete buttons
    if (event.target !== event.currentTarget) return;

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onLaunch(button);
    }
  }

  return (
    <div
      className="deck-button"
      role="button"
      tabIndex={0}
      aria-label={`Launch ${button.name}`}
      style={{ cursor: "pointer" }}
      onClick={() => onLaunch(button)}
      onKeyDown={handleKeyDown}
    >
      {/* Clicks in this row must not launch the button */}
      <div
        className="deck-button-actions"
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" title="Edit button" onClick={() => onEdit(button)}>
          <Pencil size={13} />
        </button>

        <button type="button" title="Delete button" onClick={() => onDelete(button.id)}>
          <Trash2 size={13} />
        </button>
      </div>

      <div className="deck-icon" style={{ color: button.color }}>
        <Icon size={32} strokeWidth={1.8} />
      </div>

      <span className="deck-button-name">{button.name}</span>

      <span className="deck-button-type">{button.type.toUpperCase()}</span>
    </div>
  );
}

export default DeckButton;