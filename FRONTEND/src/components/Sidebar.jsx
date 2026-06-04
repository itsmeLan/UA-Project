import { Link, useLocation } from 'react-router-dom';
import { useAuthContext } from '../store/authContext';

function Sidebar() {
  const location = useLocation();
  const { user, logout } = useAuthContext();

  const menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/inventory', label: 'Inventory', icon: '📦' },
    { path: '/orders', label: 'Orders', icon: '🛒' },
    { path: '/products', label: 'Products', icon: '📋' },
    ...(user?.role === 'ADMIN'
      ? [
          { path: '/sales', label: 'Sales Analytics', icon: '₱' },
          { path: '/users', label: 'Users', icon: '👥' },
          { path: '/audit', label: 'Audit Trail', icon: '📜' },
          { path: '/database', label: 'Database', icon: '🗄️' },
        ]
      : []),
  ];

  const isActive = (path) => {
    if (path === '/dashboard') {
      return location.pathname === '/dashboard';
    }
    return location.pathname.startsWith(path);
  };

  const getUserInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="w-64 bg-black min-h-screen flex flex-col border-r border-white/10">
      {/* Brand Header */}
      <div className="p-6 border-b border-white/10">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-1 tracking-tight">UNDERGROUND</h1>
          <p className="text-xs text-white/60 tracking-widest uppercase">APPAREL</p>
        </div>
      </div>

      {/* User Profile Section */}
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center font-bold text-lg border-2 border-white">
            {getUserInitials(user?.name)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white font-semibold truncate">{user?.name || 'User'}</p>
            <p className="text-white/60 text-xs truncate">{user?.email || ''}</p>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
              isActive(item.path)
                ? 'bg-white text-black font-semibold'
                : 'text-white/70 hover:bg-white/10 hover:text-white'
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            <span className="font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>

      {/* Logout Button */}
      <div className="p-4 border-t border-white/10">
        <button
          onClick={logout}
          className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-white/70 hover:bg-white/10 hover:text-white transition-all"
        >
          <span className="text-xl">↻</span>
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
}

export default Sidebar;

