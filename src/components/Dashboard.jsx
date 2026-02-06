import React, { useState, useMemo } from 'react';
import { useHours } from '../context/HoursContext';
import { timeToMinutes, calculateDayStats, minutesToTime } from '../utils/timeCalculations';
import { exportToPDF, exportToExcel } from '../utils/exportUtils';
import { FileText, Download, TrendingUp, Calendar, ChevronLeft, ChevronRight, Wallet } from 'lucide-react';

const Dashboard = ({ employeeId }) => {
    const { employees, entries } = useHours();
    const employee = employees.find(e => e.id === employeeId);
    const employeeEntries = entries[employeeId] || {};

    const [currentViewDate, setCurrentViewDate] = useState(new Date());

    const monthYearStr = useMemo(() => {
        return currentViewDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    }, [currentViewDate]);

    const changeMonth = (offset) => {
        const newDate = new Date(currentViewDate);
        newDate.setMonth(newDate.getMonth() + offset);
        setCurrentViewDate(newDate);
    };

    // Cálculos consolidados
    const stats = useMemo(() => {
        const dates = Object.keys(employeeEntries);
        const contractMin = timeToMinutes(employee?.workload || '08:00');

        let monthWorked = 0;
        let monthOvertime = 0;
        let monthDelay = 0;
        let totalBalance = 0;

        const currentMonth = currentViewDate.getMonth();
        const currentYear = currentViewDate.getFullYear();

        dates.forEach(dateStr => {
            const entryDate = new Date(dateStr + 'T00:00:00');
            const entry = employeeEntries[dateStr];
            const dayStats = calculateDayStats({
                ...entry,
                contractHoursMinutes: contractMin
            });

            // Saldo acumulado (Banco de Horas) - Sempre calculado para todos os registros
            totalBalance += (dayStats.overtimeMinutes - dayStats.delayMinutes);

            // Totais do mês selecionado
            if (entryDate.getMonth() === currentMonth && entryDate.getFullYear() === currentYear) {
                monthWorked += dayStats.workedMinutes;
                monthOvertime += dayStats.overtimeMinutes;
                monthDelay += dayStats.delayMinutes;
            }
        });

        return { monthWorked, monthOvertime, monthDelay, totalBalance };
    }, [employeeEntries, employee, currentViewDate]);

    if (!employee) return null;

    return (
        <div className="glass-card" style={{ marginTop: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <TrendingUp size={20} color="var(--primary)" /> Dashboard: {employee.name}
                </h2>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'rgba(255,255,255,0.05)', padding: '0.5rem 1rem', borderRadius: '0.5rem' }}>
                    <button onClick={() => changeMonth(-1)} className="btn" style={{ padding: '0.25rem', background: 'transparent' }}><ChevronLeft size={20} /></button>
                    <span style={{ minWidth: '140px', textAlign: 'center', fontWeight: 'bold', textTransform: 'capitalize' }}>
                        {monthYearStr}
                    </span>
                    <button onClick={() => changeMonth(1)} className="btn" style={{ padding: '0.25rem', background: 'transparent' }}><ChevronRight size={20} /></button>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                <div className="glass-card" style={{ background: 'rgba(255,255,255,0.02)', borderLeft: '4px solid var(--primary)' }}>
                    <p style={{ color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Mês: Trabalhado</p>
                    <p style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{minutesToTime(stats.monthWorked)}h</p>
                </div>
                <div className="glass-card" style={{ background: 'rgba(255,255,255,0.02)', borderLeft: '4px solid var(--success)' }}>
                    <p style={{ color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Mês: Extras</p>
                    <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--success)' }}>+{minutesToTime(stats.monthOvertime)}h</p>
                </div>
                <div className="glass-card" style={{ background: 'rgba(255,255,255,0.02)', borderLeft: '4px solid var(--danger)' }}>
                    <p style={{ color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Mês: Atrasos</p>
                    <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--danger)' }}>-{minutesToTime(stats.monthDelay)}h</p>
                </div>
                <div className="glass-card" style={{ background: 'rgba(99,102,241,0.05)', borderLeft: '4px solid #a855f7' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        <Wallet size={12} /> Saldo Geral (Banco)
                    </div>
                    <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: stats.totalBalance >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                        {stats.totalBalance >= 0 ? '+' : '-'}{minutesToTime(Math.abs(stats.totalBalance))}h
                    </p>
                </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
                <button onClick={() => exportToPDF(employee, entries)} className="btn" style={{ background: 'rgba(99,102,241,0.1)', color: '#6366f1', flex: 1, justifyContent: 'center' }}>
                    <FileText size={18} /> Relatório PDF
                </button>
                <button onClick={() => exportToExcel(employee, entries)} className="btn" style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981', flex: 1, justifyContent: 'center' }}>
                    <Download size={18} /> Relatório Excel
                </button>
            </div>
        </div>
    );
};

export default Dashboard;
