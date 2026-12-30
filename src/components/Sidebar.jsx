
import {
  LayoutDashboard,
  Grid2X2,
  Layers,
  Settings,
  Command,
  CircleHelp,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Customize", icon: Grid2X2 },
  { name: "Profiles", icon: Layers },
  { name: "Settings", icon: Settings },
];

export default function Sidebar({ activePage, setActivePage }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Command size={21} />
        </div>
        <div>
          <h2>K-deck</h2>
          <span>CONTROL CENTER</span>
        </div>
      </div>

      <div className="nav-label">WORKSPACE</div>

      <nav className="navigation">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              className={`nav-item ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => setActivePage(item.name)}
            >
              <Icon size={18} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <button className="nav-item">
          <CircleHelp size={18} />
          <span>Help & Support</span>
        </button>

        <div className="sidebar-device">
          <div className="device-indicator" />
          <div>
            <strong>Device offline</strong>
            <span>Waiting for connection</span>
          </div>
        </div>

        <div className="sidebar-version">NEXDECK v1.0.0</div>
      </div>
    </aside>
  );
}
