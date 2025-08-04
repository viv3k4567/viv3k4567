import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = process.env.REACT_APP_BACKEND_URL + '/api';

// Set up axios defaults
axios.defaults.baseURL = API_BASE;

// Add token to requests
const setAuthToken = (token) => {
  if (token) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    localStorage.setItem('token', token);
  } else {
    delete axios.defaults.headers.common['Authorization'];
    localStorage.removeItem('token');
  }
};

// Initialize token from localStorage
const token = localStorage.getItem('token');
if (token) {
  setAuthToken(token);
}

// Navigation Component
export const Navigation = ({ currentPage, setCurrentPage, isLoggedIn, setIsLoggedIn, user }) => {
  const handleLogout = () => {
    setAuthToken();
    setIsLoggedIn(false);
    setCurrentPage('home');
  };

  return (
    <nav className="bg-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center cursor-pointer" onClick={() => setCurrentPage('home')}>
            <div className="text-2xl font-bold text-red-600">❤️ BharatMatrimony</div>
          </div>
          
          <div className="hidden md:flex space-x-8">
            <button
              onClick={() => setCurrentPage('home')}
              className={`px-3 py-2 rounded-md text-sm font-medium ${currentPage === 'home' ? 'text-red-600 bg-red-50' : 'text-gray-700 hover:text-red-600'}`}
            >
              Home
            </button>
            <button
              onClick={() => setCurrentPage('search')}
              className={`px-3 py-2 rounded-md text-sm font-medium ${currentPage === 'search' ? 'text-red-600 bg-red-50' : 'text-gray-700 hover:text-red-600'}`}
            >
              Search
            </button>
            <button
              onClick={() => setCurrentPage('premium')}
              className={`px-3 py-2 rounded-md text-sm font-medium ${currentPage === 'premium' ? 'text-red-600 bg-red-50' : 'text-gray-700 hover:text-red-600'}`}
            >
              Premium
            </button>
            <button
              onClick={() => setCurrentPage('success-stories')}
              className={`px-3 py-2 rounded-md text-sm font-medium ${currentPage === 'success-stories' ? 'text-red-600 bg-red-50' : 'text-gray-700 hover:text-red-600'}`}
            >
              Success Stories
            </button>
          </div>

          <div className="flex items-center space-x-4">
            {isLoggedIn ? (
              <div className="flex items-center space-x-4">
                <span className="text-gray-700">Hi, {user.firstName}</span>
                {user.isPremium && <span className="bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full text-xs font-semibold">PREMIUM</span>}
                <button
                  onClick={() => setCurrentPage('profile')}
                  className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition duration-200"
                >
                  My Profile  
                </button>
                <button
                  onClick={handleLogout}
                  className="text-gray-700 hover:text-red-600 px-3 py-2"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={() => setCurrentPage('login')}
                className="bg-red-600 text-white px-6 py-2 rounded-md hover:bg-red-700 transition duration-200"
              >
                Login
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

// Hero Section Component
export const HeroSection = ({ setCurrentPage }) => {
  return (
    <div className="relative bg-gradient-to-r from-red-50 to-pink-50 min-h-screen flex items-center">
      <div className="absolute inset-0 bg-black bg-opacity-20"></div>
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-30"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1720105761832-927de5f2ecce')`
        }}
      ></div>
      
      <div className="relative max-w-7xl mx-auto px-4 py-20 text-center">
        <h1 className="text-5xl md:text-7xl font-bold text-gray-800 mb-6 leading-tight">
          Find Your Perfect
          <span className="text-red-600 block">Life Partner</span>
        </h1>
        <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto">
          India's most trusted matrimony service with over 35 million registered profiles
        </p>
        
        <div className="flex flex-col md:flex-row gap-4 justify-center mb-12">
          <button
            onClick={() => setCurrentPage('register')}
            className="bg-red-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-red-700 transform hover:scale-105 transition duration-200 shadow-lg"
          >
            Register FREE Now
          </button>
          <button
            onClick={() => setCurrentPage('search')}
            className="bg-white text-red-600 border-2 border-red-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-red-600 hover:text-white transition duration-200 shadow-lg"
          >
            View Profiles
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
          <div className="bg-white rounded-lg p-6 shadow-lg">
            <div className="text-3xl text-red-600 mb-4">👥</div>
            <h3 className="text-xl font-semibold mb-2">35+ Million Profiles</h3>
            <p className="text-gray-600">Largest database of verified profiles</p>
          </div>
          <div className="bg-white rounded-lg p-6 shadow-lg">
            <div className="text-3xl text-red-600 mb-4">💑</div>
            <h3 className="text-xl font-semibold mb-2">5 Lakhs Success Stories</h3>
            <p className="text-gray-600">Countless happy marriages</p>
          </div>
          <div className="bg-white rounded-lg p-6 shadow-lg">
            <div className="text-3xl text-red-600 mb-4">🔒</div>
            <h3 className="text-xl font-semibold mb-2">100% Privacy Protected</h3>
            <p className="text-gray-600">Your privacy is our priority</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Login Component
export const Login = ({ setCurrentPage, setIsLoggedIn, setUser }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    mobile: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        // Login
        const response = await axios.post('/auth/login', {
          email: formData.email,
          password: formData.password
        });
        
        setAuthToken(response.data.access_token);
        setUser(response.data.user);
        setIsLoggedIn(true);
        setCurrentPage('home');
      } else {
        // For registration, redirect to full registration flow
        setCurrentPage('register');
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-100 flex items-center justify-center py-12 px-4">
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1521033719794-41049d18b8d4')`
        }}
      ></div>
      
      <div className="relative max-w-md w-full bg-white rounded-xl shadow-2xl p-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800">
            {isLogin ? 'Welcome Back' : 'Join BharatMatrimony'}
          </h2>
          <p className="text-gray-600 mt-2">
            {isLogin ? 'Sign in to your account' : 'Create your profile today'}
          </p>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input
              type="email"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <input
              type="password"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-600 text-white py-3 rounded-md hover:bg-red-700 transition duration-200 font-semibold disabled:opacity-50"
          >
            {loading ? 'Please wait...' : (isLogin ? 'Sign In' : 'Continue to Registration')}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-gray-600">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-red-600 hover:text-red-700 font-semibold"
            >
              {isLogin ? 'Sign Up' : 'Sign In'}
            </button>
          </p>
        </div>

        <div className="mt-4 text-center">
          <button
            onClick={() => setCurrentPage('home')}
            className="text-gray-500 hover:text-gray-700"
          >
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};

// Profile Registration Component
export const ProfileRegistration = ({ setCurrentPage, setIsLoggedIn, setUser }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [profileData, setProfileData] = useState({
    // Basic Info
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    mobile: '',
    gender: '',
    dateOfBirth: '',
    height: '',
    weight: '',
    maritalStatus: 'Never Married',
    
    // Religious Info
    religion: '',
    caste: '',
    subCaste: '',
    gotra: '',
    motherTongue: '',
    
    // Education & Career
    education: '',
    occupation: '',
    employedIn: '',
    annualIncome: '',
    
    // Lifestyle
    diet: '',
    smoking: 'No',
    drinking: 'No',
    
    // Family Info
    familyType: '',
    familyStatus: '',
    fatherOccupation: '',
    motherOccupation: '',
    brothers: '0',
    sisters: '0',
    
    // Location
    country: 'India',
    state: '',
    city: '',
    
    // About
    aboutMe: '',
    partnerExpectations: ''
  });

  const handleNext = async () => {
    if (step < 4) {
      setStep(step + 1);
    } else {
      // Complete registration
      setLoading(true);
      setError('');
      
      try {
        const response = await axios.post('/auth/register', profileData);
        
        setAuthToken(response.data.access_token);
        setUser(response.data.user);
        setIsLoggedIn(true);
        setCurrentPage('home');
      } catch (err) {
        setError(err.response?.data?.detail || 'Registration failed');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Progress Bar */}
          <div className="bg-red-600 h-2">
            <div 
              className="bg-red-800 h-full transition-all duration-300"
              style={{ width: `${(step / 4) * 100}%` }}
            ></div>
          </div>

          <div className="p-8">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-800">Create Your Profile</h2>
              <p className="text-gray-600 mt-2">Step {step} of 4</p>
            </div>

            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                {error}
              </div>
            )}

            {step === 1 && (
              <div className="space-y-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Basic Information</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">First Name *</label>
                    <input
                      type="text"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      value={profileData.firstName}
                      onChange={(e) => setProfileData({...profileData, firstName: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Last Name *</label>
                    <input
                      type="text"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      value={profileData.lastName}
                      onChange={(e) => setProfileData({...profileData, lastName: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                    <input
                      type="email"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      value={profileData.email}
                      onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Password *</label>
                    <input
                      type="password"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      value={profileData.password}
                      onChange={(e) => setProfileData({...profileData, password: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Mobile *</label>
                    <input
                      type="tel"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      value={profileData.mobile}
                      onChange={(e) => setProfileData({...profileData, mobile: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Gender *</label>
                    <select
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      value={profileData.gender}
                      onChange={(e) => setProfileData({...profileData, gender: e.target.value})}
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth *</label>
                    <input
                      type="date"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      value={profileData.dateOfBirth}
                      onChange={(e) => setProfileData({...profileData, dateOfBirth: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Height</label>
                    <select
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      value={profileData.height}
                      onChange={(e) => setProfileData({...profileData, height: e.target.value})}
                    >
                      <option value="">Select Height</option>
                      <option value="5'0">5'0"</option>
                      <option value="5'1">5'1"</option>
                      <option value="5'2">5'2"</option>
                      <option value="5'3">5'3"</option>
                      <option value="5'4">5'4"</option>
                      <option value="5'5">5'5"</option>
                      <option value="5'6">5'6"</option>
                      <option value="5'7">5'7"</option>
                      <option value="5'8">5'8"</option>
                      <option value="5'9">5'9"</option>
                      <option value="5'10">5'10"</option>
                      <option value="5'11">5'11"</option>
                      <option value="6'0">6'0"</option>
                      <option value="6'1">6'1"</option>
                      <option value="6'2">6'2"</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Marital Status</label>
                    <select
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      value={profileData.maritalStatus}
                      onChange={(e) => setProfileData({...profileData, maritalStatus: e.target.value})}
                    >
                      <option value="Never Married">Never Married</option>
                      <option value="Divorced">Divorced</option>
                      <option value="Widowed">Widowed</option>
                      <option value="Separated">Separated</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Religious & Cultural Background</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Religion *</label>
                    <select
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      value={profileData.religion}
                      onChange={(e) => setProfileData({...profileData, religion: e.target.value})}
                    >
                      <option value="">Select Religion</option>
                      <option value="Hindu">Hindu</option>
                      <option value="Muslim">Muslim</option>
                      <option value="Christian">Christian</option>
                      <option value="Sikh">Sikh</option>
                      <option value="Buddhist">Buddhist</option>
                      <option value="Jain">Jain</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Caste</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      value={profileData.caste}
                      onChange={(e) => setProfileData({...profileData, caste: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Sub Caste</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      value={profileData.subCaste}
                      onChange={(e) => setProfileData({...profileData, subCaste: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Mother Tongue</label>
                    <select
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      value={profileData.motherTongue}
                      onChange={(e) => setProfileData({...profileData, motherTongue: e.target.value})}
                    >
                      <option value="">Select Mother Tongue</option>
                      <option value="Hindi">Hindi</option>
                      <option value="English">English</option>
                      <option value="Tamil">Tamil</option>
                      <option value="Telugu">Telugu</option>
                      <option value="Bengali">Bengali</option>
                      <option value="Marathi">Marathi</option>
                      <option value="Gujarati">Gujarati</option>
                      <option value="Kannada">Kannada</option>
                      <option value="Malayalam">Malayalam</option>
                      <option value="Punjabi">Punjabi</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Education & Career</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Education *</label>
                    <select
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      value={profileData.education}
                      onChange={(e) => setProfileData({...profileData, education: e.target.value})}
                    >
                      <option value="">Select Education</option>
                      <option value="High School">High School</option>
                      <option value="Diploma">Diploma</option>
                      <option value="Bachelor's">Bachelor's</option>
                      <option value="Master's">Master's</option>
                      <option value="PhD">PhD</option>
                      <option value="Professional">Professional</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Occupation *</label>
                    <input
                      type="text"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      value={profileData.occupation}
                      onChange={(e) => setProfileData({...profileData, occupation: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Employed In</label>
                    <select
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      value={profileData.employedIn}
                      onChange={(e) => setProfileData({...profileData, employedIn: e.target.value})}
                    >
                      <option value="">Select</option>
                      <option value="Government">Government</option>
                      <option value="Private">Private</option>
                      <option value="Business">Business</option>
                      <option value="Self Employed">Self Employed</option>
                      <option value="Not Working">Not Working</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Annual Income</label>
                    <select
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      value={profileData.annualIncome}
                      onChange={(e) => setProfileData({...profileData, annualIncome: e.target.value})}
                    >
                      <option value="">Select Income</option>
                      <option value="Up to 2 Lakhs">Up to 2 Lakhs</option>
                      <option value="2-5 Lakhs">2-5 Lakhs</option>
                      <option value="5-10 Lakhs">5-10 Lakhs</option>
                      <option value="10-20 Lakhs">10-20 Lakhs</option>
                      <option value="20-50 Lakhs">20-50 Lakhs</option>
                      <option value="50 Lakhs+">50 Lakhs+</option>
                    </select>
                  </div>
                </div>

                <h4 className="text-lg font-semibold text-gray-800 mt-8 mb-4">Lifestyle</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Diet</label>
                    <select
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      value={profileData.diet}
                      onChange={(e) => setProfileData({...profileData, diet: e.target.value})}
                    >
                      <option value="">Select</option>
                      <option value="Vegetarian">Vegetarian</option>
                      <option value="Non-Vegetarian">Non-Vegetarian</option>
                      <option value="Vegan">Vegan</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Smoking</label>
                    <select
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      value={profileData.smoking}
                      onChange={(e) => setProfileData({...profileData, smoking: e.target.value})}
                    >
                      <option value="No">No</option>
                      <option value="Yes">Yes</option>
                      <option value="Occasionally">Occasionally</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Drinking</label>
                    <select
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      value={profileData.drinking}
                      onChange={(e) => setProfileData({...profileData, drinking: e.target.value})}
                    >
                      <option value="No">No</option>
                      <option value="Yes">Yes</option>
                      <option value="Occasionally">Occasionally</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Family & Location</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Family Type</label>
                    <select
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      value={profileData.familyType}
                      onChange={(e) => setProfileData({...profileData, familyType: e.target.value})}
                    >
                      <option value="">Select</option>
                      <option value="Joint Family">Joint Family</option>
                      <option value="Nuclear Family">Nuclear Family</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Family Status</label>
                    <select
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      value={profileData.familyStatus}
                      onChange={(e) => setProfileData({...profileData, familyStatus: e.target.value})}
                    >
                      <option value="">Select</option>
                      <option value="Middle Class">Middle Class</option>
                      <option value="Upper Middle Class">Upper Middle Class</option>
                      <option value="Rich">Rich</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">State *</label>
                    <input
                      type="text"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      value={profileData.state}
                      onChange={(e) => setProfileData({...profileData, state: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">City *</label>
                    <input
                      type="text"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      value={profileData.city}
                      onChange={(e) => setProfileData({...profileData, city: e.target.value})}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">About Me</label>
                  <textarea
                    rows="4"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                    value={profileData.aboutMe}
                    onChange={(e) => setProfileData({...profileData, aboutMe: e.target.value})}
                    placeholder="Tell us about yourself..."
                  ></textarea>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Partner Expectations</label>
                  <textarea
                    rows="4"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                    value={profileData.partnerExpectations}
                    onChange={(e) => setProfileData({...profileData, partnerExpectations: e.target.value})}
                    placeholder="What are you looking for in a partner..."
                  ></textarea>
                </div>
              </div>
            )}

            <div className="flex justify-between mt-8">
              <button
                onClick={() => step > 1 ? setStep(step - 1) : setCurrentPage('home')}
                className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition duration-200"
                disabled={loading}
              >
                {step === 1 ? 'Back to Home' : 'Previous'}
              </button>
              <button
                onClick={handleNext}
                disabled={loading}
                className="px-6 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition duration-200 disabled:opacity-50"
              >
                {loading ? 'Creating Account...' : (step === 4 ? 'Complete Registration' : 'Next')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Search Profiles Component
export const SearchProfiles = ({ user }) => {
  const [filters, setFilters] = useState({
    ageFrom: '',
    ageTo: '',
    religion: '',
    caste: '',
    occupation: '',
    location: ''
  });
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const searchProfiles = async () => {
    setLoading(true);
    setError('');
    
    try {
      const response = await axios.post('/profiles/search', filters);
      setProfiles(response.data.profiles);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to search profiles');
    } finally {
      setLoading(false);
    }
  };

  const sendInterest = async (targetUserId) => {
    try {
      await axios.post('/interests/send', { targetUserId });
      alert('Interest sent successfully!');
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to send interest');
    }
  };

  useEffect(() => {
    searchProfiles();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Search Profiles</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Age From</label>
              <input
                type="number"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                value={filters.ageFrom}
                onChange={(e) => setFilters({...filters, ageFrom: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Age To</label>
              <input
                type="number"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                value={filters.ageTo}
                onChange={(e) => setFilters({...filters, ageTo: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Religion</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                value={filters.religion}
                onChange={(e) => setFilters({...filters, religion: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Caste</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                value={filters.caste}
                onChange={(e) => setFilters({...filters, caste: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Occupation</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                value={filters.occupation}
                onChange={(e) => setFilters({...filters, occupation: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                value={filters.location}
                onChange={(e) => setFilters({...filters, location: e.target.value})}
              />
            </div>
          </div>
          
          <button
            onClick={searchProfiles}
            disabled={loading}
            className="bg-red-600 text-white px-6 py-2 rounded-md hover:bg-red-700 transition duration-200 disabled:opacity-50"
          >
            {loading ? 'Searching...' : 'Apply Filters'}
          </button>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {profiles.map(profile => (
            <div key={profile.id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition duration-200">
              <div className="relative">
                <img
                  src={profile.profileImage || `https://via.placeholder.com/400x600?text=${profile.firstName}`}
                  alt={profile.firstName}
                  className="w-full h-64 object-cover"
                />
                {profile.isPremium && (
                  <div className="absolute top-2 right-2 bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full text-xs font-semibold">
                    PREMIUM
                  </div>
                )}
              </div>
              
              <div className="p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-2">{profile.firstName} {profile.lastName}</h3>
                <div className="space-y-1 text-gray-600 mb-4">
                  <p>{profile.age} years{profile.height && `, ${profile.height}`}</p>
                  <p>{profile.religion}{profile.caste && `, ${profile.caste}`}</p>
                  <p>{profile.occupation}</p>
                  <p>{profile.education}</p>
                  <p>📍 {profile.location}</p>
                </div>
                
                <div className="flex space-x-2">
                  <button className="flex-1 bg-red-600 text-white py-2 rounded-md hover:bg-red-700 transition duration-200">
                    View Profile
                  </button>
                  <button 
                    onClick={() => sendInterest(profile.id)}
                    className="flex-1 bg-white border border-red-600 text-red-600 py-2 rounded-md hover:bg-red-50 transition duration-200"
                  >
                    Express Interest
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {profiles.length === 0 && !loading && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No profiles found matching your criteria.</p>
            <button
              onClick={() => {
                setFilters({
                  ageFrom: '',
                  ageTo: '',
                  religion: '',
                  caste: '',
                  occupation: '',
                  location: ''
                });
                searchProfiles();
              }}
              className="mt-4 bg-red-600 text-white px-6 py-2 rounded-md hover:bg-red-700 transition duration-200"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// Premium Membership Component with Razorpay Integration
export const PremiumMembership = ({ user, setUser }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => {
        resolve(true);
      };
      script.onerror = () => {
        resolve(false);
      };
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    setLoading(true);
    setError('');

    try {
      // Load Razorpay SDK
      const res = await loadRazorpay();
      if (!res) {
        throw new Error('Razorpay SDK failed to load');
      }

      // Create payment order
      const orderResponse = await axios.post('/payment/create-order', {
        amount: 299900, // ₹2999 in paise
        currency: 'INR',
        planType: 'premium_monthly'
      });

      const options = {
        key: orderResponse.data.key,
        amount: orderResponse.data.amount,
        currency: orderResponse.data.currency,
        name: 'BharatMatrimony',
        description: 'Premium Membership',
        order_id: orderResponse.data.orderId,
        handler: async (response) => {
          try {
            // Verify payment
            await axios.post('/payment/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });

            // Update user state
            setUser({...user, isPremium: true});
            alert('Payment successful! Premium membership activated.');
          } catch (verifyError) {
            alert('Payment verification failed. Please contact support.');
          }
        },
        prefill: {
          name: `${user.firstName} ${user.lastName}`,
          email: user.email,
          contact: user.mobile || '9000000000'
        },
        theme: {
          color: '#dc2626'
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      setError(err.response?.data?.detail || 'Payment initialization failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoToggle = async () => {
    try {
      const response = await axios.post('/premium/toggle');
      setUser({...user, isPremium: response.data.isPremium});
      alert(response.data.message);
    } catch (err) {
      alert('Failed to toggle premium status');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-orange-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Upgrade to Premium</h1>
          <p className="text-xl text-gray-600">Get access to exclusive features and find your perfect match faster</p>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Free Plan */}
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="text-center mb-6">
              <h3 className="text-2xl font-semibold text-gray-800 mb-2">Free Membership</h3>
              <div className="text-3xl font-bold text-gray-600">₹0</div>
              <p className="text-gray-500">Forever</p>
            </div>
            
            <ul className="space-y-4 mb-8">
              <li className="flex items-center">
                <span className="text-green-500 mr-3">✓</span>
                <span>Create your profile</span>
              </li>
              <li className="flex items-center">
                <span className="text-green-500 mr-3">✓</span>
                <span>View limited profiles</span>
              </li>
              <li className="flex items-center">
                <span className="text-green-500 mr-3">✓</span>
                <span>Send limited interests</span>
              </li>
              <li className="flex items-center">
                <span className="text-red-500 mr-3">✗</span>
                <span>Direct messaging</span>
              </li>
              <li className="flex items-center">
                <span className="text-red-500 mr-3">✗</span>
                <span>Contact details access</span>
              </li>
              <li className="flex items-center">
                <span className="text-red-500 mr-3">✗</span>
                <span>Priority support</span>
              </li>
            </ul>
            
            <button
              disabled={!user.isPremium}
              className={`w-full py-3 rounded-md font-semibold transition duration-200 ${
                !user.isPremium 
                  ? 'bg-gray-400 text-white cursor-not-allowed' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {!user.isPremium ? 'Current Plan' : 'Downgrade to Free'}
            </button>
          </div>

          {/* Premium Plan */}
          <div className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg shadow-lg p-8 text-white relative">
            <div className="absolute top-4 right-4 bg-white text-orange-600 px-3 py-1 rounded-full text-sm font-semibold">
              POPULAR
            </div>
            
            <div className="text-center mb-6">
              <h3 className="text-2xl font-semibold mb-2">Premium Membership</h3>
              <div className="text-3xl font-bold">₹2,999</div>
              <p className="text-yellow-100">Per month</p>
            </div>
            
            <ul className="space-y-4 mb-8">
              <li className="flex items-center">
                <span className="text-yellow-200 mr-3">✓</span>
                <span>Everything in Free</span>
              </li>
              <li className="flex items-center">
                <span className="text-yellow-200 mr-3">✓</span>
                <span>Unlimited profile views</span>
              </li>
              <li className="flex items-center">
                <span className="text-yellow-200 mr-3">✓</span>
                <span>Direct messaging</span>
              </li>
              <li className="flex items-center">
                <span className="text-yellow-200 mr-3">✓</span>
                <span>Contact details access</span>
              </li>
              <li className="flex items-center">
                <span className="text-yellow-200 mr-3">✓</span>
                <span>Priority listing</span>
              </li>
              <li className="flex items-center">
                <span className="text-yellow-200 mr-3">✓</span>
                <span>Advanced search filters</span>
              </li>
              <li className="flex items-center">
                <span className="text-yellow-200 mr-3">✓</span>
                <span>Priority customer support</span>
              </li>
            </ul>
            
            <div className="space-y-3">
              <button
                onClick={handlePayment}
                disabled={loading || user.isPremium}
                className="w-full py-3 rounded-md font-semibold transition duration-200 bg-white text-orange-600 hover:bg-gray-100 disabled:opacity-50"
              >
                {loading ? 'Processing...' : (user.isPremium ? 'Active Plan' : 'Pay with Razorpay')}
              </button>
              
              <button
                onClick={handleDemoToggle}
                className="w-full py-2 rounded-md font-semibold transition duration-200 bg-transparent border border-white text-white hover:bg-white hover:text-orange-600"
              >
                Demo Toggle (Testing)
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <h3 className="text-2xl font-semibold text-gray-800 mb-6 text-center">Why Choose Premium?</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-4xl text-red-600 mb-4">🚀</div>
              <h4 className="text-lg font-semibold text-gray-800 mb-2">10x More Profile Views</h4>
              <p className="text-gray-600">Premium profiles get significantly more visibility and matches</p>
            </div>
            <div className="text-center">
              <div className="text-4xl text-red-600 mb-4">💬</div>
              <h4 className="text-lg font-semibold text-gray-800 mb-2">Direct Communication</h4>
              <p className="text-gray-600">Chat directly with matches without waiting for mutual interest</p>
            </div>
            <div className="text-center">
              <div className="text-4xl text-red-600 mb-4">🎯</div>
              <h4 className="text-lg font-semibold text-gray-800 mb-2">Advanced Matching</h4>
              <p className="text-gray-600">Use detailed filters to find exactly what you're looking for</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Success Stories Component
export const SuccessStories = () => {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStories = async () => {
      try {
        const response = await axios.get('/success-stories');
        setStories(response.data.stories);
      } catch (err) {
        console.error('Failed to fetch stories:', err);
        // Fallback to default stories
        setStories([
          {
            _id: "1",
            names: "Rahul & Priya",
            location: "Mumbai",
            story: "We met through BharatMatrimony in 2023 and instantly connected over our shared love for travel and books. Today, we're happily married and grateful to have found our soulmate through this platform.",
            weddingDate: "February 2024",
            image: "https://images.unsplash.com/photo-1532224589403-0e70ee166b49"
          },
          {
            _id: "2",
            names: "Anjali & Vikram",
            location: "Delhi",
            story: "After years of unsuccessful matches, we both had given up hope. But BharatMatrimony brought us together at the perfect time. Our families love each other, and we couldn't be happier!",
            weddingDate: "March 2024",
            image: "https://images.unsplash.com/photo-1719857646787-38c9c5f79312"
          },
          {
            _id: "3",
            names: "Deepak & Meera",
            location: "Bangalore",
            story: "What started as compatible profiles turned into deep friendship and eventually love. We're proof that BharatMatrimony's matching algorithm really works!",
            weddingDate: "January 2024",
            image: "https://images.pexels.com/photos/2174662/pexels-photo-2174662.jpeg"
          },
          {
            _id: "4",
            names: "Arjun & Kavya",
            location: "Chennai",
            story: "Despite living in different cities, we found each other through BharatMatrimony. Long distance wasn't easy, but our connection was so strong that nothing could keep us apart.",
            weddingDate: "April 2024",
            image: "https://images.pexels.com/photos/2055236/pexels-photo-2055236.jpeg"
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchStories();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-red-50 py-12 px-4 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-red-600"></div>
          <p className="mt-4 text-gray-600">Loading success stories...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-red-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Success Stories</h1>
          <p className="text-xl text-gray-600">Real couples, real love stories made possible by BharatMatrimony</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {stories.map(story => (
            <div key={story._id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition duration-200">
              <div className="md:flex">
                <div className="md:w-1/3">
                  <img
                    src={story.image}
                    alt={story.names}
                    className="w-full h-64 md:h-full object-cover"
                  />
                </div>
                <div className="md:w-2/3 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-semibold text-gray-800">{story.names}</h3>
                    <span className="text-sm text-gray-500">{story.location}</span>
                  </div>
                  
                  <p className="text-gray-600 mb-4 leading-relaxed">{story.story}</p>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-red-600">Married: {story.weddingDate}</span>
                    <div className="text-red-500">❤️</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <div className="bg-white rounded-lg shadow-lg p-8 max-w-2xl mx-auto">
            <h3 className="text-2xl font-semibold text-gray-800 mb-4">Your Story Could be Next!</h3>
            <p className="text-gray-600 mb-6">
              Join thousands of happy couples who found their perfect match through BharatMatrimony. 
              Start your journey to find your soulmate today.
            </p>
            <button className="bg-red-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-red-700 transition duration-200">
              Start Your Journey
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// User Profile Component
export const UserProfile = ({ user, setUser }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [profileData, setProfileData] = useState({});
  const [editData, setEditData] = useState({});

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axios.get('/profile/me');
        setProfileData(response.data);
        setEditData(response.data);
      } catch (err) {
        setError('Failed to load profile');
      }
    };

    fetchProfile();
  }, []);

  const handleSave = async () => {
    setLoading(true);
    setError('');
    
    try {
      await axios.put('/profile/me', editData);
      setProfileData(editData);
      setUser({...user, ...editData});
      setIsEditing(false);
      alert('Profile updated successfully!');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post('/profile/upload-image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      const updatedProfile = {...profileData, profileImage: response.data.imageUrl};
      setProfileData(updatedProfile);
      setEditData(updatedProfile);
      alert('Profile image updated successfully!');
    } catch (err) {
      alert('Image upload failed');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-red-600 to-pink-600 p-8 text-white">
            <div className="flex items-center space-x-6">
              <div className="relative">
                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center overflow-hidden">
                  {profileData.profileImage ? (
                    <img 
                      src={profileData.profileImage} 
                      alt="Profile" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-3xl text-red-600">
                      {profileData.firstName ? profileData.firstName[0] : 'U'}
                    </span>
                  )}
                </div>
                <label className="absolute bottom-0 right-0 bg-red-600 text-white p-1 rounded-full cursor-pointer hover:bg-red-700">
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  📷
                </label>
              </div>
              <div>
                <h1 className="text-3xl font-bold">{profileData.firstName} {profileData.lastName}</h1>
                <p className="text-red-100">{profileData.email}</p>
                {profileData.isPremium && (
                  <span className="bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full text-sm font-semibold mt-2 inline-block">
                    PREMIUM MEMBER
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="p-8">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-semibold text-gray-800">Profile Information</h2>
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition duration-200"
              >
                {isEditing ? 'Cancel' : 'Edit Profile'}
              </button>
            </div>

            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                {error}
              </div>
            )}

            {isEditing ? (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      value={editData.firstName || ''}
                      onChange={(e) => setEditData({...editData, firstName: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      value={editData.lastName || ''}
                      onChange={(e) => setEditData({...editData, lastName: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Height</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      value={editData.height || ''}
                      onChange={(e) => setEditData({...editData, height: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Occupation</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      value={editData.occupation || ''}
                      onChange={(e) => setEditData({...editData, occupation: e.target.value})}
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">About Me</label>
                  <textarea
                    rows="4"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                    value={editData.aboutMe || ''}
                    onChange={(e) => setEditData({...editData, aboutMe: e.target.value})}
                  ></textarea>
                </div>

                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 transition duration-200 disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-gray-700">Age</h4>
                    <p className="text-gray-900">{profileData.age || 'Not specified'}</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-700">Height</h4>
                    <p className="text-gray-900">{profileData.height || 'Not specified'}</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-700">Religion</h4>
                    <p className="text-gray-900">{profileData.religion || 'Not specified'}</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-700">Caste</h4>
                    <p className="text-gray-900">{profileData.caste || 'Not specified'}</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-700">Occupation</h4>
                    <p className="text-gray-900">{profileData.occupation || 'Not specified'}</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-700">Education</h4>
                    <p className="text-gray-900">{profileData.education || 'Not specified'}</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-700">Location</h4>
                    <p className="text-gray-900">{profileData.location || 'Not specified'}</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-700">Mobile</h4>
                    <p className="text-gray-900">{profileData.mobile || 'Not specified'}</p>
                  </div>
                </div>
                
                {profileData.aboutMe && (
                  <div>
                    <h4 className="font-medium text-gray-700 mb-2">About Me</h4>
                    <p className="text-gray-900">{profileData.aboutMe}</p>
                  </div>
                )}

                {profileData.partnerExpectations && (
                  <div>
                    <h4 className="font-medium text-gray-700 mb-2">Partner Expectations</h4>
                    <p className="text-gray-900">{profileData.partnerExpectations}</p>
                  </div>
                )}

                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="font-medium text-gray-700 mb-4">Profile Statistics</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-600">{profileData.profileViews || 0}</div>
                      <div className="text-sm text-gray-600">Profile Views</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">{profileData.interestsSent || 0}</div>
                      <div className="text-sm text-gray-600">Interests Sent</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">{profileData.interestsReceived || 0}</div>
                      <div className="text-sm text-gray-600">Interests Received</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Footer Component
export const Footer = () => {
  return (
    <footer className="bg-gray-800 text-white py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="text-2xl font-bold text-red-500 mb-4">❤️ BharatMatrimony</div>
            <p className="text-gray-300 mb-4">
              India's most trusted matrimony service helping millions find their perfect life partner.
            </p>
            <div className="flex space-x-4">
              <button className="text-gray-300 hover:text-white">📘</button>
              <button className="text-gray-300 hover:text-white">🐦</button>
              <button className="text-gray-300 hover:text-white">📷</button>
              <button className="text-gray-300 hover:text-white">📺</button>
            </div>
          </div>
          
          <div>
            <h4 className="text-lg font-semibold mb-4">Services</h4>
            <ul className="space-y-2 text-gray-300">
              <li className="hover:text-white cursor-pointer">Profile Creation</li>
              <li className="hover:text-white cursor-pointer">Matchmaking</li>
              <li className="hover:text-white cursor-pointer">Premium Membership</li>
              <li className="hover:text-white cursor-pointer">Wedding Services</li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-lg font-semibold mb-4">Support</h4>
            <ul className="space-y-2 text-gray-300">
              <li className="hover:text-white cursor-pointer">Help Center</li>
              <li className="hover:text-white cursor-pointer">Safety Tips</li>
              <li className="hover:text-white cursor-pointer">Success Stories</li>
              <li className="hover:text-white cursor-pointer">Contact Us</li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-lg font-semibold mb-4">Contact Info</h4>
            <ul className="space-y-2 text-gray-300">
              <li>📞 1800-123-4567</li>
              <li>✉️ info@bharatmatrimony.com</li>
              <li>📍 Mumbai, Maharashtra, India</li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-300">
          <p>&copy; 2024 BharatMatrimony. All rights reserved. | Privacy Policy | Terms of Service</p>
        </div>
      </div>
    </footer>
  );
};