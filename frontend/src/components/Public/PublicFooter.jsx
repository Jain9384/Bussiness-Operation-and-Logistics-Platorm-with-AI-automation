import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Facebook, Twitter, Linkedin, Instagram } from 'lucide-react';
import logoWhite from '../../assets/thangam-logo.png';

export default function PublicFooter() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="public-footer">
            <div className="public-container">
                {/* Main Footer Content */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
                    {/* Company Info */}
                    <div>
                        <div className="mb-4">
                            <img src={logoWhite} alt="Thangam Agency - Construction Materials" className="h-10 mb-3" />
                        </div>
                        <p className="text-sm text-gray-400 mb-4">
                            Thangam Agency - Your trusted partner for premium construction materials.
                            Quality, reliability, and excellence in every delivery.
                        </p>
                        <div className="flex gap-3">
                            <a href="#" className="w-8 h-8 bg-gray-800 rounded-md flex items-center justify-center text-gray-400 hover:bg-blue-600 hover:text-white transition-colors">
                                <Facebook className="w-4 h-4" />
                            </a>
                            <a href="#" className="w-8 h-8 bg-gray-800 rounded-md flex items-center justify-center text-gray-400 hover:bg-blue-600 hover:text-white transition-colors">
                                <Twitter className="w-4 h-4" />
                            </a>
                            <a href="#" className="w-8 h-8 bg-gray-800 rounded-md flex items-center justify-center text-gray-400 hover:bg-blue-600 hover:text-white transition-colors">
                                <Linkedin className="w-4 h-4" />
                            </a>
                            <a href="#" className="w-8 h-8 bg-gray-800 rounded-md flex items-center justify-center text-gray-400 hover:bg-blue-600 hover:text-white transition-colors">
                                <Instagram className="w-4 h-4" />
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="text-white font-semibold mb-4">Quick Links</h4>
                        <ul className="space-y-2">
                            <li><Link to="/" className="public-footer-link text-sm">Home</Link></li>
                            <li><Link to="/products" className="public-footer-link text-sm">Products</Link></li>
                            <li><Link to="/projects" className="public-footer-link text-sm">Projects</Link></li>
                            <li><Link to="/catalog" className="public-footer-link text-sm">Catalog</Link></li>
                            <li><Link to="/offers" className="public-footer-link text-sm">Offers</Link></li>
                            <li><Link to="/about" className="public-footer-link text-sm">About Us</Link></li>
                        </ul>
                    </div>

                    {/* Services */}
                    <div>
                        <h4 className="text-white font-semibold mb-4">Our Services</h4>
                        <ul className="space-y-2 text-sm text-gray-400">
                            <li>Bulk Material Supply</li>
                            <li>End-to-End Logistics</li>
                            <li>Quality Assurance</li>
                            <li>Project Consultation</li>
                            <li>On-Time Delivery</li>
                            <li>24/7 Support</li>
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div>
                        <h4 className="text-white font-semibold mb-4">Contact Us</h4>
                        <ul className="space-y-3">
                            <li className="flex items-start gap-3 text-sm text-gray-400">
                                <MapPin className="w-5 h-5 text-[#1D4ED8] flex-shrink-0 mt-0.5" />
                                <span>123 Industrial Avenue, Construction District, Mumbai 400001</span>
                            </li>
                            <li className="flex items-center gap-3 text-sm text-gray-400">
                                <Phone className="w-5 h-5 text-[#1D4ED8] flex-shrink-0" />
                                <span>+91 1800 123 4567</span>
                            </li>
                            <li className="flex items-center gap-3 text-sm text-gray-400">
                                <Mail className="w-5 h-5 text-[#1D4ED8] flex-shrink-0" />
                                <span>support@thangamagency.com</span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="border-t border-gray-800 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-sm text-gray-500">
                        &copy; {currentYear} Thangam Agency. All rights reserved.
                    </p>
                    <div className="flex gap-6 text-sm">
                        <a href="#" className="public-footer-link">Privacy Policy</a>
                        <a href="#" className="public-footer-link">Terms of Service</a>
                        <a href="#" className="public-footer-link">Cookie Policy</a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
