import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Phone, Mail, MapPin } from "lucide-react";
import logoAngels from "../assets/logoAngels.jpg"; // Import your logo
import {
  SCHOOL_EMAIL,
  SCHOOL_PHONE,
  SCHOOL_PHONE_LINK,
} from "../lib/schoolContact";

interface SchoolLogoProps {
  festive: boolean;
  animated?: boolean;
}

const SchoolLogo: React.FC<SchoolLogoProps> = ({
  festive,
  animated = false,
}) => (
  <span
    className={`relative inline-flex h-12 w-12 flex-shrink-0 ${
      animated ? "logo-slide" : ""
    }`}
  >
    <img
      src={logoAngels}
      alt="School Logo"
      className="h-full w-full rounded-full object-cover shadow-md"
    />
    {festive && (
      <svg
        aria-hidden="true"
        viewBox="0 0 36 36"
        className="pointer-events-none absolute -right-1 -top-2 h-8 w-8 rotate-12 drop-shadow-sm"
      >
        <circle cx="27.5" cy="5.5" r="3.5" fill="#fff" stroke="#d1d5db" />
        <path
          d="M6 23C9 13 16 6.5 26 4.5c-2.5 6-3 11.5-1.5 16.5-5.5-1-11.5.5-15 5L6 23Z"
          fill="#dc2626"
          stroke="#991b1b"
          strokeLinejoin="round"
        />
        <path
          d="M6 22c3.5-3 7-3.5 10.5-2 3.5 1.5 7 2 10.5-.5l2 4c-4 3-8.5 3.5-13 1.5-3.5-1.5-6.5-.5-9 2L5 24l1-2Z"
          fill="#fff"
          stroke="#d1d5db"
          strokeLinejoin="round"
        />
      </svg>
    )}
  </span>
);

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showChristmasHat, setShowChristmasHat] = useState(() => {
    const today = new Date();
    return (
      today.getMonth() === 11 ||
      (today.getMonth() === 0 && today.getDate() <= 5)
    );
  });
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    if (!showChristmasHat) return;

    const now = new Date();
    const januarySixth = new Date(
      now.getFullYear() + (now.getMonth() === 11 ? 1 : 0),
      0,
      6,
    );
    const timeoutId = window.setTimeout(
      () => setShowChristmasHat(false),
      januarySixth.getTime() - now.getTime(),
    );

    return () => window.clearTimeout(timeoutId);
  }, [showChristmasHat]);

  const navigation = [
    { name: "Home", href: "/" },
    { name: "About", href: "/about" },
    { name: "Admissions", href: "/admissions" },
    { name: "Staff", href: "/staff" },
    { name: "Careers", href: "/careers" },
    { name: "Updates", href: "/updates" },
    { name: "Clubs", href: "/clubs" },
    { name: "Contact", href: "/contact" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="glass-panel sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <Link to="/" className="flex items-center space-x-3">
                <SchoolLogo festive={showChristmasHat} animated />
                <div>
                  <h1 className="text-xl font-bold text-gray-900">
                    Angels Complex Academy
                  </h1>
                  <p className="text-xs text-gray-500">
                    Education the best Asset
                  </p>
                </div>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-8">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    location.pathname === item.href
                      ? "text-blue-600 bg-blue-50"
                      : "text-gray-700 hover:text-blue-600 hover:bg-blue-50"
                  }`}
                >
                  {item.name}
                </Link>
              ))}
            </nav>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:text-blue-600 hover:bg-blue-50 focus:outline-none"
              >
                {isMenuOpen ? (
                  <X className="h-6 w-6" />
                ) : (
                  <Menu className="h-6 w-6" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="glass-panel md:hidden border-t">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                    location.pathname === item.href
                      ? "text-blue-600 bg-blue-50"
                      : "text-gray-700 hover:text-blue-600 hover:bg-blue-50"
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-3 mb-4">
                <SchoolLogo festive={showChristmasHat} />
                <div>
                  <h3 className="text-xl font-bold text-white">
                    Angels Complex Academy
                  </h3>
                  <p className="text-gray-400">Education the best Asset</p>
                </div>
              </div>
              <p className="text-gray-400 mb-4">
                Providing quality education from creche to junior high school,
                nurturing young minds for a brighter future.
              </p>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2">
                <li>
                  <Link
                    to="/about"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    About Us
                  </Link>
                </li>
                <li>
                  <Link
                    to="/admissions"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Admissions
                  </Link>
                </li>
                <li>
                  <Link
                    to="/staff"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Our Staff
                  </Link>
                </li>
                <li>
                  <Link
                    to="/clubs"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Clubs
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-4">Contact Info</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Phone className="h-4 w-4 text-blue-400" />
                  <a
                    className="text-gray-400 hover:text-white"
                    href={`tel:${SCHOOL_PHONE_LINK}`}
                  >
                    {SCHOOL_PHONE}
                  </a>
                </div>
                <div className="flex items-center space-x-2">
                  <Mail className="h-4 w-4 text-blue-400" />
                  <a
                    className="text-gray-400 hover:text-white"
                    href={`mailto:${SCHOOL_EMAIL}`}
                  >
                    {SCHOOL_EMAIL}
                  </a>
                </div>
                <div className="flex items-center space-x-2">
                  <MapPin className="h-4 w-4 text-blue-400" />
                  <span className="text-gray-400">
                    Sowutuom Chopbar, Accra, Greater Accra Region, Ghana
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center">
            <p className="text-gray-400">
              &copy; 2026 Angels Complex Academy. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
