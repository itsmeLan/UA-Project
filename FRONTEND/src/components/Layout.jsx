import { useState } from 'react';
import Sidebar from './Sidebar';
import Notifications from './Notifications';
import Settings from './Settings';
import { useAuthContext } from '../store/authContext';

function Layout({ children }) {
  const { user } = useAuthContext();
  const [showSettings, setShowSettings] = useState(false);

  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b-2 border-black px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-black">Welcome {user?.name?.split(' ')[0] || 'User'}!</h1>
          </div>
          <div className="flex items-center space-x-4">
            {/* Notifications */}
            <Notifications />
            {/* Settings */}
            <button
              onClick={() => setShowSettings(true)}
              className="p-2 text-black hover:bg-black hover:text-white rounded-lg transition-all border-2 border-transparent hover:border-black"
            >
              <span className="text-xl">⚙️</span>
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-6 overflow-auto bg-white">{children}</main>
      </div>

      {/* Settings Modal */}
      <Settings isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  );
}

export default Layout;

