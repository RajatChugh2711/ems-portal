import { useState } from 'react';
import { useApp } from '../context/AppContext';
import Navbar from '../components/Navbar';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  Plus, X, FileDown, Check, Clock, Search, Calendar,
  Info, ChevronDown, ChevronUp
} from 'lucide-react';

const LEAVE_TYPES = [
  'Death Leave',
  'Sick Leave',
  'Emergency Leave',
  'Maternity Leave',
  'Paternity Leave',
];

const LEAVE_REMARKS = {
  'Death Leave': '3 days (father, mother, brother, sister) | 2 days (uncle, aunt)',
  'Sick Leave': '21 days full gross | 14 days ¾ gross | 35 days ½ gross | 112 days ¼ gross',
  'Emergency Leave': '6 days in one year & 2 days each time',
  'Maternity Leave': 'Paid to female employees for 98 days, only 3 times during tenure (pre & post delivery)',
  'Paternity Leave': 'As per company policy',
};

const LEAVE_TYPE_COLORS = {
  'Death Leave': '#ef4444',
  'Sick Leave': '#f59e0b',
  'Emergency Leave': '#8b5cf6',
  'Maternity Leave': '#ec4899',
  'Paternity Leave': '#3b82f6',
};

function calcDays(start, end) {
  if (!start || !end) return 0;
  const d1 = new Date(start);
  const d2 = new Date(end);
  const diff = Math.ceil((d2 - d1) / (1000 * 60 * 60 * 24)) + 1;
  return diff > 0 ? diff : 0;
}

export default function LeaveApplication() {
  const { currentUser, employees, leaveApplications, addLeaveApplication, updateLeaveStatus } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [expandedApp, setExpandedApp] = useState(null);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [form, setForm] = useState({
    leaveStartDate: '',
    leaveEndDate: '',
    leaveType: 'Sick Leave',
    approveBy: '',
    overallRemarks: '',
  });
  const [errors, setErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState('');

  const isApprover = currentUser?.category === 'Approval User';
  const approvers = employees.filter(e => e.category === 'Approval User');

  const allApps = isApprover
    ? leaveApplications
    : leaveApplications.filter(a => a.empNo === currentUser?.empNo);

  const filtered = allApps.filter(a => {
    const matchSearch =
      a.appNo.includes(search) ||
      a.empName?.toLowerCase().includes(search.toLowerCase()) ||
      a.leaveType.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'All' || a.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const noOfDays = calcDays(form.leaveStartDate, form.leaveEndDate);

  const validate = () => {
    const errs = {};
    if (!form.leaveStartDate) errs.leaveStartDate = 'Start date required';
    if (!form.leaveEndDate) errs.leaveEndDate = 'End date required';
    if (form.leaveEndDate && form.leaveStartDate && form.leaveEndDate < form.leaveStartDate) {
      errs.leaveEndDate = 'End date must be after start date';
    }
    if (!form.approveBy) errs.approveBy = 'Please select an approver';
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    const app = {
      ...form,
      empNo: currentUser.empNo,
      empName: currentUser.name,
      location: currentUser.location,
      division: currentUser.division,
      designation: currentUser.designation,
      dateOfJoining: currentUser.dateOfJoining,
      noOfDays,
      status: 'Pending',
    };
    const newApp = addLeaveApplication(app);
    setShowForm(false);
    setForm({ leaveStartDate: '', leaveEndDate: '', leaveType: 'Sick Leave', approveBy: '', overallRemarks: '' });
    setErrors({});
    setSuccessMsg(`Application #${newApp.appNo} submitted successfully!`);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  const generatePDF = (app) => {
    const doc = new jsPDF();

    // Header
    doc.setFillColor(67, 56, 202);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('LEAVE APPLICATION', 105, 18, { align: 'center' });
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text('Employee Management System', 105, 28, { align: 'center' });
    doc.setFontSize(10);
    doc.text(`Application No: ${app.appNo}`, 105, 36, { align: 'center' });

    doc.setTextColor(0, 0, 0);

    autoTable(doc, {
      startY: 50,
      head: [['Field', 'Details']],
      body: [
        ['Application Number', app.appNo],
        ['Employee Number', app.empNo],
        ['Employee Name', app.empName],
        ['Location', app.location],
        ['Division', app.division],
        ['Designation', app.designation],
        ['Date of Joining', app.dateOfJoining],
        ['Leave Start Date', app.leaveStartDate],
        ['Leave End Date', app.leaveEndDate],
        ['No. of Days', String(app.noOfDays)],
        ['Leave Type', app.leaveType],
        ['Leave Policy', LEAVE_REMARKS[app.leaveType] || '-'],
        ['Approve By', app.approveBy],
        ['Status', app.status],
        ['Overall Remarks', app.overallRemarks || '-'],
      ],
      headStyles: { fillColor: [67, 56, 202], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [245, 247, 255] },
      styles: { fontSize: 10, cellPadding: 5 },
      columnStyles: { 0: { fontStyle: 'bold', cellWidth: 60 } },
    });

    // Signature section
    const finalY = doc.lastAutoTable.finalY + 20;
    doc.setFontSize(10);
    doc.text('Employee Signature:', 20, finalY);
    doc.line(60, finalY, 100, finalY);
    doc.text('Authorized Signature:', 120, finalY);
    doc.line(160, finalY, 200, finalY);

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(`Generated on ${new Date().toLocaleString()}`, 105, 285, { align: 'center' });

    doc.save(`Leave_Application_${app.appNo}.pdf`);
  };

  return (
    <div className="page-layout">
      <Navbar />
      <div className="page-content">
        <div className="page-header">
          <div>
            <h1>Leave Applications</h1>
            <p>{allApps.length} application{allApps.length !== 1 ? 's' : ''} total</p>
          </div>
          <button className="btn-primary" onClick={() => setShowForm(true)}>
            <Plus size={18} /> New Application
          </button>
        </div>

        {successMsg && (
          <div className="success-alert">
            <Check size={18} /> {successMsg}
          </div>
        )}

        {/* Filters */}
        <div className="filters-row">
          <div className="search-bar">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search applications..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && <button onClick={() => setSearch('')}><X size={16} /></button>}
          </div>
          <div className="filter-tabs">
            {['All', 'Pending', 'Approved'].map(s => (
              <button
                key={s}
                className={`filter-tab ${filterStatus === s ? 'active' : ''}`}
                onClick={() => setFilterStatus(s)}
              >
                {s === 'Pending' && <Clock size={14} />}
                {s === 'Approved' && <Check size={14} />}
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Applications List */}
        <div className="apps-list">
          {filtered.length === 0 ? (
            <div className="empty-state">
              <Calendar size={48} />
              <p>No applications found.</p>
            </div>
          ) : (
            filtered.slice().reverse().map(app => (
              <div key={app.appNo} className="app-card">
                <div className="app-card-top" onClick={() => setExpandedApp(expandedApp === app.appNo ? null : app.appNo)}>
                  <div className="app-left">
                    <div className="app-type-dot" style={{ background: LEAVE_TYPE_COLORS[app.leaveType] || '#6b7280' }}></div>
                    <div>
                      <div className="app-title">
                        <span className="app-no">#{app.appNo}</span>
                        <span className="app-type-label">{app.leaveType}</span>
                      </div>
                      <div className="app-meta">
                        {isApprover && <span>{app.empName} &bull; </span>}
                        <span>{app.leaveStartDate} → {app.leaveEndDate}</span>
                        <span> &bull; {app.noOfDays} day{app.noOfDays !== 1 ? 's' : ''}</span>
                      </div>
                    </div>
                  </div>
                  <div className="app-right">
                    <span className={`status-badge ${app.status.toLowerCase()}`}>{app.status}</span>
                    {expandedApp === app.appNo ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </div>
                </div>

                {expandedApp === app.appNo && (
                  <div className="app-details">
                    <div className="detail-grid">
                      {[
                        ['Emp No', app.empNo],
                        ['Employee', app.empName],
                        ['Location', app.location],
                        ['Division', app.division],
                        ['Designation', app.designation],
                        ['Date of Joining', app.dateOfJoining],
                        ['Approve By', app.approveBy],
                        ['Remarks', app.overallRemarks || '—'],
                      ].map(([label, val]) => (
                        <div key={label} className="detail-item">
                          <span className="detail-label">{label}</span>
                          <span className="detail-value">{val}</span>
                        </div>
                      ))}
                    </div>

                    <div className="policy-info">
                      <Info size={15} />
                      <span><strong>Policy:</strong> {LEAVE_REMARKS[app.leaveType]}</span>
                    </div>

                    <div className="app-actions">
                      <button className="btn-secondary" onClick={() => generatePDF(app)}>
                        <FileDown size={16} /> Download PDF
                      </button>
                      {isApprover && app.status === 'Pending' && (
                        <button className="btn-approve" onClick={() => updateLeaveStatus(app.appNo, 'Approved')}>
                          <Check size={16} /> Approve
                        </button>
                      )}
                      {isApprover && app.status === 'Approved' && (
                        <button className="btn-revert" onClick={() => updateLeaveStatus(app.appNo, 'Pending')}>
                          <Clock size={16} /> Revert to Pending
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* New Application Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal large" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>New Leave Application</h2>
              <button onClick={() => setShowForm(false)}><X size={20} /></button>
            </div>

            <form onSubmit={handleSubmit} className="emp-form">
              {/* Auto-filled employee details */}
              <div className="auto-fill-section">
                <h3>Employee Details (Auto-filled)</h3>
                <div className="auto-fill-grid">
                  {[
                    ['Employee No', currentUser?.empNo],
                    ['Employee Name', currentUser?.name],
                    ['Location', currentUser?.location],
                    ['Division', currentUser?.division],
                    ['Designation', currentUser?.designation],
                    ['Date of Joining', currentUser?.dateOfJoining],
                  ].map(([label, val]) => (
                    <div key={label} className="form-group">
                      <label>{label}</label>
                      <input type="text" value={val || ''} disabled className="disabled-input" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label>Leave Start Date *</label>
                  <input
                    type="date"
                    value={form.leaveStartDate}
                    onChange={e => setForm(f => ({ ...f, leaveStartDate: e.target.value }))}
                  />
                  {errors.leaveStartDate && <span className="field-error">{errors.leaveStartDate}</span>}
                </div>

                <div className="form-group">
                  <label>Leave End Date *</label>
                  <input
                    type="date"
                    value={form.leaveEndDate}
                    onChange={e => setForm(f => ({ ...f, leaveEndDate: e.target.value }))}
                    min={form.leaveStartDate}
                  />
                  {errors.leaveEndDate && <span className="field-error">{errors.leaveEndDate}</span>}
                </div>

                <div className="form-group">
                  <label>No. of Days (Auto)</label>
                  <input type="text" value={noOfDays > 0 ? `${noOfDays} day${noOfDays !== 1 ? 's' : ''}` : '—'} disabled className="disabled-input highlight" />
                </div>

                <div className="form-group">
                  <label>Leave Type</label>
                  <select value={form.leaveType} onChange={e => setForm(f => ({ ...f, leaveType: e.target.value }))}>
                    {LEAVE_TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>

                <div className="form-group full-span">
                  <div className="policy-banner" style={{ borderLeftColor: LEAVE_TYPE_COLORS[form.leaveType] || '#6b7280' }}>
                    <Info size={15} />
                    <span><strong>{form.leaveType}:</strong> {LEAVE_REMARKS[form.leaveType]}</span>
                  </div>
                </div>

                <div className="form-group">
                  <label>Approve By *</label>
                  <select
                    value={form.approveBy}
                    onChange={e => setForm(f => ({ ...f, approveBy: e.target.value }))}
                  >
                    <option value="">— Select Approver —</option>
                    {approvers.map(a => (
                      <option key={a.empNo} value={a.name}>{a.name} ({a.designation})</option>
                    ))}
                  </select>
                  {errors.approveBy && <span className="field-error">{errors.approveBy}</span>}
                </div>

                <div className="form-group">
                  <label>Status</label>
                  <input type="text" value="Pending" disabled className="disabled-input" />
                </div>

                <div className="form-group full-span">
                  <label>Overall Remarks</label>
                  <textarea
                    rows={3}
                    value={form.overallRemarks}
                    onChange={e => setForm(f => ({ ...f, overallRemarks: e.target.value }))}
                    placeholder="Add any additional remarks..."
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>
                  <X size={16} /> Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <Plus size={16} /> Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
