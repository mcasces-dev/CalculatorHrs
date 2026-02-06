import React from 'react';
import { useHours } from '../context/HoursContext';
import { Trash2, User, Search } from 'lucide-react';

const EmployeeList = ({ onSelectEmployee, selectedId }) => {
    const { employees, deleteEmployee } = useHours();

    return (
        <div className="glass-card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Search size={18} color="var(--primary)" /> Selecionar Funcionário
                </h3>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{employees.length} cadastrados</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <select
                    className="input-field"
                    style={{ width: '100%', padding: '0.75rem' }}
                    value={selectedId || ''}
                    onChange={(e) => onSelectEmployee(e.target.value)}
                >
                    <option value="">-- Clique para buscar/selecionar --</option>
                    {employees.map(emp => (
                        <option key={emp.id} value={emp.id}>
                            {emp.name} ({emp.workload}h/dia)
                        </option>
                    ))}
                </select>

                {selectedId && (
                    <div style={{
                        marginTop: '0.5rem',
                        display: 'flex',
                        justifyContent: 'flex-end'
                    }}>
                        <button
                            onClick={(e) => {
                                if (window.confirm('Deseja realmente excluir este funcionário e todos os seus registros?')) {
                                    deleteEmployee(selectedId);
                                    onSelectEmployee(null);
                                }
                            }}
                            className="btn"
                            style={{
                                padding: '0.4rem 0.8rem',
                                background: 'rgba(239,68,68,0.05)',
                                color: 'var(--danger)',
                                fontSize: '0.75rem',
                                border: '1px solid rgba(239,68,68,0.1)'
                            }}
                        >
                            <Trash2 size={14} /> Excluir Funcionário Selecionado
                        </button>
                    </div>
                )}
            </div>

            {employees.length === 0 && (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '1rem', textAlign: 'center' }}>
                    Nenhum funcionário encontrado.
                </p>
            )}
        </div>
    );
};

export default EmployeeList;
