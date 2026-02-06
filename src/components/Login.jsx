import React, { useState } from 'react';
import { useHours } from '../context/HoursContext';
import { LogIn, ShieldAlert } from 'lucide-react';

const Login = () => {
    const { login } = useHours();
    const [user, setUser] = useState('');
    const [pass, setPass] = useState('');
    const [error, setError] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        const success = login(user, pass);
        if (!success) {
            setError(true);
        }
    };

    return (
        <div style={{
            height: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem'
        }}>
            <div className="glass-card" style={{ maxWidth: '400px', width: '100%' }}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <div style={{
                        background: 'rgba(99,102,241,0.1)',
                        width: '64px',
                        height: '64px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 1rem'
                    }}>
                        <LogIn size={32} color="var(--primary)" />
                    </div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Acesso ao Sistema</h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Entre com suas credenciais</p>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <label style={{ fontSize: '0.875rem' }}>Usuário</label>
                        <input
                            type="text"
                            className="input-field"
                            value={user}
                            onChange={(e) => setUser(e.target.value)}
                            placeholder="Nome de usuário"
                            required
                        />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <label style={{ fontSize: '0.875rem' }}>Senha</label>
                        <input
                            type="password"
                            className="input-field"
                            value={pass}
                            onChange={(e) => setPass(e.target.value)}
                            placeholder="Sua senha"
                            required
                        />
                    </div>

                    {error && (
                        <div style={{
                            background: 'rgba(239,68,68,0.1)',
                            color: 'var(--danger)',
                            padding: '0.75rem',
                            borderRadius: '0.5rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            fontSize: '0.875rem'
                        }}>
                            <ShieldAlert size={16} />
                            Usuário ou senha incorretos.
                        </div>
                    )}

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.875rem' }}>
                        Entrar no Sistema
                    </button>
                </form>

                <p style={{ marginTop: '1.5rem', fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                    Padrão: admin / 1234
                </p>
            </div>
        </div>
    );
};

export default Login;
