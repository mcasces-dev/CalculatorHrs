import React, { useState, useEffect } from 'react';
import { useHours } from '../context/HoursContext';
import { timeToMinutes, calculateDayStats, minutesToTime } from '../utils/timeCalculations';
import { Save, Clock, AlertCircle, Coffee } from 'lucide-react';

const TimeTracker = ({ employeeId }) => {
    const { employees, entries, logHours } = useHours();
    const employee = employees.find(e => e.id === employeeId);

    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [dayEntry, setDayEntry] = useState({
        start: '08:00',
        end: '18:00',
        breakStart: '12:00',
        breakEnd: '13:00',
        isAbsence: false,
        justified: false,
        absenceTurn: 'integral',
        isDayOff: false
    });

    // Carregar dados existentes ao mudar data ou funcionário com fallbacks robustos
    useEffect(() => {
        const savedEntry = entries[employeeId]?.[selectedDate];
        if (savedEntry) {
            setDayEntry({
                start: savedEntry.start || '08:00',
                end: savedEntry.end || '18:00',
                breakStart: savedEntry.breakStart || '12:00',
                breakEnd: savedEntry.breakEnd || '13:00',
                isAbsence: savedEntry.isAbsence || false,
                justified: savedEntry.justified || false,
                absenceTurn: savedEntry.absenceTurn || 'integral',
                isDayOff: savedEntry.isDayOff || false
            });
        } else {
            setDayEntry({
                start: '08:00',
                end: '18:00',
                breakStart: '12:00',
                breakEnd: '13:00',
                isAbsence: false,
                justified: false,
                absenceTurn: 'integral',
                isDayOff: false
            });
        }
    }, [selectedDate, employeeId, entries]);

    const handleSave = () => {
        logHours(employeeId, selectedDate, { ...dayEntry });
        alert('Registro de ponto salvo com sucesso!');
    };

    const currentStats = calculateDayStats({
        ...dayEntry,
        contractHoursMinutes: timeToMinutes(employee?.workload || '08:00')
    });

    // Safe access to absence turn for display
    const turnLabel = (dayEntry.absenceTurn || 'integral').toUpperCase();

    return (
        <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Clock size={20} color="var(--primary)" /> Lançamento Diário
                </h2>
                <input
                    type="date"
                    className="input-field"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                />
            </div>

            <div className="glass-card" style={{ background: 'rgba(255,255,255,0.02)', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    {/* Opção de Folga */}
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: '500', color: dayEntry.isDayOff ? '#a855f7' : 'inherit' }}>
                        <input
                            type="checkbox"
                            checked={dayEntry.isDayOff}
                            onChange={e => {
                                const checked = e.target.checked;
                                setDayEntry({
                                    ...dayEntry,
                                    isDayOff: checked,
                                    isAbsence: checked ? false : dayEntry.isAbsence
                                });
                            }}
                        />
                        <Coffee size={16} /> Marcar como Folga
                    </label>

                    {/* Opção de Falta */}
                    {!dayEntry.isDayOff && (
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: '500' }}>
                            <input
                                type="checkbox"
                                checked={dayEntry.isAbsence}
                                onChange={e => setDayEntry({ ...dayEntry, isAbsence: e.target.checked })}
                            />
                            Marcar como Falta
                        </label>
                    )}

                    {dayEntry.isAbsence && !dayEntry.isDayOff && (
                        <>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: 'var(--success)' }}>
                                <input
                                    type="checkbox"
                                    checked={dayEntry.justified}
                                    onChange={e => setDayEntry({ ...dayEntry, justified: e.target.checked })}
                                />
                                Justificada
                            </label>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <select
                                    className="input-field"
                                    style={{ padding: '0.4rem' }}
                                    value={dayEntry.absenceTurn || 'integral'}
                                    onChange={e => setDayEntry({ ...dayEntry, absenceTurn: e.target.value })}
                                >
                                    <option value="integral">Dia Integral</option>
                                    <option value="manha">Manhã (50%)</option>
                                    <option value="tarde">Tarde (50%)</option>
                                </select>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {(!dayEntry.isAbsence && !dayEntry.isDayOff) ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <label style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Entrada</label>
                        <input type="time" className="input-field" value={dayEntry.start} onChange={e => setDayEntry({ ...dayEntry, start: e.target.value })} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <label style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Início Intervalo</label>
                        <input type="time" className="input-field" value={dayEntry.breakStart} onChange={e => setDayEntry({ ...dayEntry, breakStart: e.target.value })} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <label style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Fim Intervalo</label>
                        <input type="time" className="input-field" value={dayEntry.breakEnd} onChange={e => setDayEntry({ ...dayEntry, breakEnd: e.target.value })} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <label style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Saída</label>
                        <input type="time" className="input-field" value={dayEntry.end} onChange={e => setDayEntry({ ...dayEntry, end: e.target.value })} />
                    </div>
                </div>
            ) : (
                <div style={{
                    padding: '2rem',
                    textAlign: 'center',
                    background: dayEntry.isDayOff ? 'rgba(168, 85, 247, 0.05)' : 'rgba(239,68,68,0.05)',
                    borderRadius: '1rem',
                    marginBottom: '2rem',
                    border: '1px dashed',
                    borderColor: dayEntry.isDayOff ? '#a855f7' : 'var(--danger)'
                }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                        {dayEntry.isDayOff ? <Coffee size={32} color="#a855f7" /> : <AlertCircle size={32} color="var(--danger)" />}
                        <p style={{ fontWeight: '600', color: dayEntry.isDayOff ? '#a855f7' : 'var(--danger)' }}>
                            {dayEntry.isDayOff ? 'DIA DE FOLGA REGISTRADO' : `FALTA ${turnLabel} REGISTRADA`}
                        </p>
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                            {dayEntry.isDayOff
                                ? 'Este dia não afetará os cálculos de horas.'
                                : (dayEntry.justified ? 'Falta abonada: Não gera desconto.' : 'Falta não justificada: O valor da jornada será descontado do saldo.')}
                        </p>
                    </div>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
                <div className="glass-card" style={{ padding: '1rem', textAlign: 'center', borderColor: 'var(--primary)', background: 'rgba(99,102,241,0.05)' }}>
                    <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Trabalhadas</p>
                    <p style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{minutesToTime(currentStats.workedMinutes)}h</p>
                </div>
                <div className="glass-card" style={{ padding: '1rem', textAlign: 'center', borderColor: 'var(--success)', background: 'rgba(16,185,129,0.05)' }}>
                    <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Extras</p>
                    <p style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--success)' }}>+{minutesToTime(currentStats.overtimeMinutes)}h</p>
                </div>
                <div className="glass-card" style={{ padding: '1rem', textAlign: 'center', borderColor: 'var(--danger)', background: 'rgba(239,68,68,0.05)' }}>
                    <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{currentStats.delayMinutes > 0 ? (dayEntry.isAbsence && !dayEntry.justified ? 'Desconto Falta' : 'Atraso/Déficit') : 'Atraso'}</p>
                    <p style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--danger)' }}>-{minutesToTime(currentStats.delayMinutes)}h</p>
                </div>
            </div>

            <button onClick={handleSave} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '1rem', fontWeight: 'bold' }}>
                <Save size={20} /> Salvar Registro de Ponto
            </button>
        </div>
    );
};

export default TimeTracker;
