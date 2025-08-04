import React, { useState } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import {
  Navigation,
  HeroSection,
  Login,
  ProfileRegistration,
  SearchProfiles,
  PremiumMembership,
  SuccessStories,
  UserProfile,
  Footer
} from "./Components";

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState({
    firstName: '',
    lastName: '',
    email: '',
    isPremium: false
  });

  const renderCurrentPage = () => {
    switch(currentPage) {
      case 'login':
        return <Login setCurrentPage={setCurrentPage} setIsLoggedIn={setIsLoggedIn} setUser={setUser} />;
      case 'register':
        return <ProfileRegistration setCurrentPage={setCurrentPage} setIsLoggedIn={setIsLoggedIn} setUser={setUser} />;
      case 'search':
        return <SearchProfiles user={user} />;
      case 'premium':
        return <PremiumMembership user={user} setUser={setUser} />;
      case 'success-stories':
        return <SuccessStories />;
      case 'profile':
        return <UserProfile user={user} setUser={setUser} />;
      case 'home':
      default:
        return (
          <>
            <HeroSection setCurrentPage={setCurrentPage} />
            <Footer />
          </>
        );
    }
  };

  return (
    <div className="App">
      <BrowserRouter>
        <Navigation 
          currentPage={currentPage} 
          setCurrentPage={setCurrentPage}
          isLoggedIn={isLoggedIn}
          setIsLoggedIn={setIsLoggedIn}
          user={user}
        />
        <Routes>
          <Route path="*" element={renderCurrentPage()} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;