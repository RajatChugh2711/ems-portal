import { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('currentUser');
    return saved ? JSON.parse(saved) : null;
  });

  const [employees, setEmployees] = useState(() => {
    const saved = localStorage.getItem('employees');
    if (saved) return JSON.parse(saved);
    // Seed default admin
    return [
      {
        empNo: '2600001',
        name: 'Admin User',
        photo: '',
        location: 'Head Office',
        division: 'Administration',
        designation: 'System Admin',
        dateOfJoining: '2020-01-01',
        gender: 'Male',
        category: 'Approval User',
        systemAccess: 'Yes',
        userId: 'admin',
        password: 'admin123',
      },
    ];
  });

  const [leaveApplications, setLeaveApplications] = useState(() => {
    const saved = localStorage.getItem('leaveApplications');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('employees', JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem('leaveApplications', JSON.stringify(leaveApplications));
  }, [leaveApplications]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('currentUser', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('currentUser');
    }
  }, [currentUser]);

  const generateEmpNo = () => {
    const maxNo = employees.reduce((max, emp) => {
      const n = parseInt(emp.empNo);
      return n > max ? n : max;
    }, 2600000);
    return String(maxNo + 1);
  };

  const generateAppNo = () => {
    const now = new Date();
    const yy = String(now.getFullYear()).slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const prefix = `${yy}${mm}`;
    const existing = leaveApplications.filter(a => a.appNo.startsWith(prefix));
    const serial = String(existing.length + 1).padStart(4, '0');
    return `${prefix}${serial}`;
  };

  const addEmployee = (emp) => {
    const newEmp = { ...emp, empNo: generateEmpNo() };
    setEmployees(prev => [...prev, newEmp]);
    return newEmp;
  };

  const updateEmployee = (empNo, updates) => {
    setEmployees(prev => prev.map(e => e.empNo === empNo ? { ...e, ...updates } : e));
  };

  const deleteEmployee = (empNo) => {
    setEmployees(prev => prev.filter(e => e.empNo !== empNo));
  };

  const addLeaveApplication = (app) => {
    const newApp = { ...app, appNo: generateAppNo() };
    setLeaveApplications(prev => [...prev, newApp]);
    return newApp;
  };

  const updateLeaveStatus = (appNo, status) => {
    setLeaveApplications(prev =>
      prev.map(a => a.appNo === appNo ? { ...a, status } : a)
    );
  };

  const login = (userId, password) => {
    const emp = employees.find(
      e => e.systemAccess === 'Yes' && e.userId === userId && e.password === password
    );
    if (emp) {
      setCurrentUser(emp);
      return { success: true, emp };
    }
    return { success: false };
  };

  const logout = () => setCurrentUser(null);

  return (
    <AppContext.Provider value={{
      currentUser, employees, leaveApplications,
      login, logout,
      addEmployee, updateEmployee, deleteEmployee,
      addLeaveApplication, updateLeaveStatus,
      generateEmpNo,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
