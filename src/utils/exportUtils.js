import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { minutesToTime, timeToMinutes, calculateDayStats, formatDateBR, getWeekIdentifier } from './timeCalculations';

const formatTurn = (turn) => {
    switch (turn) {
        case 'manha': return 'Manhã';
        case 'tarde': return 'Tarde';
        default: return 'Integral';
    }
};

export const exportToPDF = (employee, entries, startDate, endDate) => {
    try {
        const doc = new jsPDF();
        const employeeEntries = entries[employee.id] || {};
        let filteredDates = Object.keys(employeeEntries).sort();
        if (startDate && endDate) {
            filteredDates = filteredDates.filter(date => date >= startDate && date <= endDate);
        }

        if (filteredDates.length === 0) {
            alert('Não há registros para este período.');
            return;
        }

        doc.setFontSize(18);
        doc.text(`Relatório de Horas: ${employee.name}`, 14, 20);
        doc.setFontSize(10);
        doc.text(`Carga Horaria: ${employee.workload}h/dia`, 14, 28);
        if (startDate && endDate) {
            doc.text(`Periodo: ${formatDateBR(new Date(startDate + 'T00:00:00'))} ate ${formatDateBR(new Date(endDate + 'T00:00:00'))}`, 14, 33);
        }

        let totalWorked = 0;
        let absences = 0;
        const weeklyBuckets = {};

        const tableData = filteredDates.map(date => {
            const entry = employeeEntries[date];
            const stats = calculateDayStats({
                ...entry,
                contractHoursMinutes: timeToMinutes(employee.workload)
            });

            const weekId = getWeekIdentifier(date);
            if (!weeklyBuckets[weekId]) {
                weeklyBuckets[weekId] = { worked: 0, contract: 0 };
            }
            weeklyBuckets[weekId].worked += stats.workedMinutes;
            weeklyBuckets[weekId].contract += stats.contractMinutes;

            totalWorked += stats.workedMinutes;
            if (entry.isAbsence) absences++;

            let horarioDisplay = entry.isDayOff
                ? 'FOLGA'
                : entry.isAbsence
                    ? `FALTA (${formatTurn(entry.absenceTurn || 'integral')})`
                    : `${entry.start} - ${entry.end}`;

            return [
                formatDateBR(new Date(date + 'T00:00:00')),
                horarioDisplay,
                entry.isDayOff ? '-' : entry.isAbsence ? (entry.justified ? 'Abonado' : 'Desconto') : `${entry.breakStart} - ${entry.breakEnd}`,
                minutesToTime(stats.workedMinutes) + 'h',
                minutesToTime(stats.overtimeMinutes) + 'h',
                minutesToTime(stats.delayMinutes) + 'h'
            ];
        });

        // Calcular totais finais via compensação semanal
        let totalOvertime = 0;
        let totalDelay = 0;
        Object.values(weeklyBuckets).forEach(bucket => {
            const diff = bucket.worked - bucket.contract;
            if (diff > 0) totalOvertime += diff;
            else if (diff < 0) totalDelay += Math.abs(diff);
        });

        autoTable(doc, {
            startY: startDate && endDate ? 38 : 35,
            head: [['Data', 'Horario', 'Info/Intervalo', 'Trabalhadas', 'Extras (Dia)', 'Atrasos (Dia)']],
            body: tableData,
            theme: 'grid',
            headStyles: { fillColor: [99, 102, 241] }
        });

        const finalY = doc.lastAutoTable.finalY + 10;
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('RESUMO DO PERIODO (COMPENSACAO SEMANAL)', 14, finalY);

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Total Trabalhado: ${minutesToTime(totalWorked)}h`, 14, finalY + 8);
        doc.text(`Saldo de Extras Semanais: ${minutesToTime(totalOvertime)}h`, 14, finalY + 14);
        doc.text(`Saldo de Atrasos Semanais: ${minutesToTime(totalDelay)}h`, 14, finalY + 20);
        doc.text(`Total Faltas: ${absences}`, 14, finalY + 26);

        const balance = totalOvertime - totalDelay;
        doc.setFont('helvetica', 'bold');
        doc.text(`Saldo Final Acumulado: ${balance >= 0 ? '+' : '-'}${minutesToTime(Math.abs(balance))}h`, 14, finalY + 34);

        doc.save(`Relatorio_${employee.name.replace(/\s+/g, '_')}.pdf`);
    } catch (error) {
        console.error('Erro ao exportar PDF:', error);
        alert('Erro ao gerar o PDF.');
    }
};

export const exportToExcel = (employee, entries, startDate, endDate) => {
    try {
        const employeeEntries = entries[employee.id] || {};
        let filteredDates = Object.keys(employeeEntries).sort();
        if (startDate && endDate) {
            filteredDates = filteredDates.filter(date => date >= startDate && date <= endDate);
        }

        if (filteredDates.length === 0) {
            alert('Não há registros para este período.');
            return;
        }

        let totalWorked = 0;
        let absences = 0;
        const weeklyBuckets = {};

        const data = filteredDates.map(date => {
            const entry = employeeEntries[date];
            const stats = calculateDayStats({
                ...entry,
                contractHoursMinutes: timeToMinutes(employee.workload)
            });

            const weekId = getWeekIdentifier(date);
            if (!weeklyBuckets[weekId]) {
                weeklyBuckets[weekId] = { worked: 0, contract: 0 };
            }
            weeklyBuckets[weekId].worked += stats.workedMinutes;
            weeklyBuckets[weekId].contract += stats.contractMinutes;

            totalWorked += stats.workedMinutes;
            if (entry.isAbsence) absences++;

            return {
                'Data': formatDateBR(new Date(date + 'T00:00:00')),
                'Situacao': entry.isDayOff ? 'FOLGA' : (entry.isAbsence ? 'FALTA' : 'Presente'),
                'Trabalhadas': minutesToTime(stats.workedMinutes),
                'Extras (Dia)': minutesToTime(stats.overtimeMinutes),
                'Atrasos (Dia)': minutesToTime(stats.delayMinutes)
            };
        });

        let totalOvertime = 0;
        let totalDelay = 0;
        Object.values(weeklyBuckets).forEach(bucket => {
            const diff = bucket.worked - bucket.contract;
            if (diff > 0) totalOvertime += diff;
            else if (diff < 0) totalDelay += Math.abs(diff);
        });

        const balance = totalOvertime - totalDelay;
        data.push({});
        data.push({
            'Data': 'TOTAIS (SEMANAL)',
            'Situacao': `Faltas: ${absences}`,
            'Trabalhadas': minutesToTime(totalWorked),
            'Extras (Dia)': `Extra Sem: ${minutesToTime(totalOvertime)}`,
            'Atrasos (Dia)': `Atraso Sem: ${minutesToTime(totalDelay)}`
        });
        data.push({ 'Data': 'SALDO FINAL', 'Atrasos (Dia)': `${balance >= 0 ? '+' : '-'}${minutesToTime(Math.abs(balance))}` });

        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Horas");
        XLSX.writeFile(workbook, `Relatorio_${employee.name.replace(/\s+/g, '_')}.xlsx`);
    } catch (error) {
        console.error('Erro ao exportar Excel:', error);
        alert('Erro ao gerar o Excel.');
    }
};
