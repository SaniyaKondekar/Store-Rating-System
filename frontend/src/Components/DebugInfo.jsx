import { useAuth } from '../contexts/AuthContext';

export default function DebugInfo() {
  const { user, token, loading } = useAuth();
  
  return (
    <div className="fixed top-4 right-4 bg-black/75 text-white p-4 rounded-lg text-xs max-w-xs">
      <h3 className="font-bold mb-2">Debug Info:</h3>
      <div>Loading: {loading ? 'true' : 'false'}</div>
      <div>Token: {token ? 'exists' : 'null'}</div>
      <div>User: {user ? JSON.stringify(user, null, 2) : 'null'}</div>
    </div>
  );
}
