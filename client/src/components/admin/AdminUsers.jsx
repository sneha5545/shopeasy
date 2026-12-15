import { useState } from 'react';
import { Shield, User as UserIcon, Trash2 } from 'lucide-react';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

const AdminUsers = ({ users, onRefresh }) => {
  const { user: currentUser } = useAuth();
  const [busyId, setBusyId] = useState(null);

  const handleToggleRole = async (targetUser) => {
    const newRole = targetUser.role === 'admin' ? 'user' : 'admin';
    if (
      !window.confirm(
        `Change ${targetUser.name}'s role from "${targetUser.role}" to "${newRole}"?`
      )
    ) {
      return;
    }

    setBusyId(targetUser._id);
    try {
      await API.put(`/users/${targetUser._id}/role`, { role: newRole });
      onRefresh();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update role');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteUser = async (targetUser) => {
    if (!window.confirm(`Delete user "${targetUser.name}" (${targetUser.email})?`)) {
      return;
    }

    setBusyId(targetUser._id);
    try {
      await API.delete(`/users/${targetUser._id}`);
      onRefresh();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete user');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs uppercase">
          <tr>
            <th className="px-4 py-3">User</th>
            <th className="px-4 py-3">Joined</th>
            <th className="px-4 py-3">Role</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {users.map((u) => {
            const isSelf = u._id === currentUser?._id;

            return (
              <tr key={u._id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <p className="font-semibold text-slate-900">
                    {u.name}{' '}
                    {isSelf && (
                      <span className="ml-1 text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                        You
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-slate-500">{u.email}</p>
                </td>

                <td className="px-4 py-3 text-slate-600 text-xs">
                  {new Date(u.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </td>

                <td className="px-4 py-3">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                      u.role === 'admin'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {u.role === 'admin' ? (
                      <Shield className="w-3 h-3" />
                    ) : (
                      <UserIcon className="w-3 h-3" />
                    )}
                    {u.role}
                  </span>
                </td>

                <td className="px-4 py-3 text-right">
                  {isSelf ? (
                    <span className="text-xs text-slate-400">Current Admin</span>
                  ) : (
                    <div className="inline-flex items-center gap-2">
                      <button
                        onClick={() => handleToggleRole(u)}
                        disabled={busyId === u._id}
                        className="text-xs font-semibold px-2.5 py-1 rounded-lg border border-slate-300 hover:bg-slate-100 disabled:opacity-50 cursor-pointer"
                      >
                        {u.role === 'admin' ? 'Make User' : 'Make Admin'}
                      </button>
                      <button
                        onClick={() => handleDeleteUser(u)}
                        disabled={busyId === u._id}
                        className="p-1.5 text-slate-500 hover:text-red-600 disabled:opacity-50 cursor-pointer"
                        title="Delete user"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default AdminUsers;