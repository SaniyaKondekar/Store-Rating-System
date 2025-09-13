import { useState } from "react";

export default function RatingPage() {
  const [ratings, setRatings] = useState({
    store1: 0,
    store2: 0,
  });

  const handleRating = (store, value) => {
    setRatings({ ...ratings, [store]: value });
  };

  const renderStars = (storeKey) => {
    return [...Array(5)].map((_, i) => {
      const starValue = i + 1;
      return (
        <svg
          key={i}
          onClick={() => handleRating(storeKey, starValue)}
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill={starValue <= ratings[storeKey] ? "gold" : "gray"}
          className="w-8 h-8 cursor-pointer transition-colors"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.357 4.184a1 1 0 00.95.69h4.392c.969 0 1.371 1.24.588 1.81l-3.562 2.586a1 1 0 00-.364 1.118l1.357 4.184c.3.921-.755 1.688-1.54 1.118l-3.562-2.586a1 1 0 00-1.176 0l-3.562 2.586c-.785.57-1.84-.197-1.54-1.118l1.357-4.184a1 1 0 00-.364-1.118L2.062 9.61c-.783-.57-.38-1.81.588-1.81h4.392a1 1 0 00.95-.69l1.357-4.184z" />
        </svg>
      );
    });
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center py-10 px-4">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">⭐ Rate the Stores</h1>

      {/* Store 1 */}
      <div className="bg-white shadow-md rounded-lg p-6 w-full max-w-md mb-6">
        <h2 className="text-xl font-semibold mb-4">Book Store</h2>
        <div className="flex space-x-2">{renderStars("store1")}</div>
        <p className="mt-3 text-gray-600">
          You rated: <span className="font-bold">{ratings.store1}</span> stars
        </p>
      </div>

      {/* Store 2 */}
      <div className="bg-white shadow-md rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-semibold mb-4">Tech Store</h2>
        <div className="flex space-x-2">{renderStars("store2")}</div>
        <p className="mt-3 text-gray-600">
          You rated: <span className="font-bold">{ratings.store2}</span> stars
        </p>
      </div>
    </div>
  );
}
