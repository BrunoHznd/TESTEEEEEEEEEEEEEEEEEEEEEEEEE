import React from 'react';
import type { User } from '../types';
import { UserCircle2, ShieldAlert, Mail } from 'lucide-react';

interface UsersTabProps {
  users: User[];
  loading?: boolean;
}

export const UsersTab: React.FC<UsersTabProps> = ({ users, loading = false }) => {
  const isAdminDetect = (u: User) => u.isAdmin || u.userTypeId === 1 || /admin|administr/i.test(u.userTypeDescription || '');
  const displayName = (u: User) => (u.name || u.login || '').toLowerCase();
  const sortedUsers = [...users].sort((a, b) => {
    const aAdmin = isAdminDetect(a) ? 1 : 0;
    const bAdmin = isAdminDetect(b) ? 1 : 0;
    if (aAdmin !== bAdmin) return bAdmin - aAdmin; // admins first
    const an = displayName(a);
    const bn = displayName(b);
    if (an < bn) return -1;
    if (an > bn) return 1;
    return 0;
  });
  return (
    <div className="bg-white shadow rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-800">Usuários Auvo</h2>
        {loading && (
          <span className="text-sm text-gray-500 animate-pulse">Atualizando...</span>
        )}
      </div>

      {users.length === 0 ? (
        <div className="text-gray-500 text-sm">Nenhum usuário encontrado.</div>
      ) : (
        <ul className="divide-y divide-gray-200">
          {sortedUsers.map((u) => {
            const isAdminUI = isAdminDetect(u);
            return (
            <li key={u.userId} className="py-3 flex items-center justify-between">
              <div className="flex items-center space-x-3 min-w-0">
                {u.pictureUrl ? (
                  <img
                    src={u.pictureUrl}
                    alt={u.name}
                    className="w-10 h-10 rounded-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <UserCircle2 className="w-10 h-10 text-gray-400" />
                )}
                <div className="min-w-0">
                  <div className={`flex items-center space-x-2 font-medium truncate ${isAdminUI ? 'text-red-600' : 'text-gray-900'}`}>
                    <span className="truncate">{u.name || u.login}</span>
                    {isAdminUI && (
                      <span className="inline-flex items-center text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                        <ShieldAlert className="w-3 h-3 mr-1" /> Admin
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-gray-500 truncate flex items-center">
                    <Mail className="w-4 h-4 mr-1" /> {u.email}
                    {u.jobPosition && <span className="ml-2">• {u.jobPosition}</span>}
                    {u.userTypeDescription && <span className="ml-2">• {u.userTypeDescription}</span>}
                  </div>
                </div>
              </div>
              <div>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${u.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                  {u.active ? 'Ativo' : 'Inativo'}
                </span>
              </div>
            </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
