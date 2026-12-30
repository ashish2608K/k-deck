
import {
  SiAnthropic,
  SiGooglechrome,
  SiSpotify,
  SiYoutube,
  SiNetflix,
  SiGithub,
} from "react-icons/si";

import { VscCode } from "react-icons/vsc";

import { Terminal, Plus } from "lucide-react";


export const defaultButtons = [
  {
    id: "claude",
    name: "Claude",
    icon: SiAnthropic,
    color: "#D97757",
    type: "url",
    value: "https://claude.ai",
  },
  {
    id: "chrome",
    name: "Chrome",
    icon: SiGooglechrome,
    color: "#4285F4",
    type: "url",
    value: "https://google.com",
  },
  {
    id: "spotify",
    name: "Spotify",
    icon: SiSpotify,
    color: "#1DB954",
    type: "url",
    value: "https://open.spotify.com",
  },
  {
    id: "vscode",
    name: "VS Code",
    icon: VscCode,
    color: "#36A9E1",
    type: "application",
    value: "code",
  },
  {
    id: "youtube",
    name: "YouTube",
    icon: SiYoutube,
    color: "#FF0033",
    type: "url",
    value: "https://youtube.com",
  },
  {
    id: "netflix",
    name: "Netflix",
    icon: SiNetflix,
    color: "#E50914",
    type: "url",
    value: "https://netflix.com",
  },
  {
    id: "github",
    name: "GitHub",
    icon: SiGithub,
    color: "#FFFFFF",
    type: "url",
    value: "https://github.com",
  },
  {
    id: "terminal",
    name: "Terminal",
    icon: Terminal,
    color: "#B0B0B0",
    type: "application",
    value: "wt",
  },
  {
    id: "add",
    name: "Add Button",
    icon: Plus,
    color: "#888888",
    type: "add",
    value: "",
  },
];
