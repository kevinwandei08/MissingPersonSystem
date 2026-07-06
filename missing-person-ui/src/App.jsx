import React, { useState, useEffect } from 'react';

export default function App() {
  // State management for database profiles and UI tracking
  const [persons, setPersons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTown, setSearchTown] = useState("");

  // Define the base URL pointing directly to your local running C# API
  const API_BASE_URL = 'http://localhost:5178/api/Persons';

  // React Hook to pull records automatically when the component mounts
  useEffect(() => {
    fetchPersons();
  }, []);

  // Function to pull profiles from your C# PersonController
  const fetchPersons = async (townFilter = "") => {
    try {
      setLoading(true);
      
      // If a town filter is passed, append it as a query string matching your backend logic
      const url = townFilter 
        ? `${API_BASE_URL}?town=${encodeURIComponent(townFilter)}` 
        : API_BASE_URL;

      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Server returned status: ${response.status}`);
      }

      const data = await response.json();
      setPersons(data);
      setError(null);
    } catch (err) {
      console.error("Error communicating with backend API:", err);
      setError("Unable to stream live incident updates. Please check your .NET server connectivity.");
    } finally {
      setLoading(false);
    }
  };

  // Handler for execution clicks on the search bar
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchPersons(searchTown);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      {/* Navbar */}
      <header className="bg-slate-900 text-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <span className="text-2xl">🔍</span>
            <h1 className="text-xl font-bold tracking-tight">Community Missing Persons Radar</h1>
          </div>
          <button className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-semibold transition-colors shadow-sm text-sm">
            + Report Missing Person
          </button>
        </div>
      </header>

      {/* Hero Search Section */}
      <section className="bg-gradient-to-r from-slate-800 to-indigo-900 text-white py-12 px-4 shadow-inner">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Public Incident Repository Dashboard</h2>
          <p className="text-slate-300 max-w-xl mx-auto text-sm sm:text-base">
            Secure, rapid community reporting framework linking citizens to emergency response dispatch.
          </p>
          
          {/* Dynamic Filter Form */}
          <form onSubmit={handleSearchSubmit} className="bg-white p-3 rounded-xl shadow-xl flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto mt-6">
            <input 
              type="text" 
              placeholder="Filter by sub-county/town (e.g. Watamu)..." 
              value={searchTown}
              onChange={(e) => setSearchTown(e.target.value)}
              className="flex-1 px-4 py-2 text-slate-900 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            />
            <button type="submit" className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-2 rounded-lg font-medium transition-colors text-sm">
              Search Radar
            </button>
          </form>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Profile Card Grid */}
        <div className="lg:col-span-3 space-y-6">
          <h3 className="text-xl font-bold border-b pb-2 border-slate-200 flex items-center justify-between">
            <span>Active Alerts ({persons.length})</span>
            <span className="text-xs font-semibold bg-red-100 text-red-700 px-2 py-1 rounded-full animate-pulse">Live Tracking</span>
          </h3>

          {/* Loading State Skeleton */}
          {loading && (
            <div className="text-center py-12 text-slate-400 font-medium text-sm animate-pulse">
              Querying distributed relational database records...
            </div>
          )}

          {/* Error Exception Handling Layout */}
          {error && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-amber-800 text-sm text-center">
              ⚠️ {error}
            </div>
          )}

          {/* Empty Database State */}
          {!loading && !error && persons.length === 0 && (
            <div className="bg-white border border-dashed border-slate-300 rounded-xl py-16 text-center text-slate-400 text-sm">
              No active tracking alerts found matching this regional sector query.
            </div>
          )}

          {/* Live Data Grid Populated from MySQL */}
          {!loading && !error && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {persons.map((person) => (
                <div key={person.id} className="bg-white rounded-xl shadow-md overflow-hidden border border-slate-100 hover:shadow-xl transition-shadow flex flex-col">
                  <div className="relative h-48 bg-slate-200">
                    <img 
                      src={person.primaryPhotoUrl || "https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?auto=format&fit=crop&q=80&w=400"} 
                      alt={person.fullName} 
                      className="w-full h-full object-cover object-center"
                    />
                    <span className="absolute top-3 right-3 bg-red-600 text-white text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-md shadow-sm">
                      {person.status === 0 ? "Reported" : person.status === 1 ? "Investigating" : "Found"}
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <h4 className="text-lg font-bold text-slate-900">{person.fullName}</h4>
                      <p className="text-xs text-slate-400 font-medium mt-0.5">
                        Last Seen Area ID: {person.lastSeenLocationId} 
                        {person.lastSeenLocation && ` • ${person.lastSeenLocation.subCountyOrTown}`}
                      </p>
                      <div className="flex gap-4 mt-3 text-xs bg-slate-50 p-2 rounded-lg border border-slate-100 text-slate-600">
                        <div><strong className="text-slate-900">Age:</strong> {person.age} Yrs</div>
                        <div><strong className="text-slate-900">Gender:</strong> {person.gender}</div>
                        <div><strong className="text-slate-900">Missing Since:</strong> {new Date(person.dateMissing).toLocaleDateString()}</div>
                      </div>
                      <p className="text-slate-600 text-xs mt-3 line-clamp-3 leading-relaxed">
                        {person.physicalDescription || "No further physical descriptive characteristics loaded into core tracking record."}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex gap-2">
                      <button className="flex-1 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-semibold py-2 rounded-lg text-xs transition-colors border border-indigo-100">
                        View Details
                      </button>
                      <button className="flex-1 bg-emerald-600 text-white hover:bg-emerald-700 font-semibold py-2 rounded-lg text-xs transition-colors shadow-sm">
                        Report Sighting
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Informational Sidebar Panel */}
        <aside className="space-y-6">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200/60 space-y-4">
            <h4 className="font-bold text-slate-900 text-sm border-b pb-2 uppercase tracking-wider text-slate-400">Regional Stat Feeds</h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                <span className="text-xs font-medium text-slate-600">Active Network Nodes</span>
                <span className="bg-emerald-50 text-emerald-700 text-xs font-bold px-2 py-0.5 rounded-md">Online</span>
              </div>
            </div>
          </div>
        </aside>

      </main>
    </div>
  );
}