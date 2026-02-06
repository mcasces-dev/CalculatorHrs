import React, { useMemo, useState } from 'react';
import { useHours } from '../context/HoursContext';
import { timeToMinutes, calculateDayStats, minutesToTime, getWeekIdentifier } from '../utils/timeCalculations';
import { Users, Clock, AlertTriangle, ChevronDown, ChevronUp, PieChart, CalendarX } from 'lucide-react';

const EmployeePreview = ({ employeeId, entries, contractMin }) => {
    const empEntries = entries[employeeId] || {};
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const stats = useMemo(() => {
        let totalWorkedMinutes = 0;
        let totalContractMinutes = 0;
        let absences = 0;
        let justifiedAbsences = 0;
        let dayOffs = 0;

        // Agrupamento por semana para cálculo de saldo (compensação)
        const weeklyBuckets = {};

        Object.keys(empEntries).forEach(dateStr => {
            const entryDate = new Date(dateStr + 'T00:00:00');
            if (entryDate.getMonth() === currentMonth && entryDate.getFullYear() === currentYear) {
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

                if (entry.isAbsence) {
                    absences++;
                    if (entry.justified) justifiedAbsences++;
                }
                if (entry.isDayOff) {
                    dayOffs++;
                }
            }
        });

        let monthOvertime = 0;
        let monthDelay = 0;

        // Calcular extras/atrasos baseados na compensação semanal
        Object.values(weeklyBuckets).forEach(bucket => {
            const diff = bucket.worked - bucket.contract;
            if (diff > 0) {
                monthOvertime += diff;
            } else if (diff < 0) {
                monthDelay += Math.abs(diff);
            }
            totalWorkedMinutes += bucket.worked;
        });

        return {
            monthWorked: totalWorkedMinutes,
            monthOvertime,
            monthDelay,
            absences,
            justifiedAbsences,
            dayOffs
        };
    }, [empEntries, contractMin, currentMonth, currentYear]);

    return (
        <div style={{
            padding: '1.5rem',
            background: 'rgba(255,255,255,0.02)',
            borderRadius: '0 0 1rem 1rem',
            borderTop: '1px solid var(--border-color)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: '1rem',
            animation: 'slideDown 0.3s ease-out'
        }}>
            <div style={{ textAlign: 'center' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.7rem', textTransform: 'uppercase', mb: '0.5rem' }}>Trabalhadas</p>
                <p style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{minutesToTime(stats.monthWorked)}h</p>
            </div>
            <div style={{ textAlign: 'center' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.7rem', textTransform: 'uppercase', mb: '0.5rem' }}>Extras (Semanais)</p>
                <p style={{ fontWeight: 'bold', fontSize: '1.1rem', color: 'var(--success)' }}>+{minutesToTime(stats.monthOvertime)}h</p>
            </div>
            <div style={{ textAlign: 'center' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.7rem', textTransform: 'uppercase', mb: '0.5rem' }}>Déficit (Semanal)</p>
                <p style={{ fontWeight: 'bold', fontSize: '1.1rem', color: 'var(--danger)' }}>-{minutesToTime(stats.monthDelay)}h</p>
            </div>
            <div style={{ textAlign: 'center' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.7rem', textTransform: 'uppercase', mb: '0.5rem' }}>Faltas</p>
                <p style={{ fontWeight: 'bold', fontSize: '1.1rem', color: 'var(--warning)' }}>
                    {stats.absences} <span style={{ fontSize: '0.8rem', fontWeight: '400' }}>({stats.justifiedAbsences}j)</span>
                </p>
            </div>
            <div style={{ textAlign: 'center' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.7rem', textTransform: 'uppercase', mb: '0.5rem' }}>Folgas</p>
                <p style={{ fontWeight: 'bold', fontSize: '1.1rem', color: '#a855f7' }}>
                    {stats.dayOffs}
                </p>
            </div>
        </div>
    );
};

const HomeDashboard = () => {
    const { employees, entries } = useHours();
    const [expandedId, setExpandedId] = useState(null);

    const globalStats = useMemo(() => {
        let totalWorked = 0;
        let totalOvertime = 0;
        let totalDelay = 0;
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        employees.forEach(emp => {
            const empEntries = entries[emp.id] || {};
            const contractMin = timeToMinutes(emp.workload || '08:00');
            const weeklyBuckets = {};

            Object.keys(empEntries).forEach(dateStr => {
                const entryDate = new Date(dateStr + 'T00:00:00');
                if (entryDate.getMonth() === currentMonth && entryDate.getFullYear() === currentYear) {
                    const stats = calculateDayStats({
                        ...empEntries[dateStr],
                        contractHoursMinutes: contractMin
                    });

                    const weekId = getWeekIdentifier(dateStr);
                    if (!weeklyBuckets[weekId]) {
                        weeklyBuckets[weekId] = { worked: 0, contract: 0 };
                    }
                    weeklyBuckets[weekId].worked += stats.workedMinutes;
                    weeklyBuckets[weekId].contract += stats.contractMinutes;
                }
            });

            Object.values(weeklyBuckets).forEach(bucket => {
                const diff = bucket.worked - bucket.contract;
                if (diff > 0) totalOvertime += diff;
                else if (diff < 0) totalDelay += Math.abs(diff);
                totalWorked += bucket.worked;
            });
        });

        return { totalWorked, totalOvertime, totalDelay, activeEmployees: employees.length };
    }, [employees, entries]);

    const toggleExpand = (id) => {
        setExpandedId(expandedId === id ? null : id);
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <section>
                <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Visão Geral - {new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
                    <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                        <div style={{ background: 'rgba(99,102,241,0.1)', padding: '1rem', borderRadius: '1rem' }}>
                            <Users size={32} color="var(--primary)" />
                        </div>
                        <div>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Funcionários</p>
                            <h3 style={{ fontSize: '1.75rem' }}>{globalStats.activeEmployees}</h3>
                        </div>
                    </div>
                    <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                        <div style={{ background: 'rgba(16,185,129,0.1)', padding: '1rem', borderRadius: '1rem' }}>
                            <Clock size={32} color="var(--success)" />
                        </div>
                        <div>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Extras (Semanais Comp.)</p>
                            <h3 style={{ fontSize: '1.75rem', color: 'var(--success)' }}>{minutesToTime(globalStats.totalOvertime)}h</h3>
                        </div>
                    </div>
                    <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                        <div style={{ background: 'rgba(239,68,68,0.1)', padding: '1rem', borderRadius: '1rem' }}>
                            <AlertTriangle size={32} color="var(--danger)" />
                        </div>
                        <div>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Déficit/Atrasos</p>
                            <h3 style={{ fontSize: '1.75rem', color: 'var(--danger)' }}>{minutesToTime(globalStats.totalDelay)}h</h3>
                        </div>
                    </div>
                </div>
            </section>

            <section>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Resumo por Funcionário</h3>
                <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', background: 'rgba(255,255,255,0.03)' }}>
                                <th style={{ padding: '1rem' }}>Nome</th>
                                <th style={{ padding: '1rem' }}>Carga Horária</th>
                                <th style={{ padding: '1rem' }}>Status Mês</th>
                                <th style={{ padding: '1rem', textAlign: 'right' }}>Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {employees.length === 0 ? (
                                <tr>
                                    <td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Nenhum funcionário cadastrado.</td>
                                </tr>
                            ) : (
                                employees.map(emp => (
                                    <React.Fragment key={emp.id}>
                                        <tr style={{ borderTop: '1px solid var(--border-color)' }}>
                                            <td style={{ padding: '1rem', fontWeight: '500' }}>{emp.name}</td>
                                            <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{emp.workload}h/dia</td>
                                            <td style={{ padding: '1rem' }}>
                                                <span style={{
                                                    padding: '0.25rem 0.75rem',
                                                    borderRadius: '1rem',
                                                    fontSize: '0.75rem',
                                                    background: 'rgba(99,102,241,0.1)',
                                                    color: 'var(--primary)'
                                                }}>Ativo</span>
                                            </td>
                                            <td style={{ padding: '1rem', textAlign: 'right' }}>
                                                <button
                                                    onClick={() => toggleExpand(emp.id)}
                                                    className="btn"
                                                    style={{
                                                        padding: '0.4rem 0.8rem',
                                                        fontSize: '0.75rem',
                                                        background: expandedId === emp.id ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                                        color: expandedId === emp.id ? 'white' : 'var(--text-main)'
                                                    }}
                                                >
                                                    {expandedId === emp.id ? <><ChevronUp size={14} /> Minimizar</> : <><ChevronDown size={14} /> Ver Detalhes</>}
                                                </button>
                                            </td>
                                        </tr>
                                        {expandedId === emp.id && (
                                            <tr>
                                                <td colSpan="4" style={{ padding: 0 }}>
                                                    <EmployeePreview
                                                        employeeId={emp.id}
                                                        entries={entries}
                                                        contractMin={timeToMinutes(emp.workload || '08:00')}
                                                    />
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            <style>{`
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
        </div>
    );
};

export default HomeDashboard;
