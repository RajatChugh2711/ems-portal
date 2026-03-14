import { useState } from 'react';
import { useApp } from '../context/AppContext';
import Navbar from '../components/Navbar';
import {
  Plus, Pencil, Trash2, Search, X, Camera, Save, UserPlus
} from 'lucide-react';

const EMPTY_FORM = {
  name: '', photo: '', location: 'Head Office', division: 'Accounts',
  designation: 'Accountant', dateOfJoining: '', gender: 'Male',
  category: 'Normal User', systemAccess: 'No', userId: '', password: '',
};

export default function EmployeeMaster() {
  const { employees, addEmployee, updateEmployee, deleteEmployee, generateEmpNo, currentUser } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editingEmpNo, setEditingEmpNo] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [search, setSearch] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [errors, setErrors] = useState({});

  const isApprover = currentUser?.category === 'Approval User';

  const filtered = employees.filter(e =>
    e.name.toLowerCase().includes(search.toLowerCase()) ||
    e.empNo.includes(search) ||
    e.designation.toLowerCase().includes(search.toLowerCase())
  );

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Employee name is required';
    if (!form.photo) errs.photo = 'Employee photo is required';
    if (!form.location.trim()) errs.location = 'Location is required';
    if (!form.division.trim()) errs.division = 'Division is required';
    if (!form.designation.trim()) errs.designation = 'Designation is required';
    if (!form.dateOfJoining) errs.dateOfJoining = 'Date of joining is required';
    if (!form.category) errs.category = 'Category is required';
    if (form.systemAccess === 'Yes') {
      if (!form.userId.trim()) errs.userId = 'User ID is required';
      if (!form.password.trim()) errs.password = 'Password is required';
    }
    return errs;
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setForm(f => ({ ...f, photo: ev.target.result }));
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    if (editingEmpNo) {
      updateEmployee(editingEmpNo, form);
    } else {
      addEmployee(form);
    }
    setShowForm(false);
    setEditingEmpNo(null);
    setForm(EMPTY_FORM);
    setErrors({});
  };

  const openEdit = (emp) => {
    setForm({ ...emp });
    setEditingEmpNo(emp.empNo);
    setShowForm(true);
    setErrors({});
  };

  const openNew = () => {
    setForm(EMPTY_FORM);
    setEditingEmpNo(null);
    setShowForm(true);
    setErrors({});
  };

  const nextEmpNo = generateEmpNo();

  return (
    <div className="page-layout">
      <Navbar />
      <div className="page-content">
        <div className="page-header">
          <div>
            <h1>Employee Master</h1>
            <p>{employees.length} employee{employees.length !== 1 ? 's' : ''} registered</p>
          </div>
          {isApprover && (
            <button className="btn-primary" onClick={openNew}>
              <UserPlus size={18} /> Add Employee
            </button>
          )}
        </div>

        <div className="search-bar">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search by name, emp no, or designation..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && <button onClick={() => setSearch('')}><X size={16} /></button>}
        </div>

        <div className="emp-table-wrap">
          <table className="emp-table">
            <thead>
              <tr>
                <th>Emp No</th>
                <th>Photo</th>
                <th>Name</th>
                <th>Designation</th>
                <th>Division</th>
                <th>Location</th>
                <th>Category</th>
                <th>Access</th>
                {isApprover && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={isApprover ? 9 : 8} className="empty-cell">No employees found.</td></tr>
              ) : (
                filtered.map(emp => (
                  <tr key={emp.empNo}>
                    <td><span className="emp-no-badge">{emp.empNo}</span></td>
                    <td>
                      <div className="table-avatar">
                        {emp.photo ? <img src={emp.photo} alt={emp.name} /> : <span>{emp.name.charAt(0)}</span>}
                      </div>
                    </td>
                    <td><strong>{emp.name}</strong></td>
                    <td>{emp.designation}</td>
                    <td>{emp.division}</td>
                    <td>{emp.location}</td>
                    <td>
                      <span className={`cat-badge ${emp.category === 'Approval User' ? 'approver' : 'normal'}`}>
                        {emp.category}
                      </span>
                    </td>
                    <td>
                      <span className={`access-badge ${emp.systemAccess === 'Yes' ? 'yes' : 'no'}`}>
                        {emp.systemAccess}
                      </span>
                    </td>
                    {isApprover && (
                      <td>
                        <div className="action-btns">
                          <button className="btn-icon edit" onClick={() => openEdit(emp)} title="Edit">
                            <Pencil size={15} />
                          </button>
                          <button className="btn-icon del" onClick={() => setDeleteConfirm(emp.empNo)} title="Delete">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal large" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingEmpNo ? 'Edit Employee' : 'Add New Employee'}</h2>
              <button onClick={() => setShowForm(false)}><X size={20} /></button>
            </div>

            <form onSubmit={handleSubmit} className="emp-form">
              {/* Auto-generated Emp No */}
              <div className="form-row">
                <div className="form-group">
                  <label>Employee Number (Auto)</label>
                  <input type="text" value={editingEmpNo || nextEmpNo} disabled className="disabled-input" />
                </div>
              </div>

              {/* Photo Upload */}
              <div className="photo-upload-section">
                <div className="photo-preview">
                  {form.photo ? (
                    <img src={form.photo} alt="preview" />
                  ) : (
                    <div className="photo-placeholder"><Camera size={32} /></div>
                  )}
                </div>
                <div className="photo-upload-info">
                  <label className="upload-btn">
                    <Camera size={16} /> Upload Photo *
                    <input type="file" accept="image/*" onChange={handlePhotoChange} hidden />
                  </label>
                  {errors.photo && <span className="field-error">{errors.photo}</span>}
                  <p className="hint">JPG, PNG or GIF. Max 2MB.</p>
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label>Employee Name *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="Full name"
                  />
                  {errors.name && <span className="field-error">{errors.name}</span>}
                </div>

                <div className="form-group">
                  <label>Location *</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                    placeholder="e.g. Head Office"
                  />
                  {errors.location && <span className="field-error">{errors.location}</span>}
                </div>

                <div className="form-group">
                  <label>Division *</label>
                  <input
                    type="text"
                    value={form.division}
                    onChange={e => setForm(f => ({ ...f, division: e.target.value }))}
                    placeholder="e.g. Accounts"
                  />
                  {errors.division && <span className="field-error">{errors.division}</span>}
                </div>

                <div className="form-group">
                  <label>Designation *</label>
                  <input
                    type="text"
                    value={form.designation}
                    onChange={e => setForm(f => ({ ...f, designation: e.target.value }))}
                    placeholder="e.g. Accountant"
                  />
                  {errors.designation && <span className="field-error">{errors.designation}</span>}
                </div>

                <div className="form-group">
                  <label>Date of Joining *</label>
                  <input
                    type="date"
                    value={form.dateOfJoining}
                    onChange={e => setForm(f => ({ ...f, dateOfJoining: e.target.value }))}
                  />
                  {errors.dateOfJoining && <span className="field-error">{errors.dateOfJoining}</span>}
                </div>

                <div className="form-group">
                  <label>Gender</label>
                  <select value={form.gender} onChange={e => setForm(f => ({ ...f, gender: e.target.value }))}>
                    <option>Male</option>
                    <option>Female</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Employee Category *</label>
                  <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                    <option>Normal User</option>
                    <option>Approval User</option>
                  </select>
                  {errors.category && <span className="field-error">{errors.category}</span>}
                </div>

                <div className="form-group">
                  <label>System Access</label>
                  <select value={form.systemAccess} onChange={e => setForm(f => ({ ...f, systemAccess: e.target.value }))}>
                    <option>No</option>
                    <option>Yes</option>
                  </select>
                </div>

                {form.systemAccess === 'Yes' && (
                  <>
                    <div className="form-group">
                      <label>User ID *</label>
                      <input
                        type="text"
                        value={form.userId}
                        onChange={e => setForm(f => ({ ...f, userId: e.target.value }))}
                        placeholder="Login user ID"
                      />
                      {errors.userId && <span className="field-error">{errors.userId}</span>}
                    </div>
                    <div className="form-group">
                      <label>Password *</label>
                      <input
                        type="password"
                        value={form.password}
                        onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                        placeholder="Login password"
                      />
                      {errors.password && <span className="field-error">{errors.password}</span>}
                    </div>
                  </>
                )}
              </div>

              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>
                  <X size={16} /> Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <Save size={16} /> {editingEmpNo ? 'Update Employee' : 'Add Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal small">
            <div className="modal-header">
              <h2>Confirm Delete</h2>
            </div>
            <p style={{ padding: '0 1.5rem 1rem', color: '#6b7280' }}>
              Are you sure you want to delete this employee? This action cannot be undone.
            </p>
            <div className="form-actions" style={{ padding: '0 1.5rem 1.5rem' }}>
              <button className="btn-secondary" onClick={() => setDeleteConfirm(null)}><X size={16} /> Cancel</button>
              <button className="btn-danger" onClick={() => { deleteEmployee(deleteConfirm); setDeleteConfirm(null); }}>
                <Trash2 size={16} /> Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
