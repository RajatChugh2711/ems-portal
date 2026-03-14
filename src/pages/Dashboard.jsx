import { useState } from 'react';
import { useApp } from '../context/AppContext';
import Navbar from '../components/Navbar';
import {
  Clock, CheckCircle, FileText, Users, TrendingUp, Calendar, X
} from 'lucide-react';

const LEAVE_TYPE_COLORS = {
  'Death Leave': '#ef4444',
  'Sick Leave': '#f59e0b',
  'Emergency Leave': '#8b5cf6',
  'Maternity Leave': '#ec4899',
  'Paternity Leave': '#3b82f6',
};

export default function Dashboard() {
  const { currentUser, employees, leaveApplications } = useApp();
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  const myLeaves = leaveApplications.filter(a => a.empNo === currentUser?.empNo);
  const allPending = leaveApplications.filter(a => a.status === 'Pending');
  const allApproved = leaveApplications.filter(a => a.status === 'Approved');

  const leaveTypeCounts = myLeaves.reduce((acc, a) => {
    acc[a.leaveType] = (acc[a.leaveType] || 0) + 1;
    return acc;
  }, {});

  const isApprover = currentUser?.category === 'Approval User';

  const stats = [
    {
      label: 'My Pending Leaves',
      value: myLeaves.filter(a => a.status === 'Pending').length,
      icon: <Clock size={24} />,
      color: '#f59e0b',
      bg: '#fef3c7',
    },
    {
      label: 'My Approved Leaves',
      value: myLeaves.filter(a => a.status === 'Approved').length,
      icon: <CheckCircle size={24} />,
      color: '#10b981',
      bg: '#d1fae5',
    },
    {
      label: isApprover ? 'Total Pending (All)' : 'Total Applications',
      value: isApprover ? allPending.length : myLeaves.length,
      icon: <FileText size={24} />,
      color: '#6366f1',
      bg: '#ede9fe',
    },
    {
      label: 'Total Employees',
      value: employees.length,
      icon: <Users size={24} />,
      color: '#3b82f6',
      bg: '#dbeafe',
    },
  ];

  return (
    <div className="page-layout">
      <Navbar />
      <div className="page-content">
        {/* Welcome Banner */}
        <div className="welcome-banner">
          <div className="welcome-left">
            <h2>Welcome back,</h2>
            <h1>{currentUser?.name}</h1>
            <p>{currentUser?.designation} &bull; {currentUser?.division} &bull; {currentUser?.location}</p>
          </div>
          <div className="welcome-right">
            <div className="welcome-avatar">
              {currentUser?.photo ? (
                <img src={currentUser.photo} alt="profile" />
              ) : (
                <span>{currentUser?.name?.charAt(0)}</span>
              )}
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="stats-grid">
          {stats.map((s, i) => (
            <div key={i} className="stat-card" style={{ borderTopColor: s.color }}>
              <div className="stat-icon" style={{ background: s.bg, color: s.color }}>
                {s.icon}
              </div>
              <div className="stat-info">
                <h3>{s.value}</h3>
                <p>{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="dashboard-grid">
          {/* Leave Type Summary */}
          <div className="dash-card">
            <div className="card-header">
              <TrendingUp size={20} />
              <h3>My Leave Type Summary</h3>
            </div>
            {Object.keys(leaveTypeCounts).length === 0 ? (
              <p className="empty-msg">No leave applications yet.</p>
            ) : (
              <div className="leave-type-list">
                {Object.entries(leaveTypeCounts).map(([type, count]) => (
                  <div key={type} className="leave-type-row">
                    <div className="leave-type-dot" style={{ background: LEAVE_TYPE_COLORS[type] || '#6b7280' }}></div>
                    <span>{type}</span>
                    <span className="leave-count">{count} application{count > 1 ? 's' : ''}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Applications */}
          <div className="dash-card">
            <div className="card-header">
              <Calendar size={20} />
              <h3>{isApprover ? 'Recent Applications (All)' : 'My Recent Applications'}</h3>
            </div>
            <div className="recent-list">
              {(isApprover ? leaveApplications : myLeaves).slice(-5).reverse().map(app => (
                <div key={app.appNo} className="recent-item">
                  <div>
                    <p className="app-no">#{app.appNo}</p>
                    <p className="app-type">{app.leaveType} &bull; {app.noOfDays} day{app.noOfDays > 1 ? 's' : ''}</p>
                  </div>
                  <span className={`status-badge ${app.status.toLowerCase()}`}>{app.status}</span>
                </div>
              ))}
              {(isApprover ? leaveApplications : myLeaves).length === 0 && (
                <p className="empty-msg">No recent applications.</p>
              )}
            </div>
          </div>

          {/* Employee List */}
          <div className="dash-card full-width">
            <div className="card-header">
              <Users size={20} />
              <h3>Employees — Click to view details</h3>
            </div>
            <div className="emp-grid">
              {employees.map(emp => (
                <div key={emp.empNo} className="emp-chip" onClick={() => setSelectedEmployee(emp)}>
                  <div className="emp-chip-avatar">
                    {emp.photo ? <img src={emp.photo} alt={emp.name} /> : <span>{emp.name.charAt(0)}</span>}
                  </div>
                  <div>
                    <p>{emp.name}</p>
                    <small>{emp.designation}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Employee Detail Panel */}
      {selectedEmployee && (
        <div className="emp-panel-overlay" onClick={() => setSelectedEmployee(null)}>
          <div className="emp-panel" onClick={e => e.stopPropagation()}>
            <button className="panel-close" onClick={() => setSelectedEmployee(null)}><X size={20} /></button>
            <div className="panel-photo">
              {selectedEmployee.photo ? (
                <img src={selectedEmployee.photo} alt={selectedEmployee.name} />
              ) : (
                <div className="panel-avatar-placeholder">
                  <span>{selectedEmployee.name.charAt(0)}</span>
                </div>
              )}
            </div>
            <h2>{selectedEmployee.name}</h2>
            <span className="panel-badge">{selectedEmployee.category}</span>
            <div className="panel-details">
              {[
                ['Emp No', selectedEmployee.empNo],
                ['Location', selectedEmployee.location],
                ['Division', selectedEmployee.division],
                ['Designation', selectedEmployee.designation],
                ['Date of Joining', selectedEmployee.dateOfJoining],
                ['Gender', selectedEmployee.gender],
                ['System Access', selectedEmployee.systemAccess],
              ].map(([label, value]) => (
                <div key={label} className="panel-row">
                  <span className="panel-label">{label}</span>
                  <span className="panel-value">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
