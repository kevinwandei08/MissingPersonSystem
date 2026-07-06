import React, { useState, useEffect } from 'react';

export default function App() {
  // Database records state
  const [persons, setPersons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTown, setSearchTown] = useState("");

  // Modal display & submit loading states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // New Form Fields matching your backend schema
  const [formData, setFormData] = useState({
    fullName: "",
    age: "",
    gender: "Male",
    dateMissing: "",
    physicalDescription: "",
    primaryPhotoUrl: "",
    subCountyOrTown: "",
    specificLandmark: ""
  });

  const API_BASE_URL = 'http://localhost:5178/api/Persons';

  useEffect(() => {
    fetchPersons();
  }, []);

  const fetchPersons = async (townFilter = "") => {
    try {
      setLoading(true);
      const url = townFilter 
        ? `${API_BASE_URL}?town=${encodeURIComponent(townFilter)}` 
        : API_BASE_URL;

      const response = await fetch(url);
      if (!response.ok) throw new Error(`Server status: ${response.status}`);
      const data = await response.json();
      setPersons(data);
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Unable to stream live incident updates. Ensure your C# server is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchPersons(searchTown);
  };

  // Track field keystrokes dynamically
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

// Submit the new record directly to your MySQL Database via the .NET Core API
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);

      // FALLBACK IMAGE: Keeps the C# backend happy if the input is left blank
      const finalPhotoUrl = formData.primaryPhotoUrl.trim() !== "" 
        ? formData.primaryPhotoUrl 
        : "https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?auto=format&fit=crop&q=80&w=400";

      // Structure the data package exactly how your C# controller expects it
      const payload = {
        fullName: formData.fullName,
        age: parseInt(formData.age, 10),
        gender: formData.gender,
        dateMissing: new Date(formData.dateMissing).toISOString(),
        status: 0, // 0 = CaseStatus.Reported 
        physicalDescription: formData.physicalDescription,
        primaryPhotoUrl: finalPhotoUrl, // Handing over a guaranteed string
        lastSeenLocation: {
          county: "Kilifi", // Hardcoded default to match your tracking sector schema
          subCountyOrTown: formData.subCountyOrTown,
          specificLandmark: formData.specificLandmark
        }
      };

      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`API insertion failed with status code ${response.status}`);
      }

      // Reset form on success, shut the modal overlay, and re-fetch records instantly
      setIsModalOpen(false);
      setFormData({
        fullName: "", age: "", gender: "Male", dateMissing: "",
        physicalDescription: "", primaryPhotoUrl: "",
        subCountyOrTown: "", specificLandmark: ""
      });
      fetchPersons(); 
    } catch (err) {
      console.error("Submission failed:", err);
      alert("Error adding tracking entry to database. Check API backend constraints.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      
      {/* Navbar Header */}
      <header className="bg-slate-900 text-white shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <span className="text-2xl">🔍</span>
            <h1 className="text-xl font-bold tracking-tight">Community Missing Persons Radar</h1>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-semibold transition-colors shadow-sm text-sm"
          >
            + Report Missing Person
          </button>
        </div>
      </header>

      {/* Hero Search Banner */}
      <section className="bg-gradient-to-r from-slate-800 to-indigo-900 text-white py-12 px-4 shadow-inner">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Public Incident Repository Dashboard</h2>
          <p className="text-slate-300 max-w-xl mx-auto text-sm sm:text-base">
            Secure, rapid community reporting framework linking citizens to emergency response dispatch.
          </p>
          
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

      {/* Main Grid View */}
      <main className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        <div className="lg:col-span-3 space-y-6">
          <h3 className="text-xl font-bold border-b pb-2 border-slate-200 flex items-center justify-between">
            <span>Active Alerts ({persons.length})</span>
            <span className="text-xs font-semibold bg-red-100 text-red-700 px-2 py-1 rounded-full animate-pulse">Live Tracking</span>
          </h3>

          {loading && <div className="text-center py-12 text-slate-400 font-medium text-sm animate-pulse">Querying distributed database...</div>}
          {error && <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-amber-800 text-sm text-center">⚠️ {error}</div>}
          {!loading && !error && persons.length === 0 && (
            <div className="bg-white border border-dashed border-slate-300 rounded-xl py-16 text-center text-slate-400 text-sm">
              No active tracking alerts found matching this regional sector query.
            </div>
          )}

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
                      Active Alert
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <h4 className="text-lg font-bold text-slate-900">{person.fullName}</h4>
                      <p className="text-xs text-slate-400 font-medium mt-0.5">
                        Last Seen: {person.lastSeenLocation?.subCountyOrTown || "Unknown Area"} • {person.lastSeenLocation?.specificLandmark || "No details"}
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
                      <button className="flex-1 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-semibold py-2 rounded-lg text-xs transition-colors border border-indigo-100">View Details</button>
                      <button className="flex-1 bg-emerald-600 text-white hover:bg-emerald-700 font-semibold py-2 rounded-lg text-xs transition-colors shadow-sm">Report Sighting</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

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

      {/* ======================================================== */}
      {/* OVERLAY INTERACTIVE MODAL COMPONENT FORM */}
      {/* ======================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
            
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white z-10">
              <h3 className="text-lg font-bold text-slate-900">File Incident Report Entry</h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xl font-medium p-1 rounded-lg transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Modal Form Content */}
            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Full Legal Name *</label>
                <input 
                  type="text" required name="fullName" value={formData.fullName} onChange={handleInputChange}
                  placeholder="e.g. John Doe"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Current Age *</label>
                  <input 
                    type="number" required name="age" value={formData.age} onChange={handleInputChange}
                    placeholder="e.g. 24"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Gender *</label>
                  <select 
                    name="gender" value={formData.gender} onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm text-slate-900 bg-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Incident Timestamp Date *</label>
                <input 
                  type="date" required name="dateMissing" value={formData.dateMissing} onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Sub-County / Town *</label>
                  <input 
                    type="text" required name="subCountyOrTown" value={formData.subCountyOrTown} onChange={handleInputChange}
                    placeholder="e.g. Watamu"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Specific Landmark *</label>
                  <input 
                    type="text" required name="specificLandmark" value={formData.specificLandmark} onChange={handleInputChange}
                    placeholder="e.g. Near Blue Bay Resort"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Photo Image URL</label>
                <input 
                  type="url" name="primaryPhotoUrl" value={formData.primaryPhotoUrl} onChange={handleInputChange}
                  placeholder="https://images.unsplash.com/... or leave blank"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Detailed Physical Description *</label>
                <textarea 
                  required name="physicalDescription" value={formData.physicalDescription} onChange={handleInputChange}
                  placeholder="Include apparel colors, height indicators, distinct facial birthmarks, spoken dialect markers..."
                  rows="3"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm text-slate-900 resize-none"
                />
              </div>

              {/* Form Action Submissions */}
              <div className="pt-4 border-t border-slate-100 flex gap-3 justify-end">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-slate-500 hover:text-slate-700 font-semibold text-sm rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white px-5 py-2 rounded-lg font-semibold text-sm transition-colors shadow-md flex items-center space-x-2"
                >
                  <span>{isSubmitting ? "Syncing Database..." : "Publish Tracking Alert"}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}