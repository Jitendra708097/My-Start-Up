import React from 'react';
import { Link } from 'react-router';
import { 
  FaFacebookF, FaTwitter, FaInstagram, FaLinkedinIn, 
  FaStore, FaMotorcycle, FaUserShield, FaEnvelope, FaPhoneAlt, FaMapMarkerAlt 
} from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300 py-12 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Grid Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          
          {/* 1. Brand & Socials */}
          <div>
            <h2 className="text-2xl font-bold text-white mb-4 tracking-wider">
              aPni<span className="text-pink-500">Dukaan</span>
            </h2>
            <p className="text-sm leading-relaxed mb-6 text-gray-400">
                Your Trusted Local, Now Digital.
              Delivering your neighborhood favorites to your doorstep in minutes. 
              Fresh, fast, and local.
            </p>
            <div className="flex space-x-4">
              <SocialIcon icon={<FaFacebookF />} />
              <SocialIcon icon={<FaTwitter />} />
              <SocialIcon icon={<FaInstagram />} />
              <SocialIcon icon={<FaLinkedinIn />} />
            </div>
          </div>

          {/* 2. Customer Links */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Customer Service</h3>
            <ul className="space-y-2 text-sm">
              <FooterLink to="/about">About Us</FooterLink>
              <FooterLink to="/contact">Contact Support</FooterLink>
              <FooterLink to="/terms">Terms & Conditions</FooterLink>
              <FooterLink to="/privacy">Privacy Policy</FooterLink>
              <FooterLink to="/faq">FAQs</FooterLink>
            </ul>
          </div>

          {/* 3. Partner Ecosystem (Specific Request) */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Partner Zone</h3>
            <div className="flex flex-col space-y-3">
              <PartnerButton 
                to="/staff-login" 
                icon={<FaStore />} 
                label="Shopkeeper Login" 
                desc="Manage your store & products"
              />
              <PartnerButton 
                to="/staff-login" 
                icon={<FaMotorcycle />} 
                label="Delivery Partner" 
                desc="Join our delivery fleet"
              />
              <PartnerButton 
                to="/staff-login" 
                icon={<FaUserShield />} 
                label="Admin Console" 
                desc="Internal management only"
                isSpecial={true}
              />
            </div>
          </div>

          {/* 4. Contact Info */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Contact Us</h3>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <FaMapMarkerAlt className="mt-1 text-green-500" />
                <span>HIRT UNIVERSITY, Morta <br />Ghaziabad, UP 201203</span>
              </li>
              <li className="flex items-center gap-3">
                <FaPhoneAlt className="text-green-500" />
                <span>+91 7080974123</span>
              </li>
              <li className="flex items-center gap-3">
                <FaEnvelope className="text-green-500" />
                <span>aPniDukaan4123@gmail.com</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Divider */}
        <div className="border-t border-gray-800 pt-8 mt-8 text-center md:text-left flex flex-col md:flex-row justify-between items-center text-sm text-gray-500">
          <p>&copy; {new Date().getFullYear()} aPniDukaan. All rights reserved.</p>
          <div className="mt-4 md:mt-0">
             <span className="cursor-pointer hover:text-white transition">English (IN)</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

/* --- Helper Components for clean code --- */

const FooterLink = ({ to, children }) => (
  <li>
    <Link 
      to={to} 
      className="hover:text-green-400 transition-colors duration-200 block py-1"
    >
      {children}
    </Link>
  </li>
);

const SocialIcon = ({ icon }) => (
  <a 
    href="#" 
    className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center hover:bg-green-500 hover:text-white transition-all duration-300"
  >
    {icon}
  </a>
);

// Custom Button for Partners to make them distinct
const PartnerButton = ({ to, icon, label, desc, isSpecial }) => (
  <Link 
    to={to} 
    className={`group flex items-center gap-3 p-3 rounded-lg border transition-all duration-300
      ${isSpecial 
        ? 'border-gray-700 bg-gray-800 hover:border-red-500/50 hover:bg-gray-700' // Admin styling
        : 'border-gray-700 bg-transparent hover:border-green-500 hover:bg-gray-800' // Standard styling
      }
    `}
  >
    <div className={`text-lg ${isSpecial ? 'text-red-400' : 'text-green-500'} group-hover:scale-110 transition-transform`}>
      {icon}
    </div>
    <div className="flex flex-col">
      <span className="font-bold text-gray-200 text-sm">{label}</span>
      <span className="text-xs text-gray-500 group-hover:text-gray-400">{desc}</span>
    </div>
  </Link>
);

export default Footer;