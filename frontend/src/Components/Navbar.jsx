import { useAuth } from '../contexts/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  if (!user) {
    return null; // Don't show navbar if user is not logged in
  }

  return (
    <header className="dashboard-header shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Store Rating System</h1>
              <div className="flex items-center space-x-2">
                <p className="text-indigo-100">Welcome, {user?.name}</p>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  user?.role === 'admin' ? 'bg-red-500 text-white' :
                  user?.role === 'owner' ? 'bg-blue-500 text-white' :
                  'bg-green-500 text-white'
                }`}>
                  {user?.role === 'admin' ? 'Admin' :
                   user?.role === 'owner' ? 'Store Owner' :
                   'User'}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={logout}
            className="btn btn-danger hover-lift"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
