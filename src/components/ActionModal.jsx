
import { useEffect, useState } from "react";
import { X, Globe, AppWindow, Folder, Layers } from "lucide-react";
import IconPicker, { getButtonIcon } from "./IconPicker";

const actionTypes = [
  { id: "url", label: "Website", icon: Globe },
  { id: "application", label: "Application", icon: AppWindow },
  { id: "folder", label: "File / Folder", icon: Folder },
  { id: "multi", label: "Multiple URLs", icon: Layers },
];

export default function ActionModal({
  isOpen,
  onClose,
  onSave,
  editingButton,
}) {
  const [name, setName] = useState("");
  const [type, setType] = useState("url");
  const [value, setValue] = useState("");
  const [iconKey, setIconKey] = useState("website");
  const [browser, setBrowser] = useState("chrome");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;

    setName(editingButton?.name || "");
    setType(editingButton?.type || "url");
    setValue(editingButton?.value || "");
    setIconKey(editingButton?.iconKey || "website");
    setBrowser(editingButton?.browser || "chrome");
    setError("");
  }, [isOpen, editingButton]);

  if (!isOpen) return null;

  function handleSubmit(event) {
    event.preventDefault();

    const cleanName = name.trim();
    const cleanValue = value.trim();

    if (!cleanName || !cleanValue) {
      setError("Please fill in all required fields.");
      return;
    }

    if (type === "url") {
      try {
        const parsed = new URL(cleanValue);

        if (!["http:", "https:"].includes(parsed.protocol)) {
          throw new Error("Invalid protocol");
        }
      } catch {
        setError("Enter a valid HTTP or HTTPS website URL.");
        return;
      }
    }

    if (type === "multi") {
      const urls = cleanValue.split("\n").map((url) => url.trim()).filter(Boolean);

      if (!urls.length || urls.some((url) => {
        try {
          return !["http:", "https:"].includes(new URL(url).protocol);
        } catch {
          return true;
        }
      })) {
        setError("Enter valid HTTP or HTTPS URLs, one per line.");
        return;
      }
    }

    const selectedIcon = getButtonIcon(iconKey);

    onSave({
      name: cleanName,
      type,
      value: cleanValue,
      iconKey,
      color: selectedIcon.color,
      browser,
    });

    onClose();
  }

  return (
    <div className="modal-overlay" onMouseDown={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}>
      <form className="action-modal" onSubmit={handleSubmit}>
        <div className="modal-header">
          <div>
            <span className="modal-eyebrow">BUTTON CONFIGURATION</span>
            <h2>{editingButton ? "Edit button" : "Create new button"}</h2>
          </div>

          <button type="button" className="modal-close" onClick={onClose}>
            <X size={19} />
          </button>
        </div>

        <div className="modal-body">
          <label className="field-label">Button name</label>
          <input
            className="form-input"
            placeholder="e.g. Claude"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={30}
            autoFocus
          />

          <label className="field-label">Action type</label>
          <div className="action-type-grid">
            {actionTypes.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  type="button"
                  key={item.id}
                  className={`action-type ${type === item.id ? "selected" : ""}`}
                  onClick={() => setType(item.id)}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <label className="field-label">
            {type === "url" && "Website URL"}
            {type === "application" && "Application command or executable path"}
            {type === "folder" && "File or folder path"}
            {type === "multi" && "Website URLs (one per line)"}
          </label>

          {type === "multi" ? (
            <textarea
              className="form-input form-textarea"
              placeholder={"https://youtube.com\nhttps://github.com"}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              rows={3}
            />
          ) : (
            <input
              className="form-input"
              placeholder={
                type === "url"
                  ? "https://claude.ai"
                  : type === "application"
                    ? "code or C:\\Program Files\\..."
                    : "C:\\Users\\YourName\\Documents"
              }
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          )}

          {type === "url" && (
            <>
              <label className="field-label">Open website with</label>
              <select
                className="form-input"
                value={browser}
                onChange={(e) => setBrowser(e.target.value)}
              >
                <option value="chrome">Google Chrome</option>
                <option value="default">Default browser</option>
              </select>
            </>
          )}

          <label className="field-label">Choose an icon</label>
          <IconPicker value={iconKey} onChange={setIconKey} />

          {error && <p className="form-error">{error}</p>}
        </div>

        <div className="modal-footer">
          <button type="button" className="secondary-button" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="primary-button">
            {editingButton ? "Save changes" : "Create button"}
          </button>
        </div>
      </form>
    </div>
  );
}
