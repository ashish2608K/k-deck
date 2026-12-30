
import {
  SiAnthropic,
  SiGooglechrome,
  SiSpotify,
  SiYoutube,
  SiNetflix,
  SiGithub,
  SiDiscord,
  SiNotion,
  SiFigma,
} from "react-icons/si";

import { VscCode } from "react-icons/vsc";
import { Terminal, Globe, Folder, AppWindow } from "lucide-react";

export const iconOptions = [
  { key: "claude", name: "Claude", icon: SiAnthropic, color: "#D97757" },
  { key: "chrome", name: "Chrome", icon: SiGooglechrome, color: "#4285F4" },
  { key: "spotify", name: "Spotify", icon: SiSpotify, color: "#1DB954" },
  { key: "vscode", name: "VS Code", icon: VscCode, color: "#36A9E1" },
  { key: "youtube", name: "YouTube", icon: SiYoutube, color: "#FF0033" },
  { key: "netflix", name: "Netflix", icon: SiNetflix, color: "#E50914" },
  { key: "github", name: "GitHub", icon: SiGithub, color: "#FFFFFF" },
  { key: "discord", name: "Discord", icon: SiDiscord, color: "#5865F2" },
  { key: "notion", name: "Notion", icon: SiNotion, color: "#FFFFFF" },
  { key: "figma", name: "Figma", icon: SiFigma, color: "#F24E1E" },
  { key: "terminal", name: "Terminal", icon: Terminal, color: "#B0B0B0" },
  { key: "website", name: "Website", icon: Globe, color: "#60A5FA" },
  { key: "folder", name: "Folder", icon: Folder, color: "#EAB308" },
  { key: "application", name: "Application", icon: AppWindow, color: "#4ADE80" },
];

export function getButtonIcon(key) {
  return iconOptions.find((item) => item.key === key) || iconOptions[11];
}

export default function IconPicker({ value, onChange }) {
  return (
    <div className="icon-picker">
      {iconOptions.map((item) => {
        const Icon = item.icon;

        return (
          <button
            type="button"
            key={item.key}
            title={item.name}
            className={`icon-option ${value === item.key ? "selected" : ""}`}
            onClick={() => onChange(item.key)}
          >
            <Icon size={23} style={{ color: item.color }} />
            <span>{item.name}</span>
          </button>
        );
      })}
    </div>
  );
}
