import React from 'react';
import { Clock } from 'lucide-react';

const Header = () => (
    <header className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Clock size={32} color="#6366f1" />
            <div>
                <h1 style={{ fontSize: '1.5rem', fontWeight: '700' }}>Calculadora de Horas</h1>
                <p style={{ color: '#94a3b8', fontSize: '0.875rem' }}>Gerenciamento de jornada e extras</p>
            </div>
        </div>
    </header>
);

export default Header;
