import React from 'react';
import { NavLink } from 'react-router-dom';
import { FiGrid, FiUsers, FiPackage, FiShoppingCart, FiBarChart2, FiUser, FiLogOut } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();

  const links = [
    { to: '/dashboard', icon: FiGrid, label: 'Dashboard' },
    { to: '/customers', icon: FiUsers, label: 'Customers' },
    { to: '/products', icon: FiPackage, label: 'Products' },
    { to: '/sales', icon: FiShoppingCart, label: 'Sales' },
    { to: '/reports', icon: FiBarChart2, label: 'Reports' },
    { to: '/profile', icon: FiUser, label: 'Profile' }
  ];

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose}></div>
      )}
      <aside className={`fixed top-0 left-0 z-50 h-full w-64 bg-indigo-900 text-white transform transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between p-5 border-b border-indigo-800">
          <div>
            <h1 className="text-xl font-bold">SRMS</h1>
            <p className="text-xs text-indigo-300">Sales Record Management</p>
          </div>
          <button onClick={onClose} className="lg:hidden text-white text-2xl">&times;</button>
        </div>

        <nav className="p-4 space-y-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={onClose}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : 'text-indigo-200'}`
              }
            >
              <link.icon className="text-lg" />
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-indigo-800">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-sm font-bold">
              {user?.username?.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-medium">{user?.username}</p>
              <p className="text-xs text-indigo-300">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="sidebar-link text-indigo-300 w-full"
          >
            <FiLogOut />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
