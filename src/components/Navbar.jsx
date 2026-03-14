import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard, Users, FileText, LogOut, Menu, X, ChevronDown
} from 'lucide-react';

export default function Navbar() {
  const { currentUser, logout } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const navItems = [
    { path: '/dashboard', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
    { path: '/employees', icon: <Users size={18} />, label: 'Employee Master' },
    { path: '/leave', icon: <FileText size={18} />, label: 'Leave Application' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand" onClick={() => navigate('/dashboard')}>
        <div className="brand-logo">EM</div>
        <span className="brand-name">EMS Portal</span>
      </div>

      <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
        {navItems.map(item => (
          <button
            key={item.path}
            className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
            onClick={() => { navigate(item.path); setMenuOpen(false); }}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>

      <div className="navbar-right">
        <div className="user-menu" onClick={() => setUserMenuOpen(!userMenuOpen)}>
          <div className="user-avatar">
            {currentUser?.photo ? (
              <img src={currentUser.photo} alt="avatar" />
            ) : (
              <span>{currentUser?.name?.charAt(0)}</span>
            )}
          </div>
          <span className="user-name">{currentUser?.name}</span>
          <ChevronDown size={14} />
          {userMenuOpen && (
            <div className="user-dropdown">
              <div className="dropdown-info">
                <p className="emp-no">Emp No: {currentUser?.empNo}</p>
                <p className="emp-role">{currentUser?.category}</p>
              </div>
              <hr />
              <button onClick={handleLogout} className="logout-item">
                <LogOut size={15} />
                Logout
              </button>
            </div>
          )}
        </div>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </nav>
  );
}
