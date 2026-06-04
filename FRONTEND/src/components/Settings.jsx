import { useState } from 'react';
import { useAuthContext } from '../store/authContext';
import { updateUserPassword, updatePreferences } from '../services/userService';

function Settings({ isOpen, onClose }) {
  const { user, logout, updateUser } = useAuthContext();
  const [activeTab, setActiveTab] = useState('profile');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [preferencesLoading, setPreferencesLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const themes = [
    { id: 'theme-bw', name: 'Black & White', bg: '#ffffff', border: '#000000', text: '#000000' },
    { id: 'theme-midnight', name: 'Midnight', bg: '#121212', border: '#ffffff', text: '#ffffff' },
    { id: 'theme-crimson', name: 'Crimson', bg: '#fffdd0', border: '#800000', text: '#800000' },
    { id: 'theme-navy', name: 'Navy', bg: '#e3dac9', border: '#000080', text: '#000080' },
    { id: 'theme-forest', name: 'Forest', bg: '#f5fffa', border: '#013220', text: '#013220' },
    { id: 'theme-cyber', name: 'Cyber Neon', bg: '#1a1a1a', border: '#39ff14', text: '#39ff14' },
  ];

  const handlePreferenceChange = async (key, value) => {
    setPreferencesLoading(true);
    try {
      const updatedUser = await updatePreferences({ [key]: value });
      updateUser(updatedUser);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update preferences');
    } finally {
      setPreferencesLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      setError('All fields are required');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError('New passwords do not match');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      // Note: You may need to update the API to accept current password for verification
      await updateUserPassword(user._id, passwordForm.newPassword);
      setSuccess('Password updated successfully');
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      setTimeout(() => {
        setSuccess('');
      }, 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-hidden border-2 border-black shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-6 border-b-2 border-black bg-black text-white flex items-center justify-between">
          <h2 className="text-xl font-bold">Settings</h2>
          <button
            onClick={onClose}
            className="text-white hover:bg-white/20 w-8 h-8 rounded border-2 border-white transition-all"
          >
            ✕
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b-2 border-black">
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-6 py-3 font-semibold transition-all ${
              activeTab === 'profile'
                ? 'bg-black text-white border-b-2 border-black'
                : 'text-black hover:bg-black/5'
            }`}
          >
            Profile
          </button>
          <button
            onClick={() => setActiveTab('password')}
            className={`px-6 py-3 font-semibold transition-all ${
              activeTab === 'password'
                ? 'bg-black text-white border-b-2 border-black'
                : 'text-black hover:bg-black/5'
            }`}
          >
            Change Password
          </button>
          <button
            onClick={() => setActiveTab('preferences')}
            className={`px-6 py-3 font-semibold transition-all ${
              activeTab === 'preferences'
                ? 'bg-black text-white border-b-2 border-black'
                : 'text-black hover:bg-black/5'
            }`}
          >
            Preferences
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'profile' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-black mb-4">Profile Information</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-2 text-black">Name</label>
                  <input
                    type="text"
                    value={user?.name || ''}
                    disabled
                    className="w-full border-2 border-black rounded px-3 py-2 text-sm bg-black/5 text-black/60 cursor-not-allowed"
                  />
                  <p className="text-xs text-black/50 mt-1">Contact admin to change your name</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2 text-black">Email</label>
                  <input
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="w-full border-2 border-black rounded px-3 py-2 text-sm bg-black/5 text-black/60 cursor-not-allowed"
                  />
                  <p className="text-xs text-black/50 mt-1">Contact admin to change your email</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2 text-black">Role</label>
                  <input
                    type="text"
                    value={user?.role || ''}
                    disabled
                    className="w-full border-2 border-black rounded px-3 py-2 text-sm bg-black/5 text-black/60 cursor-not-allowed"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'password' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-black mb-4">Change Password</h3>
              {error && (
                <div className="bg-white border-2 border-black text-black px-4 py-2 rounded text-sm font-semibold">
                  {error}
                </div>
              )}
              {success && (
                <div className="bg-black text-white px-4 py-2 rounded text-sm font-semibold">
                  {success}
                </div>
              )}
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-2 text-black">
                    Current Password
                  </label>
                  <input
                    type="password"
                    value={passwordForm.currentPassword}
                    onChange={(e) =>
                      setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                    }
                    className="w-full border-2 border-black rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2 text-black">New Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={passwordForm.newPassword}
                      onChange={(e) =>
                        setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                      }
                      className="w-full border-2 border-black rounded px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-black hover:text-black/70 focus:outline-none transition-colors"
                    >
                      {showPassword ? (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                          />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2 text-black">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={passwordForm.confirmPassword}
                    onChange={(e) =>
                      setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                    }
                    className="w-full border-2 border-black rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                    required
                  />
                </div>
                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 border-2 border-black rounded text-sm font-semibold hover:bg-black hover:text-white transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 bg-black text-white rounded text-sm font-semibold hover:bg-black/90 disabled:opacity-50 transition-all"
                  >
                    {loading ? 'Updating...' : 'Update Password'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'preferences' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-black border-b-2 border-black pb-2">Preferences</h3>
              
              {/* Theme Selector */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-black text-sm uppercase tracking-wider">Application Theme</h4>
                  {preferencesLoading && <span className="text-xs text-black/50 font-bold animate-pulse">Saving...</span>}
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {themes.map((t) => {
                    const isSelected = (user?.preferences?.theme || 'theme-bw') === t.id;
                    return (
                      <button
                        key={t.id}
                        onClick={() => handlePreferenceChange('theme', t.id)}
                        disabled={preferencesLoading}
                        className={`relative p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-2 hover:scale-105 active:scale-95 ${
                          isSelected ? 'border-black ring-4 ring-black/20 scale-105 z-10 shadow-lg' : 'border-black/20 hover:border-black/50 hover:shadow-md'
                        }`}
                        style={{ backgroundColor: t.bg }}
                      >
                        <div 
                          className="w-full h-12 rounded-lg border-2 flex items-center justify-center font-bold text-xs"
                          style={{ borderColor: t.border, color: t.text }}
                        >
                          Aa
                        </div>
                        <span className="text-xs font-bold" style={{ color: t.text }}>{t.name}</span>
                        {isSelected && (
                          <div className="absolute -top-2 -right-2 bg-black text-white rounded-full w-6 h-6 flex items-center justify-center border-2 border-white text-xs">
                            ✓
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Notifications Toggle */}
              <div className="space-y-3 pt-4 border-t-2 border-black/10">
                <h4 className="font-bold text-black text-sm uppercase tracking-wider">Notifications</h4>
                <div className="flex items-center justify-between p-4 border-2 border-black rounded-lg bg-black/5">
                  <div>
                    <p className="font-bold text-black">Email Notifications</p>
                    <p className="text-xs text-black/60 mt-1">Receive important stock alerts and order updates via email.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer"
                      checked={!!user?.preferences?.emailNotifications}
                      disabled={preferencesLoading}
                      onChange={(e) => handlePreferenceChange('emailNotifications', e.target.checked)}
                    />
                    <div className="w-11 h-6 bg-black/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-black after:border-2 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-black"></div>
                  </label>
                </div>
              </div>

              {/* Logout */}
              <div className="pt-8">
                <button
                  onClick={() => {
                    if (window.confirm('Are you sure you want to logout?')) {
                      logout();
                      onClose();
                    }
                  }}
                  className="w-full bg-black text-white py-3 rounded-lg font-bold hover:bg-black/90 active:scale-[0.98] transition-all border-2 border-black"
                >
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Settings;

