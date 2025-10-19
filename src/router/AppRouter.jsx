import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Home from '../pages/Home';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Dashboard from '../pages/Dashboard';
import CreatePitch from '../pages/CreatePitch';
import GeneratedPitch from '../pages/GeneratedPitch'; 
import ProtectedRoute from '../components/auth/ProtectedRoute';
import Profile from '../pages/Profile';

const AppRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="create-pitch" element={
            <ProtectedRoute>
              <CreatePitch />
            </ProtectedRoute>
          } />

          <Route path="profile" element={
  <ProtectedRoute>
    <Profile />
  </ProtectedRoute>
} />
          <Route path="pitch/:id" element={
            <ProtectedRoute>
              <GeneratedPitch />
            </ProtectedRoute>
          } />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;