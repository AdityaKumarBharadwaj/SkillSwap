/**
 * @file App.jsx
 * @description The root component of the SkillSwap application.
 * It sets up the global providers (AuthContext), routing configuration,
 * and the main application layout structure.
 * @module App
 */

import React from 'react';
import { AuthProvider } from './context/AuthContext';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Component Imports
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import AddSkill from './pages/AddSkill';
import Profile from './pages/Profile';
import Chatbot from './components/Chatbot';
import heroBgImage from './assets/hero_bg_image.png';

/**
 * App Component
 * * Serves as the entry point for the component tree.
 * - Wraps the application in `AuthProvider` to provide global user state.
 * - Wraps the application in `Router` to enable client-side navigation.
 * - Defines the main layout (Navbar + Page Content) and route definitions.
 * * @returns {JSX.Element} The complete application tree.
 */

const App = () => {
  return (
    <div>
      {/* AuthProvider: Provides 'user', 'login', 'register', 'logout' 
        to all child components via React Context.
      */}
      <AuthProvider>
        <Router>
          {/* Main Layout Container: Ensures full height and consistent dark background */}
          <div 
            className="min-h-screen font-sans relative bg-[#0B0C0E] text-zinc-100"
            style={{ 
              backgroundImage: `url(${heroBgImage})`, 
              backgroundSize: 'cover', 
              backgroundPosition: 'center', 
              backgroundAttachment: 'fixed' 
            }}
          >
            {/* Deep charcoal scrim for clean contrast */}
            <div className="absolute inset-0 bg-[#0B0C0E]/92 z-0 pointer-events-none"></div>
            
            <div className="relative z-10">
              <Toaster
                position="top-right"
                toastOptions={{
                  style: {
                    background: '#18181b',
                    color: '#f4f4f5',
                    border: '1px solid #27272a',
                  },
                }}
              />
              
              {/* Navigation Bar: Persists across all pages */}
              <Navbar />
            
            {/* Route Definitions: Renders specific pages based on URL */}
            <Routes>
              {/* Public Routes */}
              <Route path='/' element={<Home />} />
              <Route path='/login' element={<Login />} />
              <Route path='/register' element={<Register />} />
              
              {/* Protected Routes (Logic handled inside pages or middleware) */}
              <Route path='/add-skill' element={<AddSkill />} />
              <Route path='/profile' element={<Profile />} />
            </Routes>
            </div>

            <Chatbot />
            
          </div>
        </Router>
      </AuthProvider>
    </div>
  );
};

export default App;