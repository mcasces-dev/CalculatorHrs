import React, { useState, useMemo } from 'react';
import { useHours } from '../context/HoursContext';
import { FileText, Download, UserCheck, Calendar, Clock, AlertTriangle, Coffee, PieChart } from 'lucide-react'; // Adicionado PieChart que estava faltando no import as vezes
import { exportToPDF, exportToExcel } from '../utils/exportUtils';
import { timeToMinutes, calculateDayStats, minutesToTime, getWeekIdentifier } from '../utils/timeCalculations';

const ReportsView = () => {
    const { employees, entries } = useHours();
    const [selectedId, setSelectedId] = useState('');

    // Datas padrão: mês atual
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];

    const [startDate, setStartDate] = useState(firstDay);
    const [endDate, setEndDate] = useState(lastDay);

    const employee = useMemo(() => employees.find(e => e.id === selectedId), [employees, selectedId]);

    // Cálculo do Resumo Dinâmico (Semanal Comp.)
    const stats = useMemo(() => {
        if (!selectedId || !employee) return null;

        try {
            const empEntries = entries[selectedId] || {};
            const contractMin = timeToMinutes(employee.workload || '08:00');

            let totalWorked = 0;
            let absences = 0;
            let dayOffs = 0;
            const weeklyBuckets = {};

            Object.keys(empEntries).forEach(dateStr => {
                if (dateStr >= startDate && dateStr <= endDate) {
                    const entry = empEntries[dateStr];
                    const dayStats = calculateDayStats({
                        ...entry,
                        contractHoursMinutes: contractMin
                    });

                    const weekId = getWeekIdentifier(dateStr);
                    if (!weeklyBuckets[weekId]) {
                        weeklyBuckets[weekId] = { worked: 0, contract: 0 };
                    }
                    weeklyBuckets[weekId].worked += dayStats.workedMinutes;
                    weeklyBuckets[weekId].contract += dayStats.contractMinutes;

                    totalWorked += dayStats.workedMinutes;
                    if (entry.isAbsence) absences++;
                    if (entry.isDayOff) dayOffs++;
                }
            });

            let totalOvertime = 0;
            let totalDelay = 0;
            Object.values(weeklyBuckets).forEach(bucket => {
                const diff = bucket.worked - bucket.contract;
                if (diff > 0) totalOvertime += diff;
                else if (diff < 0) totalDelay += Math.abs(diff);
            });

            return { totalWorked, totalOvertime, totalDelay, absences, dayOffs };
        } catch (err) {
            console.error("Erro ao calcular stats no ReportsView:", err);
            return null;
        }
    }, [selectedId, entries, employee, startDate, endDate]);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <section>
                <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Central de Relatórios</h2>
                <div className="glass-card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Funcionário</label>
                        <select
                            className="input-field"
                            style={{ width: '100%' }}
                            value={selectedId}
                            onChange={(e) => setSelectedId(e.target.value)}
                        >
                            <option value="">Buscar funcionário...</option>
                            {employees.map(emp => (
                                <option key={emp.id} value={emp.id}>{emp.name}</option>
                            ))}
                        </select>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Data Início</label>
                        <input
                            type="date"
                            className="input-field"
                            style={{ width: '100%' }}
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                        />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Data Fim</label>
                        <input
                            type="date"
                            className="input-field"
                            style={{ width: '100%' }}
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                        />
                    </div>
                </div>
            </section>

            {employee && stats ? (
                <div style={{ animation: 'slideDown 0.3s ease-out', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    {/* Painel de Resumo */}
                    <section>
                        <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: 'var(--text-muted)' }}>Resumo do Período Selecionado</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
                            <div className="glass-card" style={{ padding: '1.25rem', textAlign: 'center' }}>
                                <Clock size={20} color="var(--primary)" style={{ margin: '0 auto 0.5rem' }} />
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Trabalhadas</p>
                                <p style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{minutesToTime(stats.totalWorked)}h</p>
                            </div>
                            <div className="glass-card" style={{ padding: '1.25rem', textAlign: 'center', borderColor: 'var(--success)' }}>
                                <PieChart size={20} color="var(--success)" style={{ margin: '0 auto 0.5rem' }} />
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Extras (Comp.)</p>
                                <p style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--success)' }}>+{minutesToTime(stats.totalOvertime)}h</p>
                            </div>
                            <div className="glass-card" style={{ padding: '1.25rem', textAlign: 'center', borderColor: 'var(--danger)' }}>
                                <AlertTriangle size={20} color="var(--danger)" style={{ margin: '0 auto 0.5rem' }} />
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Atrasos/Déficit</p>
                                <p style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--danger)' }}>-{minutesToTime(stats.totalDelay)}h</p>
                            </div>
                            <div className="glass-card" style={{ padding: '1.25rem', textAlign: 'center' }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                                    <Calendar size={20} color="var(--warning)" />
                                    <Coffee size={20} color="#a855f7" />
                                </div>
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Ausências</p>
                                <p style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>
                                    {stats.absences}F / {stats.dayOffs}FL
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Botões de Download */}
                    <section>
                        <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(99,102,241,0.05)', borderColor: 'var(--primary)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div style={{ background: 'var(--primary)', padding: '0.75rem', borderRadius: '0.75rem' }}>
                                    <FileText size={24} color="white" />
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '1.1rem' }}>Tudo pronto!</h3>
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Clique abaixo para baixar os arquivos consolidados.</p>
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button onClick={() => exportToPDF(employee, entries, startDate, endDate)} className="btn btn-primary" style={{ padding: '0.75rem 1.5rem' }}>
                                    <FileText size={18} /> Salvar em PDF
                                </button>
                                <button onClick={() => exportToExcel(employee, entries, startDate, endDate)} className="btn" style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981', border: '1px solid rgba(16,185,129,0.2)', padding: '0.75rem 1.5rem' }}>
                                    <Download size={18} /> Planilha Excel
                                </button>
                            </div>
                        </div>
                    </section>
                </div>
            ) : selectedId ? (
                <div className="glass-card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                    <div className="spinner" style={{ marginBottom: '1rem' }}></div>
                    Carregando resumo do funcionário...
                </div>
            ) : (
                <div className="glass-card" style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)', borderStyle: 'dashed' }}>
                    <UserCheck size={48} style={{ margin: '0 auto 1rem', opacity: 0.2 }} />
                    <p style={{ fontSize: '1.1rem' }}>Selecione um funcionário e o período para visualizar o resumo e gerar os relatórios.</p>
                </div>
            )}

            <style>{`
                @keyframes slideDown {
                    from { opacity: 0; transform: translateY(-10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .spinner {
                    width: 30px;
                    height: 30px;
                    border: 3px solid rgba(99, 102, 241, 0.1);
                    border-top-color: var(--primary);
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                    display: inline-block;
                }
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

export default ReportsView;
