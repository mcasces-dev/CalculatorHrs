import React, { useState } from 'react';
import { HoursProvider, useHours } from './context/HoursContext';
import './styles/index.css';
import Sidebar from './components/Sidebar';
import HomeDashboard from './components/HomeDashboard';
import AddEmployee from './components/AddEmployee';
import EmployeeList from './components/EmployeeList';
import TimeTracker from './components/TimeTracker';
import ReportsView from './components/ReportsView';
import Login from './components/Login';

function AppContent() {
    const { isAuthenticated } = useHours();
    const [activeTab, setActiveTab] = useState('home');
    const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);

    if (!isAuthenticated) {
        return <Login />;
    }

    const renderContent = () => {
        switch (activeTab) {
            case 'home':
                return <HomeDashboard onSelectEmployee={(id) => { setSelectedEmployeeId(id); setActiveTab('management'); }} />;

            case 'add-employee':
                return <AddEmployee />;

            case 'management':
                return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                        <h2 style={{ fontSize: '1.5rem' }}>Gestão de Funcionários (Lançamentos)</h2>
                        <EmployeeList
                            onSelectEmployee={setSelectedEmployeeId}
                            selectedId={selectedEmployeeId}
                        />
                        {selectedEmployeeId && (
                            <div style={{ marginTop: '1rem' }}>
                                <TimeTracker employeeId={selectedEmployeeId} />
                                {/* Dashboard individual removido conforme solicitado */}
                            </div>
                        )}
                    </div>
                );

            case 'reports':
                return <ReportsView />;

            default:
                return <HomeDashboard />;
        }
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-dark)' }}>
            <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
            <main style={{
                flex: 1,
                padding: '2rem 3rem',
                maxWidth: '1200px',
                margin: '0 auto'
            }}>
                {renderContent()}
            </main>
        </div>
    );
}

function App() {
    return (
        <HoursProvider>
            <AppContent />
        </HoursProvider>
    );
}

export default App;
