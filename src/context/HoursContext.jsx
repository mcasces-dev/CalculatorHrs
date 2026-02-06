import React, { createContext, useContext, useState, useEffect } from 'react';

const HoursContext = createContext();

export const HoursProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(() => {
        return localStorage.getItem('calc-hrs-auth') === 'true';
    });

    const [employees, setEmployees] = useState(() => {
        const saved = localStorage.getItem('calc-hrs-employees');
        return saved ? JSON.parse(saved) : [];
    });

    const [entries, setEntries] = useState(() => {
        const saved = localStorage.getItem('calc-hrs-entries');
        return saved ? JSON.parse(saved) : {};
    });

    useEffect(() => {
        localStorage.setItem('calc-hrs-auth', isAuthenticated);
    }, [isAuthenticated]);

    useEffect(() => {
        localStorage.setItem('calc-hrs-employees', JSON.stringify(employees));
    }, [employees]);

    useEffect(() => {
        localStorage.setItem('calc-hrs-entries', JSON.stringify(entries));
    }, [entries]);

    const login = (user, pass) => {
        // Usuário e senha padrão: admin / 1234
        if (user === 'admin' && pass === '1234') {
            setIsAuthenticated(true);
            return true;
        }
        return false;
    };

    const logout = () => {
        setIsAuthenticated(false);
    };

    const addEmployee = (employee) => {
        setEmployees(prev => [...prev, { ...employee, id: Date.now().toString() }]);
    };

    const updateEmployee = (id, updatedData) => {
        setEmployees(prev => prev.map(emp => emp.id === id ? { ...emp, ...updatedData } : emp));
    };

    const deleteEmployee = (id) => {
        setEmployees(prev => prev.filter(emp => emp.id !== id));
        const newEntries = { ...entries };
        delete newEntries[id];
        setEntries(newEntries);
    };

    const logHours = (employeeId, date, entryData) => {
        setEntries(prev => ({
            ...prev,
            [employeeId]: {
                ...(prev[employeeId] || {}),
                [date]: entryData
            }
        }));
    };

    return (
        <HoursContext.Provider value={{
            isAuthenticated,
            login,
            logout,
            employees,
            entries,
            addEmployee,
            updateEmployee,
            deleteEmployee,
            logHours
        }}>
            {children}
        </HoursContext.Provider>
    );
};

export const useHours = () => {
    const context = useContext(HoursContext);
    if (!context) throw new Error('useHours deve ser usado dentro de um HoursProvider');
    return context;
};
