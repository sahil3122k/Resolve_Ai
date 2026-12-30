
import {
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import MainLayout from "./components/layout/MainLayout";

import Dashboard from "./pages/Dashboard";
import Incidents from "./pages/Incidents";
import IncidentDetails from "./pages/IncidentDetails";
import Investigations from "./pages/Investigations";
import Dependencies from "./pages/Dependencies";
import Recovery from "./pages/Recovery";


function PlaceholderPage({ title, description }) {

    return (

        <div className="space-y-6">

            <div>

                <h1 className="text-2xl font-semibold text-white">
                    {title}
                </h1>

                <p className="text-sm text-slate-400 mt-2">
                    {description}
                </p>

            </div>

            <div className="bg-[#111c30] border border-slate-800 rounded-xl p-12 text-center">

                <p className="text-slate-400">
                    This module is under development.
                </p>

            </div>

        </div>

    );

}


export default function App() {

    return (

        <Routes>

            <Route path="/" element={<MainLayout />}>

                <Route
                    index
                    element={<Dashboard />}
                />

                <Route
                    path="incidents"
                    element={<Incidents />}
                />

                <Route
                    path="incidents/:incidentId"
                    element={<IncidentDetails />}
                />

                <Route
                    path="investigations"
                    element={<Investigations />}
                />

                <Route
                    path="dependencies"
                    element={<Dependencies />}
                />

                <Route
                    path="recovery"
                    element={<Recovery />}
                />

                <Route
                    path="settings"
                    element={
                        <PlaceholderPage
                            title="Settings"
                            description="Manage ResolveAI configuration and preferences."
                        />
                    }
                />

            </Route>

            <Route
                path="*"
                element={<Navigate to="/" replace />}
            />

        </Routes>

    );

}
