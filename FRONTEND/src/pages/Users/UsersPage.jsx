import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchUsers, createUser, updateUser, updateUserPassword, deleteUser } from '../../services/userService';
import { useAuthContext } from '../../store/authContext';
import Layout from '../../components/Layout';

function UsersPage() {
  const { user } = useAuthContext();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'STAFF',
  });
  const [passwordForm, setPasswordForm] = useState({
    userId: null,
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showCreatePassword, setShowCreatePassword] = useState(false);

  const loadUsers = async () => {
    try {
      const data = await fetchUsers();
      setUsers(data.items || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.email) {
      setError('Name and email are required');
      return;
    }

    if (!editingUser && !formData.password) {
      setError('Password is required for new users');
      return;
    }

    try {
      if (editingUser) {
        await updateUser(editingUser._id, {
          name: formData.name,
          email: formData.email,
          role: formData.role,
        });
      } else {
        await createUser(formData);
      }
      setShowForm(false);
      setEditingUser(null);
      setFormData({ name: '', email: '', password: '', role: 'STAFF' });
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save user');
    }
  };

  const handleToggleActive = async (userId, currentStatus) => {
    if (window.confirm(`Are you sure you want to ${currentStatus ? 'deactivate' : 'activate'} this user?`)) {
      try {
        await updateUser(userId, { isActive: !currentStatus });
        await loadUsers();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to update user');
      }
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!passwordForm.password) {
      alert('Password is required');
      return;
    }

    try {
      await updateUserPassword(passwordForm.userId, passwordForm.password);
      alert('Password updated successfully');
      setPasswordForm({ userId: null, password: '' });
      setShowPassword(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update password');
    }
  };

  const handleDeleteUser = async (userId, nameOrEmail) => {
    if (
      !window.confirm(
        `Permanently delete this user (${nameOrEmail})? This cannot be undone and the user will lose access.`
      )
    ) {
      return;
    }
    try {
      await deleteUser(userId);
      await loadUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete user');
    }
  };

  if (user?.role !== 'ADMIN') {
    return (
      <Layout>
        <div className="flex items-center justify-center h-full min-h-[60vh]">
          <div className="text-center">
            <h1 className="text-2xl font-semibold mb-2 text-slate-800">Access Denied</h1>
            <p className="text-slate-600 mb-4">You need admin privileges to access this page.</p>
            <Link to="/dashboard" className="text-black hover:underline inline-block font-semibold">
              Go to Dashboard
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
        <div className="mb-4 flex justify-between items-center">
          <div>
            {error && <div className="text-red-600 mb-2 text-sm">{error}</div>}
          </div>
          <button
            onClick={() => {
              setEditingUser(null);
              setFormData({ name: '', email: '', password: '', role: 'STAFF' });
              setShowForm(true);
            }}
            className="bg-black text-white px-6 py-2 rounded-lg text-sm font-semibold hover:bg-black/90 border-2 border-black transition-all"
          >
            + Create User
          </button>
        </div>

        {loading && <div>Loading users...</div>}
        {!loading && (
          <div className="bg-white shadow-lg rounded-lg border-2 border-black overflow-hidden">
            <div className="max-h-[70vh] overflow-y-auto overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-black bg-black sticky top-0 z-10">
                    <th className="text-center px-6 py-3 text-white font-bold">Name</th>
                    <th className="text-center px-6 py-3 text-white font-bold">Email</th>
                    <th className="text-center px-6 py-3 text-white font-bold">Role</th>
                    <th className="text-center px-6 py-3 text-white font-bold">Status</th>
                    <th className="text-center px-6 py-3 text-white font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="border-b border-black/10 last:border-0 hover:bg-black/5 transition-colors">
                    <td className="px-6 py-4 text-center text-black font-medium">{u.name}</td>
                    <td className="px-6 py-4 text-center text-black">{u.email}</td>
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold inline-block border-2 ${
                          u.role === 'ADMIN' ? 'bg-black text-white border-black' : 'bg-white text-black border-black'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold inline-block border-2 ${
                          u.isActive ? 'bg-white text-black border-black' : 'bg-black text-white border-black'
                        }`}
                      >
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex space-x-2 justify-center">
                        <button
                          onClick={() => {
                            setEditingUser(u);
                            setFormData({
                              name: u.name,
                              email: u.email,
                              password: '',
                              role: u.role,
                            });
                            setShowForm(true);
                          }}
                          className="text-black hover:bg-black hover:text-white px-3 py-1 rounded border-2 border-black text-xs font-semibold transition-all"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleToggleActive(u._id, u.isActive)}
                          className="text-black hover:bg-black hover:text-white px-3 py-1 rounded border-2 border-black text-xs font-semibold transition-all"
                        >
                          {u.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          onClick={() => setPasswordForm({ userId: u._id, password: '' })}
                          className="text-black hover:bg-black hover:text-white px-3 py-1 rounded border-2 border-black text-xs font-semibold transition-all"
                        >
                          Change Password
                        </button>
                        {u._id !== user?.id && (
                          <button
                            onClick={() => handleDeleteUser(u._id, u.email || u.name)}
                            className="text-black hover:bg-red-600 hover:text-white px-3 py-1 rounded border-2 border-black text-xs font-semibold transition-all"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td className="px-6 py-8 text-center text-black/50" colSpan={5}>
                      No users found.
                    </td>
                  </tr>
                )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* User Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-md w-full p-6 border-2 border-black shadow-2xl">
              <h2 className="text-xl font-bold mb-4 text-black">
                {editingUser ? 'Edit User' : 'Create New User'}
              </h2>
              <form onSubmit={handleSave} className="space-y-4">
                {error && (
                  <div className="bg-white border-2 border-black text-black px-4 py-2 rounded text-sm font-semibold">
                    {error}
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium mb-1">Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full border-2 border-black rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email *</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full border-2 border-black rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                    required
                    disabled={!!editingUser}
                  />
                </div>
                {!editingUser && (
                  <div>
                    <label className="block text-sm font-medium mb-1">Password *</label>
                    <div className="relative">
                      <input
                        type={showCreatePassword ? 'text' : 'password'}
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="w-full border-2 border-black rounded px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                        autoComplete="new-password"
                        data-1p-ignore
                        data-lpignore="true"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowCreatePassword(!showCreatePassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-black hover:text-black/70 focus:outline-none transition-colors"
                      >
                        {showCreatePassword ? (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        ) : (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium mb-1">Role *</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full border-2 border-black rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                    required
                  >
                    <option value="STAFF">Staff</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </div>
                <div className="flex justify-end space-x-3 pt-4 border-t-2 border-black">
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setEditingUser(null);
                      setFormData({ name: '', email: '', password: '', role: 'STAFF' });
                      setShowCreatePassword(false);
                    }}
                    className="px-4 py-2 border-2 border-black rounded text-sm font-semibold hover:bg-black hover:text-white transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-black text-white rounded text-sm font-semibold hover:bg-black/90 transition-all"
                  >
                    {editingUser ? 'Update User' : 'Create User'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Password Change Modal */}
        {passwordForm.userId && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-md w-full p-6 border-2 border-black shadow-2xl">
              <h2 className="text-xl font-bold mb-2 text-black">Change Password</h2>
              <p className="text-xs text-black/60 mb-4">
                For security, the current password is never shown or stored in plain text. Enter a new password below to
                reset this user&apos;s access.
              </p>
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">New Password *</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={passwordForm.password}
                      onChange={(e) => setPasswordForm({ ...passwordForm, password: e.target.value })}
                      className="w-full border-2 border-black rounded px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                      autoComplete="new-password"
                      data-1p-ignore
                      data-lpignore="true"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-slate-700 focus:outline-none"
                    >
                      {showPassword ? (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
                <div className="flex justify-end space-x-3 pt-4 border-t-2 border-black">
                  <button
                    type="button"
                    onClick={() => {
                      setPasswordForm({ userId: null, password: '' });
                      setShowPassword(false);
                    }}
                    className="px-4 py-2 border-2 border-black rounded text-sm font-semibold hover:bg-black hover:text-white transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-black text-white rounded text-sm font-semibold hover:bg-black/90 transition-all"
                  >
                    Update Password
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
    </Layout>
  );
}

export default UsersPage;

