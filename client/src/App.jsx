import { Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "./components/layout/MainLayout";
import Dashboard from "./pages/Dashboard";
import Incidents from "./pages/Incidents";
import IncidentDetails from "./pages/IncidentDetails";
import Investigations from "./pages/Investigations";
import Dependencies from "./pages/Dependencies";
import Recovery from "./pages/Recovery";
import Settings from "./pages/Settings";

export default function App() {
  return <Routes>
    <Route element={<MainLayout />}>
      <Route index element={<Dashboard />} />
      <Route path="incidents" element={<Incidents />} />
      <Route path="incidents/:incidentId" element={<IncidentDetails />} />
      <Route path="investigations" element={<Investigations />} />
      <Route path="dependencies" element={<Dependencies />} />
      <Route path="recovery" element={<Recovery />} />
      <Route path="settings" element={<Settings />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Route>
  </Routes>;
}
