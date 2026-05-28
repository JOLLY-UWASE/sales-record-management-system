import React from 'react';
import { FiMenu } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const Navbar = ({ onMenuClick }) => {
  const { user } = useAuth();

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-30">
      <div className="flex items-center justify-between px-4 lg:px-6 py-3">
        <button onClick={onMenuClick} className="lg:hidden text-gray-600 text-xl p-1">
          <FiMenu />
        </button>
        <div className="text-sm text-gray-500 hidden sm:block">
          Welcome back, <span className="font-semibold text-gray-800">{user?.username}</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-sm font-bold">
            {user?.username?.charAt(0).toUpperCase()}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
