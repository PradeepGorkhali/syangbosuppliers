import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { NotificationProvider } from './context/NotificationContext';

import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';
import ScrollToTop from './components/ScrollToTop';

import Home from './pages/public/Home';
import Products from './pages/public/Products';
import ProductDetails from './pages/public/ProductDetails';
import TrackOrderService from './pages/public/TrackOrderService';
import Services from './pages/public/Services';
import MechanicalServiceRequest from './pages/public/MechanicalServiceRequest';
import MaintenanceRequest from './pages/public/MaintenanceRequest';
import AboutUs from './pages/public/AboutUs';
import ClientOrganizations from './pages/public/ClientOrganizations';
import ContactUs from './pages/public/ContactUs';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import Cart from './pages/public/Cart';
import Checkout from './pages/public/Checkout';

import CustomerDashboard from './pages/customer/CustomerDashboard';
import TechnicianDashboard from './pages/technician/TechnicianDashboard';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminOrders from './pages/admin/AdminOrders';
import AdminServiceRequests from './pages/admin/AdminServiceRequests';
import AdminMaintenanceRequests from './pages/admin/AdminMaintenanceRequests';
import AdminProducts from './pages/admin/AdminProducts';
import AdminCatalogServices from './pages/admin/AdminCatalogServices';
import AdminHeroSection from './pages/admin/AdminHeroSection';
import AdminReviews from './pages/admin/AdminReviews';
import AdminContact from './pages/admin/AdminContact';
import AdminUsers from './pages/admin/AdminUsers';

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <NotificationProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              {/* Public Routes */}
              <Route element={<MainLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/products" element={<Products />} />
                <Route path="/products/:id" element={<ProductDetails />} />
                <Route path="/track" element={<TrackOrderService />} />
                <Route path="/services" element={<Services />} />
                <Route path="/mechanical-service" element={<MechanicalServiceRequest />} />
                <Route path="/maintenance-request" element={<MaintenanceRequest />} />
                <Route path="/about" element={<AboutUs />} />
                <Route path="/clients" element={<ClientOrganizations />} />
                <Route path="/contact" element={<ContactUs />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
              </Route>

              {/* Customer Protected Routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/customer/dashboard" element={<CustomerDashboard />} />
              </Route>

              {/* Technician Dedicated Dashboard */}
              <Route element={<ProtectedRoute technicianOnly={true} />}>
                <Route path="/technician" element={<TechnicianDashboard />} />
              </Route>

              {/* Staff & Admin Protected Routes */}
              <Route element={<ProtectedRoute staffOnly={true} />}>
                <Route element={<AdminLayout />}>
                  <Route path="/admin" element={<AdminDashboard />} />
                  <Route path="/admin/orders" element={<AdminOrders />} />
                  <Route path="/admin/services" element={<AdminServiceRequests />} />
                  <Route path="/admin/maintenance" element={<AdminMaintenanceRequests />} />
                  <Route path="/admin/products" element={<AdminProducts />} />
                  <Route path="/admin/catalog-services" element={<AdminCatalogServices />} />
                  <Route path="/admin/hero" element={<AdminHeroSection />} />
                  <Route path="/admin/reviews" element={<AdminReviews />} />
                  <Route path="/admin/contact" element={<AdminContact />} />
                  <Route element={<ProtectedRoute adminOnly={true} />}>
                    <Route path="/admin/users" element={<AdminUsers />} />
                  </Route>
                </Route>
              </Route>
            </Routes>
          </BrowserRouter>
        </NotificationProvider>
      </CartProvider>
    </AuthProvider>
  );
}
