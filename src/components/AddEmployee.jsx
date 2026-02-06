import React, { useState } from 'react';
import { useHours } from '../context/HoursContext';
import { UserPlus } from 'lucide-react';

const AddEmployee = () => {
    const { addEmployee } = useHours();
    const [name, setName] = useState('');
    const [workload, setWorkload] = useState('08:00');
    const [success, setSuccess] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (name) {
            addEmployee({ name, workload });
            setName('');
            setWorkload('08:00');
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        }
    };

    return (
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Cadastrar Novo Funcionário</h2>
            <div className="glass-card">
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <label>Nome Completo</label>
                        <input
                            type="text"
                            className="input-field"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Ex: João da Silva"
                            required
                        />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <label>Carga Horária Diária</label>
                        <input
                            type="time"
                            className="input-field"
                            value={workload}
                            onChange={(e) => setWorkload(e.target.value)}
                            required
                        />
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Horário padrão que o funcionário deve cumprir diariamente.</p>
                    </div>

                    {success && (
                        <div style={{ padding: '1rem', background: 'rgba(16,185,129,0.1)', color: 'var(--success)', borderRadius: '0.5rem', fontSize: '0.875rem' }}>
                            Funcionário cadastrado com sucesso!
                        </div>
                    )}

                    <button type="submit" className="btn btn-primary" style={{ padding: '1rem', justifyContent: 'center' }}>
                        <UserPlus size={20} /> Concluir Cadastro
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AddEmployee;
