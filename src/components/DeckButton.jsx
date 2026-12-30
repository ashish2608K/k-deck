
export default function DeckButton({ button, onAdd }) {
  const Icon = button.icon;

  return (
    <button
      className={`deck-button ${
        button.type === "add" ? "add-button" : ""
      }`}
      onClick={() => {
        if (button.type === "add") {
          onAdd();
        }
      }}
    >
      <div
        className="deck-icon"
        style={{ color: button.color }}
      >
        <Icon size={32} strokeWidth={1.8} />
      </div>

      <span className="deck-button-name">
        {button.name}
      </span>

      {button.type !== "add" && (
        <span className="deck-button-type">
          {button.type === "url" ? "WEBSITE" : "APPLICATION"}
        </span>
      )}
    </button>
  );
}
