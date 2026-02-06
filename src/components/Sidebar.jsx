import React from 'react';
import { Home, UserPlus, Users, FileText, LogOut, ChevronRight } from 'lucide-react';
import { useHours } from '../context/HoursContext';

const Sidebar = ({ activeTab, setActiveTab }) => {
    const { logout } = useHours();

    const menuItems = [
        { id: 'home', label: 'Início', icon: Home },
        { id: 'add-employee', label: 'Cadastrar Funcionário', icon: UserPlus },
        { id: 'management', label: 'Gestão de Funcionários', icon: Users },
        { id: 'reports', label: 'Relatórios', icon: FileText },
    ];

    return (
        <aside className="glass-card" style={{
            width: '260px',
            height: 'calc(100vh - 4rem)',
            position: 'sticky',
            top: '2rem',
            display: 'flex',
            flexDirection: 'column',
            padding: '1.5rem 1rem'
        }}>
            <div style={{ marginBottom: '2.5rem', padding: '0 0.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>Pontual</h2>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Controle de Jornada</p>
            </div>

            <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className="btn"
                            style={{
                                width: '100%',
                                justifyContent: 'flex-start',
                                padding: '0.75rem 1rem',
                                background: isActive ? 'rgba(99,102,241,0.1)' : 'transparent',
                                color: isActive ? 'var(--primary)' : 'var(--text-main)',
                                border: isActive ? '1px solid rgba(99,102,241,0.2)' : '1px solid transparent',
                            }}
                        >
                            <Icon size={20} />
                            <span style={{ flex: 1, textAlign: 'left', fontWeight: isActive ? '600' : '400' }}>{item.label}</span>
                            {isActive && <ChevronRight size={16} />}
                        </button>
                    );
                })}
            </nav>

            <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                <button
                    onClick={logout}
                    className="btn"
                    style={{
                        width: '100%',
                        justifyContent: 'center',
                        background: 'rgba(239,68,68,0.1)',
                        color: 'var(--danger)'
                    }}
                >
                    <LogOut size={18} /> Sair do Sistema
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
