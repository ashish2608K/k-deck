import { useEffect, useState } from "react";
import { X, Globe, AppWindow, Folder, Layers } from "lucide-react";
import IconPicker, { getButtonIcon } from "./IconPicker";

const actionTypes = [
  { id: "url", label: "Website", icon: Globe },
  { id: "application", label: "Application", icon: AppWindow },
  { id: "folder", label: "Folder", icon: Folder },
  { id: "multi", label: "Multiple URLs", icon: Layers },
];

const fieldLabels = {
  url: "Website URL",
  application: "Application (pick from the list, or Browse)",
  folder: "Folder path",
  multi: "Website URLs (one per line)",
};

const placeholders = {
  url: "https://claude.ai",
  application: "Choose an .exe file",
  folder: "C:\\Users\\YourName\\Documents",
  multi: "https://youtube.com\nhttps://github.com",
};

function isWebUrl(text) {
  try {
    return ["http:", "https:"].includes(new URL(text).protocol);
  } catch {
    return false;
  }
}

export default function ActionModal({ isOpen, onClose, onSave, editingButton }) {
  const [name, setName] = useState("");
  const [type, setType] = useState("url");
  const [value, setValue] = useState("");
  const [iconKey, setIconKey] = useState("website");
  const [browser, setBrowser] = useState("chrome");
  const [error, setError] = useState("");
  const [installed, setInstalled] = useState([]);

  useEffect(() => {
    if (!isOpen || type !== "application") return;

    window.nexdeck
      .listApps()
      .then(setInstalled)
      .catch(() => setError("Couldn't list installed apps. Use Browse instead."));
  }, [isOpen, type]);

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

  function changeType(nextType) {
    if (nextType === type) return;
    setType(nextType);
    setValue("");
    setError("");
  }

  async function handleBrowse() {
    try {
      const file = await window.nexdeck.pickApp();
      if (file) {
        setValue(file);
        setError("");
      }
    } catch (err) {
      setError(err.message);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();

    const cleanName = name.trim();
    const cleanValue = value.trim();

    if (!cleanName || !cleanValue) {
      setError("Please fill in all required fields.");
      return;
    }

    if (type === "url" && !isWebUrl(cleanValue)) {
      setError("Enter a valid HTTP or HTTPS website URL.");
      return;
    }

    if (type === "multi") {
      const urls = cleanValue.split("\n").map((url) => url.trim()).filter(Boolean);

      if (!urls.every(isWebUrl)) {
        setError("Enter valid HTTP or HTTPS URLs, one per line.");
        return;
      }
    }

    onSave({
      name: cleanName,
      type,
      value: cleanValue,
      iconKey,
      color: getButtonIcon(iconKey).color,
      browser,
    });

    onClose();
  }

  return (
    <div
      className="modal-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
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
                  onClick={() => changeType(item.id)}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <label className="field-label">{fieldLabels[type]}</label>

          {type === "application" && (
            <select
              className="form-input"
              value={value.startsWith("app:") ? value : ""}
              onChange={(e) => {
                setValue(e.target.value);
                const app = installed.find((a) => `app:${a.id}` === e.target.value);
                if (app && !name.trim()) setName(app.name.slice(0, 30));
              }}
            >
              <option value="">
                {installed.length ? "Choose an installed app" : "Loading apps..."}
              </option>
              {installed.map((a) => (
                <option key={a.id} value={`app:${a.id}`}>{a.name}</option>
              ))}
            </select>
          )}

          {type === "multi" ? (
            <textarea
              className="form-input form-textarea"
              placeholder={placeholders.multi}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              rows={3}
            />
          ) : (
            <div style={{ display: "flex", gap: 8 }}>
              <input
                className="form-input"
                style={{ flex: 1, minWidth: 0 }}
                placeholder={placeholders[type]}
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
              {type === "application" && (
                <button type="button" className="secondary-button" onClick={handleBrowse}>
                  Browse
                </button>
              )}
            </div>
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