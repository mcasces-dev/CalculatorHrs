/**
 * Utilitários para cálculos de tempo e horas trabalhadas
 */

/**
 * Converte string "HH:mm" para minutos totais desde o início do dia
 * @param {string} timeStr 
 * @returns {number}
 */
export const timeToMinutes = (timeStr) => {
    if (!timeStr) return 0;
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
};

/**
 * Converte minutos totais para string "HH:mm"
 * @param {number} totalMinutes 
 * @returns {string}
 */
export const minutesToTime = (totalMinutes) => {
    const isNegative = totalMinutes < 0;
    const absoluteMinutes = Math.abs(totalMinutes);
    const hours = Math.floor(absoluteMinutes / 60);
    const minutes = absoluteMinutes % 60;
    const sign = isNegative ? '-' : '';
    return `${sign}${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
};

/**
 * Calcula horas trabalhadas e carga horária contratual
 * @param {Object} entry { start, end, breakStart, breakEnd, contractHoursMinutes, isAbsence, justified, absenceTurn, isDayOff }
 * @returns {Object} { workedMinutes, contractMinutes, delayMinutes, overtimeMinutes }
 */
export const calculateDayStats = (entry) => {
    const {
        start,
        end,
        breakStart,
        breakEnd,
        contractHoursMinutes = 480,
        isAbsence = false,
        justified = false,
        absenceTurn = 'integral',
        isDayOff = false
    } = entry;

    // Se for folga ou falta justificada, a carga horária "desaparece" para não gerar déficit
    if (isDayOff || (isAbsence && justified)) {
        return { workedMinutes: 0, contractMinutes: 0, overtimeMinutes: 0, delayMinutes: 0 };
    }

    // Se for falta não justificada
    if (isAbsence && !justified) {
        const multiplier = absenceTurn === 'integral' ? 1 : 0.5;
        const deduction = contractHoursMinutes * multiplier;
        return {
            workedMinutes: 0,
            contractMinutes: deduction, // A carga continua mas não houve trabalho
            overtimeMinutes: 0,
            delayMinutes: deduction
        };
    }

    if (!start || !end) return { workedMinutes: 0, contractMinutes: contractHoursMinutes, overtimeMinutes: 0, delayMinutes: contractHoursMinutes };

    const startMin = timeToMinutes(start);
    const endMin = timeToMinutes(end);
    let workedMin = endMin - startMin;

    if (breakStart && breakEnd) {
        const bStartMin = timeToMinutes(breakStart);
        const bEndMin = timeToMinutes(breakEnd);
        const breakDuration = bEndMin - bStartMin;
        if (breakDuration > 0) {
            workedMin -= breakDuration;
        }
    }

    const diff = workedMin - contractHoursMinutes;

    return {
        workedMinutes: workedMin,
        contractMinutes: contractHoursMinutes,
        overtimeMinutes: diff > 0 ? diff : 0,
        delayMinutes: diff < 0 ? Math.abs(diff) : 0
    };
};

/**
 * Retorna o identificador da semana para uma data (usando o Domingo como início)
 * @param {string} dateStr 
 * @returns {string} YYYY-MM-DD (do Domingo inicial)
 */
export const getWeekIdentifier = (dateStr) => {
    const d = new Date(dateStr + 'T00:00:00');
    const day = d.getDay(); // 0 (Dom) a 6 (Sab)
    const diff = d.getDate() - day;
    const sunday = new Date(d.setDate(diff));
    return sunday.toISOString().split('T')[0];
};

/**
 * Formata data para exibição PT-BR
 * @param {Date} date 
 * @returns {string}
 */
export const formatDateBR = (date) => {
    return new Intl.DateTimeFormat('pt-BR').format(date);
};
