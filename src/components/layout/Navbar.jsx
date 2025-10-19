import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../../firebase/config";
import { logout } from "../../store/slices/authSlice";
import "./Navbar.css";

const Navbar = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      dispatch(logout());
      navigate("/");
      setIsMobileMenuOpen(false);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  // Check if link is active
  const isActiveLink = (path) => {
    return location.pathname === path;
  };

  
  const getUserInitials = () => {
    if (!user?.displayName) return 'U';
    return user.displayName
      .split(' ')
      .map(name => name[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo/Brand */}
        <Link to="/" className="navbar-brand" onClick={closeMobileMenu}>
          <h2>PitchCraft</h2>
          <span>AI Startup Partner</span>
        </Link>

        {/* Mobile Menu Toggle */}
        <button 
          className={`navbar-toggle ${isMobileMenuOpen ? 'active' : ''}`}
          onClick={toggleMobileMenu}
          aria-label="Toggle navigation menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        {/* Navigation Menu */}
        <div className={`navbar-menu ${isMobileMenuOpen ? 'active' : ''}`}>
          {user ? (
            <>
             
              

              {/* Navigation Links */}
              <Link 
                to="/dashboard" 
                className={`nav-link ${isActiveLink('/dashboard') ? 'active' : ''}`}
                onClick={closeMobileMenu}
              >
                <span className="nav-icon">📊</span>
                Dashboard
              </Link>
              
              <Link 
                to="/create-pitch" 
                className={`nav-link ${isActiveLink('/create-pitch') ? 'active' : ''}`}
                onClick={closeMobileMenu}
              >
                <span className="nav-icon">🚀</span>
                Create Pitch
              </Link>
              
              <Link 
                to="/profile" 
                className={`nav-link ${isActiveLink('/profile') ? 'active' : ''}`}
                onClick={closeMobileMenu}
              >
                <span className="nav-icon">👤</span>
                Profile
              </Link>

               {user && (
          <div className="navbar-user-desktop">
            <div className="user-avatar">
              {getUserInitials()}
            </div>
            <div className="user-info">
              <div className="user-name">
                {user.displayName || 'User'}
              </div>
            </div>
          </div>
        )}

              {/* Logout Button */}
              <button 
                onClick={handleLogout} 
                className="logout-btn"
                aria-label="Logout"
              >
                <span className="nav-icon">🚪</span>
                Logout
              </button>
            </>
          ) : (
            <>
              {/* Guest Navigation */}
              <Link 
                to="/login" 
                className={`nav-link ${isActiveLink('/login') ? 'active' : ''}`}
                onClick={closeMobileMenu}
              >
                <span className="nav-icon">🔑</span>
                Login
              </Link>
              
              <Link 
                to="/register" 
                className="nav-link register-btn"
                onClick={closeMobileMenu}
              >
                <span className="nav-icon">⭐</span>
                Get Started Free
              </Link>
            </>
          )}
        </div>

        {/* User Info - Show on desktop */}
       
      </div>
    </nav>
  );
};

export default Navbar;