import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import Navbar from './Navbar';

export default function UserDashboard() {
  const { user, logout } = useAuth();
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [userRatings, setUserRatings] = useState({});

  useEffect(() => {
    fetchStores();
  }, []);

  const fetchStores = async () => {
    try {
      console.log('Fetching stores...');
      const response = await axios.get('http://localhost:5000/api/stores');
      console.log('Stores response:', response.data);
      setStores(response.data || []);
      
      // Fetch user's ratings for each store
      const ratings = {};
      if (response.data && response.data.length > 0) {
        for (const store of response.data) {
          try {
            const ratingResponse = await axios.get(`http://localhost:5000/api/ratings/mine/${store.id}`);
            ratings[store.id] = ratingResponse.data.rating;
          } catch (error) {
            // User hasn't rated this store yet (404 is expected)
            if (error.response?.status === 404) {
              ratings[store.id] = 0;
            } else {
              console.error(`Error fetching rating for store ${store.id}:`, error);
              ratings[store.id] = 0;
            }
          }
        }
      }
      setUserRatings(ratings);
    } catch (error) {
      console.error('Error fetching stores:', error);
      setStores([]);
    } finally {
      setLoading(false);
    }
  };

  const submitRating = async (storeId, rating) => {
    try {
      console.log('Submitting rating:', { storeId, rating });
      await axios.post('http://localhost:5000/api/ratings', {
        store_id: storeId,
        rating: rating
      });
      
      setUserRatings(prev => ({ ...prev, [storeId]: rating }));
      
      // Refresh stores to update average ratings
      fetchStores();
    } catch (error) {
      console.error('Error submitting rating:', error);
      alert('Failed to submit rating. Please try again.');
    }
  };

  const renderStars = (storeId, currentRating) => {
    return [...Array(5)].map((_, i) => {
      const starValue = i + 1;
      return (
        <button
          key={i}
          onClick={() => submitRating(storeId, starValue)}
          className={`text-2xl ${
            starValue <= currentRating ? 'text-yellow-400' : 'text-gray-300'
          } hover:text-yellow-400 transition-colors`}
        >
          ★
        </button>
      );
    });
  };

  const filteredStores = (stores || []).filter(store =>
    store && store.name && store.address &&
    (store.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    store.address.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Loading User Data...</h1>
          <p className="text-gray-600">Please wait while we load your information.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Enhanced Search Bar */}
        <div className="mb-8">
          <div className="relative max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search stores by name or address..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input pl-10"
            />
          </div>
        </div>

        {/* Enhanced Stores Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStores.map((store) => (
            <div key={store.id} className="dashboard-card hover-lift animate-fade-in">
              <div className="card-header">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{store.name}</h3>
                    <div className="flex items-center text-sm text-gray-600 mb-2">
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {store.address}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-lg p-3 min-w-[80px]">
                      <div className="text-lg font-bold">
                        {store.avgRating ? parseFloat(store.avgRating).toFixed(1) : 'N/A'}
                      </div>
                      <div className="text-xs text-yellow-100">Average</div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="card-body">
                {/* Average Rating Display */}
                <div className="mb-6">
                  <div className="flex items-center justify-center space-x-2 mb-2">
                    <span className="rating-stars text-2xl">
                      {'★'.repeat(Math.round(parseFloat(store.avgRating) || 0))}
                      {'☆'.repeat(5 - Math.round(parseFloat(store.avgRating) || 0))}
                    </span>
                  </div>
                  <p className="text-center text-sm text-gray-600">
                    {store.avgRating ? `${parseFloat(store.avgRating).toFixed(1)} out of 5 stars` : 'No ratings yet'}
                    <span className="text-gray-400 ml-1">({parseInt(store.totalRatings) || 0} ratings)</span>
                  </p>
                </div>

                {/* User Rating */}
                <div>
                  <label className="form-label text-center block">
                    Rate this store:
                  </label>
                  <div className="flex justify-center space-x-2 mb-4">
                    {renderStars(store.id, userRatings[store.id] || 0)}
                  </div>
                  {userRatings[store.id] > 0 && (
                    <div className="text-center">
                      <span className="badge badge-success">
                        You rated {userRatings[store.id]} star{userRatings[store.id] !== 1 ? 's' : ''}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredStores.length === 0 && (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gray-100 rounded-full mx-auto mb-6 flex items-center justify-center">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No Stores Found</h3>
            <p className="text-gray-500 mb-4">No stores match your search criteria.</p>
            <p className="text-gray-400">Try adjusting your search terms or check back later.</p>
          </div>
        )}
      </div>
    </div>
  );
}
