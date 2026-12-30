
import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";

export default function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <div className="main-content">
        {activePage === "Dashboard" && <Dashboard />}

        {activePage !== "Dashboard" && (
          <div className="coming-soon">
            <h1>{activePage}</h1>
            <p>This section is coming soon.</p>
          </div>
        )}
      </div>
    </div>
  );
}
