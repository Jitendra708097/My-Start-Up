import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { store } from './redux/store';
import { Toaster } from 'react-hot-toast';

import ErrorBoundary from './utils/ErrorBoundary';
import Header from './components/Header';
import Login from './pages/Login';
import AuthSuccess from './pages/AuthSuccess';
import Home from './pages/Home';
import ShopMenu from './pages/ShopMenu';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import ShopDashboard from './pages/ShopDashboard';
import Inventory from './pages/Inventory';
import AdminDashboard from './pages/admin/AdminDashboard';
import DriverDashboard from './pages/DriverDashboard';
import Profile from './pages/Profile';
import MyOrders from './pages/MyOrders';
import TrackOrder from './pages/TrackOrder';
import { checkAuth } from './redux/slices/authSlice';
import { useEffect } from 'react';
import AddressForm from './pages/AddressForm';
import StaffLoginPage from './pages/StaffLogin';
import ResetPasswordPage from './components/Reset-password';
import logger from './utils/logger';
import Footer from './components/Footer/Footer';
import About from './components/Footer/About';
import Contact from './components/Footer/Contact';
import Faq from './components/Footer/Faq';
import Terms from './components/Footer/Terms';
import Privacy from './components/Footer/Privacy';
import UpdateAddress from './components/Address/updateAddress';



function App() {
  const dispatch = useDispatch(); 
  const authState = useSelector(state => state.auth);

  useEffect(() => {
    // Only check auth if not already checked and not in progress
    if (!authState.loading && !authState.isAuthenticate && authState.error === null) {
      try {
        dispatch(checkAuth());
      } catch (error) {
        // Error handling already in Redux
      }
    }
  }, []); // Empty dependency array - run only once on mount

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50">
        <Toaster position="bottom-center" />
        <Header />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path='/staff-login' element={<StaffLoginPage />} />
          <Route path="/auth-success" element={<AuthSuccess />} />
          <Route path="/" element={<Home />} />
          <Route path="/shop/:slug" element={<ShopMenu />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order/:id" element={<OrderSuccess />} />
          <Route path="/order-success/:id" element={<OrderSuccess />} />
          <Route path="/shop/dashboard" element={<ShopDashboard />} />
          <Route path="/shop/inventory" element={<Inventory />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/driver/dashboard" element={<DriverDashboard />} />
          <Route path='/address' element={<AddressForm />} />
          <Route path='/profile' element={<Profile />} />
          <Route path='/my-orders' element={<MyOrders />} />
          <Route path='/track/:id' element={<TrackOrder />} />
          <Route path='/reset-password/:token/:userId?' element={<ResetPasswordPage />} />
          <Route path="/address/edit/:id" element={<UpdateAddress />} />

          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
        </Routes>
      </div>
    </ErrorBoundary>
  );
}

export default App;