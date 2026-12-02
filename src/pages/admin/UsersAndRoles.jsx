import React, { useState, useEffect } from 'react';
import apiService from '../../services/api';

export default function UsersAndRoles() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    full_name: '',
    phone: '',
    password: '',
    role_id: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);

      const usersRes = await apiService.request('/users').catch((err) => {
        console.error("Failed to load users:", err);
        return [];
      });

      const rolesRes = await apiService.request('/roles').catch((err) => {
        console.error("Failed to load roles:", err);
        return [];
      });

      const usersList = usersRes?.data?.data || usersRes?.data || usersRes || [];
      const rolesList = rolesRes?.data?.data || rolesRes?.data || rolesRes || [];

      setUsers(Array.isArray(usersList) ? usersList : []);
      setRoles(Array.isArray(rolesList) ? rolesList : []);
    } catch (err) {
      console.error("Error in fetchData:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingUser) {
        await apiService.request(`/users/${editingUser.id}`, {
          method: 'PUT',
          body: formData 
        });
      } else {
        await apiService.request('/users', {
          method: 'POST',
          body: formData
        });
      }
      setShowModal(false);
      setEditingUser(null);
      setFormData({ username: '', email: '', full_name: '', phone: '', password: '', role_id: '' });
      fetchData();
    } catch (err) {
      console.error("Error saving user:", err);
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await apiService.request(`/users/${id}/status`, { method: 'PATCH' });
      fetchData();
    } catch (err) {
      console.error("Error toggling status:", err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await apiService.request(`/users/${id}`, { method: 'DELETE' });
      fetchData();
    } catch (err) {
      console.error("Error deleting user:", err);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Users & Roles Management</h1>
        <button
          onClick={() => {
            setEditingUser(null);
            setFormData({ username: '', email: '', full_name: '', phone: '', password: '', role_id: '' });
            setShowModal(true);
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-sm font-medium shadow"
        >
          + Add User
        </button>
      </div>

      {/* Users Table */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 text-sm">
          <thead className="bg-gray-50 dark:bg-gray-900">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-gray-500 uppercase">Name</th>
              <th className="px-4 py-3 text-left font-medium text-gray-500 uppercase">Username / Email</th>
              <th className="px-4 py-3 text-left font-medium text-gray-500 uppercase">Role</th>
              <th className="px-4 py-3 text-left font-medium text-gray-500 uppercase">Status</th>
              <th className="px-4 py-3 text-right font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {loading ? (
              <tr><td colSpan="5" className="text-center py-4 text-gray-500">Loading users...</td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan="5" className="text-center py-4 text-gray-500">No users found in database.</td></tr>
            ) : (
              users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{user.full_name}</td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-300">
                    <div>{user.username}</div>
                    <div className="text-xs text-gray-400">{user.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                      {user.role || 'Staff'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleToggleStatus(user.id)}
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        user.active ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                      }`}
                    >
                      {user.active ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right font-medium">
                    <button 
                      onClick={() => {
                        setEditingUser(user);
                        setFormData({
                          username: user.username || '',
                          email: user.email || '',
                          full_name: user.full_name || '',
                          phone: user.phone || '',
                          password: '',
                          role_id: user.role_id || ''
                        });
                        setShowModal(true);
                      }} 
                      className="text-indigo-600 dark:text-indigo-400 hover:underline mr-3 text-xs"
                    >
                      Edit
                    </button>
                    <button onClick={() => handleDelete(user.id)} className="text-red-600 dark:text-red-400 hover:underline text-xs">Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Compact Modal with Exit 'X' Button */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-3 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-sm w-full p-4 shadow-xl border border-gray-200 dark:border-gray-700 relative">
            
            {/* Exit 'X' Button */}
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-lg font-bold w-6 h-6 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              &times;
            </button>

            <h2 className="text-base font-bold mb-3 text-gray-800 dark:text-white pr-6">
              {editingUser ? 'Edit User' : 'Add New User'}
            </h2>

            <form onSubmit={handleSave} className="space-y-2.5">
              <div>
                <label className="block text-[11px] font-medium text-gray-600 dark:text-gray-400 mb-0.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  className="w-full px-2.5 py-1 text-xs border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-gray-600 dark:text-gray-400 mb-0.5">Username</label>
                <input
                  type="text"
                  required
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="w-full px-2.5 py-1 text-xs border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-gray-600 dark:text-gray-400 mb-0.5">Email</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-2.5 py-1 text-xs border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none"
                />
              </div>
              {!editingUser && (
                <div>
                  <label className="block text-[11px] font-medium text-gray-600 dark:text-gray-400 mb-0.5">Password</label>
                  <input
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-2.5 py-1 text-xs border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none"
                  />
                </div>
              )}
              <div>
                <label className="block text-[11px] font-medium text-gray-600 dark:text-gray-400 mb-0.5">Role</label>
                <select
                  value={formData.role_id}
                  onChange={(e) => setFormData({ ...formData, role_id: e.target.value })}
                  className="w-full px-2.5 py-1 text-xs border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none bg-white dark:bg-gray-700 cursor-pointer"
                >
                  <option value="">Select a role</option>
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-3 py-1 text-xs border rounded text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 font-medium"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}



// import React, { useState, useEffect } from 'react';
// import apiService from '../../services/api';

// export default function UsersAndRoles() {
//   const [users, setUsers] = useState([]);
//   const [roles, setRoles] = useState([]);
//   const [loading, setLoading] = useState(true);
  
//   const [showModal, setShowModal] = useState(false);
//   const [editingUser, setEditingUser] = useState(null);
//   const [formData, setFormData] = useState({
//     username: '',
//     email: '',
//     full_name: '',
//     phone: '',
//     password: '',
//     role_id: ''
//   });

//   const fetchData = async () => {
//     try {
//       setLoading(true);

//       const usersRes = await apiService.request('/users').catch((err) => {
//         console.error("Failed to load users:", err);
//         return [];
//       });

//       const rolesRes = await apiService.request('/roles').catch((err) => {
//         console.error("Failed to load roles:", err);
//         return [];
//       });

//       // Extract array correctly based on common backend response formats
//       const usersList = usersRes?.data?.data || usersRes?.data || usersRes || [];
//       const rolesList = rolesRes?.data?.data || rolesRes?.data || rolesRes || [];

//       setUsers(Array.isArray(usersList) ? usersList : []);
//       setRoles(Array.isArray(rolesList) ? rolesList : []);
//     } catch (err) {
//       console.error("Error in fetchData:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchData();
//   }, []);

//   const handleSave = async (e) => {
//     e.preventDefault();
//     try {
//       if (editingUser) {
//         await apiService.request(`/users/${editingUser.id}`, {
//           method: 'PUT',
//           body: formData 
//         });
//       } else {
//         await apiService.request('/users', {
//           method: 'POST',
//           body: formData
//         });
//       }
//       setShowModal(false);
//       setEditingUser(null);
//       setFormData({ username: '', email: '', full_name: '', phone: '', password: '', role_id: '' });
//       fetchData();
//     } catch (err) {
//       console.error("Error saving user:", err);
//     }
//   };

//   const handleToggleStatus = async (id) => {
//     try {
//       await apiService.request(`/users/${id}/status`, { method: 'PATCH' });
//       fetchData();
//     } catch (err) {
//       console.error("Error toggling status:", err);
//     }
//   };

//   const handleDelete = async (id) => {
//     if (!window.confirm("Are you sure you want to delete this user?")) return;
//     try {
//       await apiService.request(`/users/${id}`, { method: 'DELETE' });
//       fetchData();
//     } catch (err) {
//       console.error("Error deleting user:", err);
//     }
//   };

//   return (
//     <div className="p-6 max-w-7xl mx-auto">
//       <div className="flex justify-between items-center mb-6">
//         <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Users & Roles Management</h1>
//         <button
//           onClick={() => {
//             setEditingUser(null);
//             setFormData({ username: '', email: '', full_name: '', phone: '', password: '', role_id: '' });
//             setShowModal(true);
//           }}
//           className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-sm font-medium shadow"
//         >
//           + Add User
//         </button>
//       </div>

//       {/* Users Table */}
//       <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
//         <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 text-sm">
//           <thead className="bg-gray-50 dark:bg-gray-900">
//             <tr>
//               <th className="px-4 py-3 text-left font-medium text-gray-500 uppercase">Name</th>
//               <th className="px-4 py-3 text-left font-medium text-gray-500 uppercase">Username / Email</th>
//               <th className="px-4 py-3 text-left font-medium text-gray-500 uppercase">Role</th>
//               <th className="px-4 py-3 text-left font-medium text-gray-500 uppercase">Status</th>
//               <th className="px-4 py-3 text-right font-medium text-gray-500 uppercase">Actions</th>
//             </tr>
//           </thead>
//           <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
//             {loading ? (
//               <tr><td colSpan="5" className="text-center py-4 text-gray-500">Loading users...</td></tr>
//             ) : users.length === 0 ? (
//               <tr><td colSpan="5" className="text-center py-4 text-gray-500">No users found in database.</td></tr>
//             ) : (
//               users.map((user) => (
//                 <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
//                   <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{user.full_name}</td>
//                   <td className="px-4 py-3 text-gray-500 dark:text-gray-300">
//                     <div>{user.username}</div>
//                     <div className="text-xs text-gray-400">{user.email}</div>
//                   </td>
//                   <td className="px-4 py-3">
//                     <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
//                       {user.role || 'Staff'}
//                     </span>
//                   </td>
//                   <td className="px-4 py-3">
//                     <button
//                       onClick={() => handleToggleStatus(user.id)}
//                       className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
//                         user.active ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
//                       }`}
//                     >
//                       {user.active ? 'Active' : 'Inactive'}
//                     </button>
//                   </td>
//                   <td className="px-4 py-3 text-right font-medium">
//                     <button 
//                       onClick={() => {
//                         setEditingUser(user);
//                         setFormData({
//                           username: user.username || '',
//                           email: user.email || '',
//                           full_name: user.full_name || '',
//                           phone: user.phone || '',
//                           password: '',
//                           role_id: user.role_id || ''
//                         });
//                         setShowModal(true);
//                       }} 
//                       className="text-indigo-600 dark:text-indigo-400 hover:underline mr-3 text-xs"
//                     >
//                       Edit
//                     </button>
//                     <button onClick={() => handleDelete(user.id)} className="text-red-600 dark:text-red-400 hover:underline text-xs">Delete</button>
//                   </td>
//                 </tr>
//               ))
//             )}
//           </tbody>
//         </table>
//       </div>

//       {/* Compact Modal with Exit 'X' Button */}
//       {showModal && (
//         <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-3 z-50">
//           <div className="bg-white dark:bg-gray-800 rounded-lg max-w-sm w-full p-4 shadow-xl border border-gray-200 dark:border-gray-700 relative">
            
//             {/* Exit 'X' Button */}
//             <button
//               onClick={() => setShowModal(false)}
//               className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-lg font-bold w-6 h-6 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
//             >
//               &times;
//             </button>

//             <h2 className="text-base font-bold mb-3 text-gray-800 dark:text-white pr-6">
//               {editingUser ? 'Edit User' : 'Add New User'}
//             </h2>

//             <form onSubmit={handleSave} className="space-y-2.5">
//               <div>
//                 <label className="block text-[11px] font-medium text-gray-600 dark:text-gray-400 mb-0.5">Full Name</label>
//                 <input
//                   type="text"
//                   required
//                   value={formData.full_name}
//                   onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
//                   className="w-full px-2.5 py-1 text-xs border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none"
//                 />
//               </div>
//               <div>
//                 <label className="block text-[11px] font-medium text-gray-600 dark:text-gray-400 mb-0.5">Username</label>
//                 <input
//                   type="text"
//                   required
//                   value={formData.username}
//                   onChange={(e) => setFormData({ ...formData, username: e.target.value })}
//                   className="w-full px-2.5 py-1 text-xs border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none"
//                 />
//               </div>
//               <div>
//                 <label className="block text-[11px] font-medium text-gray-600 dark:text-gray-400 mb-0.5">Email</label>
//                 <input
//                   type="email"
//                   required
//                   value={formData.email}
//                   onChange={(e) => setFormData({ ...formData, email: e.target.value })}
//                   className="w-full px-2.5 py-1 text-xs border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none"
//                 />
//               </div>
//               {!editingUser && (
//                 <div>
//                   <label className="block text-[11px] font-medium text-gray-600 dark:text-gray-400 mb-0.5">Password</label>
//                   <input
//                     type="password"
//                     required
//                     value={formData.password}
//                     onChange={(e) => setFormData({ ...formData, password: e.target.value })}
//                     className="w-full px-2.5 py-1 text-xs border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none"
//                   />
//                 </div>
//               )}
//               <div>
//                 <label className="block text-[11px] font-medium text-gray-600 dark:text-gray-400 mb-0.5">Role</label>
//                 <select
//                   value={formData.role_id}
//                   onChange={(e) => setFormData({ ...formData, role_id: e.target.value })}
//                   className="w-full px-2.5 py-1 text-xs border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none bg-white dark:bg-gray-700"
//                 >
//                   <option value="">Select a role</option>
//                   {roles.map((r) => (
//                     <option key={r.id} value={r.id}>{r.name}</option>
//                   ))}
//                 </select>
//               </div>
//               <div className="flex justify-end space-x-2 pt-2">
//                 <button
//                   type="button"
//                   onClick={() => setShowModal(false)}
//                   className="px-3 py-1 text-xs border rounded text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="submit"
//                   className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 font-medium"
//                 >
//                   Save
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }