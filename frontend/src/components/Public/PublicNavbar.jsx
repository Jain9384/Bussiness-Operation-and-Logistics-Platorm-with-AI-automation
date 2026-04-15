import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, LogIn } from 'lucide-react';

export default function PublicNavbar() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const location = useLocation();

    const navLinks = [
        { name: 'Home', path: '/' },
        { name: 'Products', path: '/products' },
        { name: 'Projects', path: '/projects' },
        { name: 'Catalog', path: '/catalog' },
        { name: 'Offers', path: '/offers' },
        { name: 'About', path: '/about' },
    ];

    const isActive = (path) => {
        if (path === '/') {
            return location.pathname === '/';
        }
        return location.pathname.startsWith(path);
    };

    return (
        <nav className="public-navbar">
            <div className="public-container">
                <div className="flex items-center justify-between h-16">
                    {/* Logo & Brand Name */}
                    <Link to="/" className="flex items-center group">
                        <img 
                            src="/logo.png" 
                            alt="Thangam Agency" 
                            className="h-10 sm:h-[50px] w-auto object-contain transition-transform group-hover:scale-105 flex-shrink-0" 
                        />
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden lg:flex items-center gap-1">
                        {navLinks.map((link) => (
                            <Link
                                key={link.path}
                                to={link.path}
                                className={`public-nav-link ${isActive(link.path) ? 'public-nav-link-active' : ''
                                    }`}
                            >
                                {link.name}
                            </Link>
                        ))}
                    </div>

                    {/* Desktop CTAs */}
                    <div className="hidden lg:flex items-center gap-3">
                        <Link
                            to="/login"
                            className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold rounded-xl transition-all hover:scale-105"
                            style={{
                                background: '#1D4ED8',
                                color: 'white',
                                boxShadow: '0 4px 12px rgba(29, 78, 216, 0.25)'
                            }}
                        >
                            <LogIn className="w-4 h-4" />
                            Dashboard Login
                        </Link>
                        <Link
                            to="/products"
                            className="px-5 py-2.5 text-sm font-bold rounded-xl transition-all hover:scale-105"
                            style={{
                                background: '#3B82F6',
                                color: 'white',
                                boxShadow: '0 4px 12px rgba(249, 115, 22, 0.25)'
                            }}
                        >
                            Request Quote
                        </Link>
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="lg:hidden p-2 text-gray-600 hover:text-gray-900"
                    >
                        {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>

                {/* Mobile Menu */}
                {mobileMenuOpen && (
                    <div className="lg:hidden py-4 border-t border-gray-200">
                        <div className="flex flex-col gap-2">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.path}
                                    to={link.path}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${isActive(link.path)
                                        ? 'bg-blue-50 text-blue-600'
                                        : 'text-gray-700 hover:bg-gray-50'
                                        }`}
                                >
                                    {link.name}
                                </Link>
                            ))}
                            <div className="mt-4 px-4 flex flex-col gap-2">
                                <Link
                                    to="/login"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
                                >
                                    <LogIn className="w-4 h-4" />
                                    Dashboard Login
                                </Link>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
}
