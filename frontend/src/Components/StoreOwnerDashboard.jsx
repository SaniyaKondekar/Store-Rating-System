import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import Navbar from './Navbar';

export default function StoreOwnerDashboard() {
  const { user, logout, updatePassword } = useAuth();
  const [stores, setStores] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordMessage, setPasswordMessage] = useState('');

  useEffect(() => {
    fetchOwnerData();
  }, []);

  const fetchOwnerData = async () => {
    try {
      // Get user's stores
      const storesResponse = await axios.get('http://localhost:5000/api/users/profile');
      const userStores = storesResponse.data?.stores || [];
      setStores(userStores);

      // Get ratings for each store
      const allRatings = [];
      for (const store of userStores) {
        try {
          if (store?.id) {
            const ratingsResponse = await axios.get(`http://localhost:5000/api/ratings/store/${store.id}`);
            const ratings = ratingsResponse.data || [];
            allRatings.push(...ratings);
          }
        } catch (error) {
          console.error(`Error fetching ratings for store ${store?.id}:`, error);
        }
      }
      setRatings(allRatings);
    } catch (error) {
      console.error('Error fetching owner data:', error);
      // Set empty arrays on error to prevent undefined issues
      setStores([]);
      setRatings([]);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordMessage('New passwords do not match');
      return;
    }

    if (passwordForm.newPassword.length < 8 || passwordForm.newPassword.length > 16) {
      setPasswordMessage('Password must be 8-16 characters');
      return;
    }

    if (!/[A-Z]/.test(passwordForm.newPassword)) {
      setPasswordMessage('Password must include at least one uppercase letter');
      return;
    }

    if (!/[!@#$%^&*(),.?\":{}|<>]/.test(passwordForm.newPassword)) {
      setPasswordMessage('Password must include at least one special character');
      return;
    }

    const result = await updatePassword(passwordForm.currentPassword, passwordForm.newPassword);
    
    if (result.success) {
      setPasswordMessage('Password updated successfully!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setShowPasswordForm(false);
    } else {
      setPasswordMessage(result.error);
    }
  };

  const getStoreAverageRating = (storeId) => {
    const storeRatings = ratings.filter(rating => rating?.store_id === storeId);
    if (storeRatings.length === 0) return 0;
    
    const sum = storeRatings.reduce((acc, rating) => acc + (rating?.rating || 0), 0);
    return sum / storeRatings.length;
  };

  const getStoreTotalRatings = (storeId) => {
    return ratings.filter(rating => rating?.store_id === storeId).length;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Loading...</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-end mb-6">
          <button
            onClick={() => setShowPasswordForm(true)}
            className="btn btn-warning hover-lift"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
            Update Password
          </button>
        </div>
        {stores.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gray-100 rounded-full mx-auto mb-6 flex items-center justify-center">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No Stores Yet</h3>
            <p className="text-gray-500 mb-4">You don't have any stores assigned to your account.</p>
            <p className="text-gray-400">Contact an administrator to add stores to your account.</p>
          </div>
        ) : (
          <div className="space-y-8 animate-fade-in">
            {stores.map((store) => {
              if (!store?.id) return null;
              
              const avgRating = getStoreAverageRating(store.id);
              const totalRatings = getStoreTotalRatings(store.id);
              const storeRatings = ratings.filter(rating => rating?.store_id === store.id);

              return (
                <div key={store.id} className="dashboard-card hover-lift">
                  <div className="card-header">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">{store.name || 'Unnamed Store'}</h2>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <div className="flex items-center">
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            {store.address || 'No address'}
                          </div>
                          <div className="flex items-center">
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                            {store.email || 'No email'}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl p-4 min-w-[120px]">
                          <div className="text-3xl font-bold">
                            {avgRating > 0 ? parseFloat(avgRating).toFixed(1) : 'N/A'}
                          </div>
                          <div className="text-indigo-100 text-sm">
                            {totalRatings} rating{totalRatings !== 1 ? 's' : ''}
                          </div>
                          <div className="rating-stars text-lg mt-1">
                            {'★'.repeat(Math.round(parseFloat(avgRating)))}
                            {'☆'.repeat(5 - Math.round(parseFloat(avgRating)))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Enhanced Ratings List */}
                  <div className="card-body">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-semibold text-gray-900">
                        Customer Reviews ({storeRatings.length})
                      </h3>
                      {storeRatings.length > 0 && (
                        <span className="badge badge-primary">
                          {storeRatings.length} Total
                        </span>
                      )}
                    </div>
                    
                    {storeRatings.length === 0 ? (
                      <div className="text-center py-8">
                        <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                          <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                          </svg>
                        </div>
                        <p className="text-gray-500 font-medium">No ratings yet</p>
                        <p className="text-gray-400 text-sm">Customer reviews will appear here</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {storeRatings.slice(0, 10).map((rating) => (
                          <div key={rating.id} className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <div className="flex items-center space-x-3 mb-2">
                                  <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                                    <span className="text-indigo-600 font-semibold text-sm">
                                      {(rating.user?.name || 'U')[0].toUpperCase()}
                                    </span>
                                  </div>
                                  <div>
                                    <p className="font-medium text-gray-900">{rating.user?.name || 'Anonymous User'}</p>
                                    <p className="text-sm text-gray-500">{rating.user?.email || 'No email'}</p>
                                  </div>
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="rating-stars mb-1">
                                  {'★'.repeat(rating.rating || 0)}{'☆'.repeat(5 - (rating.rating || 0))}
                                </div>
                                <p className="text-sm text-gray-500">
                                  {rating.created_at ? new Date(rating.created_at).toLocaleDateString() : 'Unknown date'}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                        
                        {storeRatings.length > 10 && (
                          <div className="text-center py-4">
                            <span className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-600 rounded-full text-sm">
                              ... and {storeRatings.length - 10} more reviews
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Enhanced Overall Statistics */}
        {stores.length > 0 && (
          <div className="mt-8 dashboard-card">
            <div className="card-header">
              <h3 className="text-xl font-semibold text-gray-900">Overall Performance</h3>
              <p className="text-gray-600 text-sm">Summary of all your stores</p>
            </div>
            <div className="card-body">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="dashboard-stat">
                  <div className="flex items-center justify-center mb-3">
                    <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                      <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-indigo-600 text-center">{stores.length}</div>
                  <div className="text-gray-500 text-center">Total Stores</div>
                </div>
                <div className="dashboard-stat">
                  <div className="flex items-center justify-center mb-3">
                    <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                      <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                      </svg>
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-green-600 text-center">{ratings.length}</div>
                  <div className="text-gray-500 text-center">Total Reviews</div>
                </div>
                <div className="dashboard-stat">
                  <div className="flex items-center justify-center mb-3">
                    <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                      <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-yellow-600 text-center">
                    {ratings.length > 0 
                      ? (ratings.reduce((acc, rating) => acc + (rating?.rating || 0), 0) / ratings.length).toFixed(1)
                      : 'N/A'
                    }
                  </div>
                  <div className="text-gray-500 text-center">Average Rating</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Enhanced Password Update Modal */}
        {showPasswordForm && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div className="p-6">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-yellow-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Update Password</h3>
                  <p className="text-gray-600">Change your account password</p>
                </div>
                
                <form onSubmit={handlePasswordUpdate} className="space-y-6">
                  <div>
                    <label className="form-label">Current Password</label>
                    <input
                      type="password"
                      value={passwordForm.currentPassword}
                      onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                      className="form-input"
                      placeholder="Enter current password"
                      required
                    />
                  </div>
                  <div>
                    <label className="form-label">New Password</label>
                    <input
                      type="password"
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                      className="form-input"
                      placeholder="Enter new password"
                      required
                    />
                  </div>
                  <div>
                    <label className="form-label">Confirm New Password</label>
                    <input
                      type="password"
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                      className="form-input"
                      placeholder="Confirm new password"
                      required
                    />
                  </div>
                  
                  {passwordMessage && (
                    <div className={`p-4 rounded-lg ${
                      passwordMessage.includes('successfully') 
                        ? 'bg-green-50 border border-green-200 text-green-700' 
                        : 'bg-red-50 border border-red-200 text-red-700'
                    }`}>
                      <div className="flex items-center">
                        {passwordMessage.includes('successfully') ? (
                          <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        ) : (
                          <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                          </svg>
                        )}
                        <span className="text-sm font-medium">{passwordMessage}</span>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setShowPasswordForm(false);
                        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
                        setPasswordMessage('');
                      }}
                      className="btn btn-secondary"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn btn-warning"
                    >
                      Update Password
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}