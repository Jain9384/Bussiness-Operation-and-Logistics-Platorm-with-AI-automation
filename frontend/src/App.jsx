import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { PredictionProvider } from './contexts/PredictionContext';
import { RiskProvider } from './contexts/RiskContext';
import { NotificationProvider } from './contexts/NotificationContext';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import LoadingScreen from './components/Common/LoadingScreen';
import ToastContainer from './components/Common/ToastContainer';

// Auth Components
import Login from './components/Auth/Login';
import Layout from './components/Layout/Layout';
import Dashboard from './components/Dashboard/Dashboard';
import AuditLogsPage from './pages/AuditLogsPage/AuditLogsPage';

// Public Pages
const PublicLayout = lazy(() => import('./components/Public/PublicLayout'));
const HomePage = lazy(() => import('./pages/Public/HomePage'));
const ProductsPage = lazy(() => import('./pages/Public/ProductsPage'));
const ProjectsPage = lazy(() => import('./pages/Public/ProjectsPage'));
const CatalogPage = lazy(() => import('./pages/Public/CatalogPage'));
const OffersPage = lazy(() => import('./pages/Public/OffersPage'));
const AboutPage = lazy(() => import('./pages/Public/AboutPage'));
const ReviewsPage = lazy(() => import('./pages/Public/ReviewsPage'));

// Dashboard Pages
const EventList = lazy(() => import('./components/Events/EventList'));
const EmployeeList = lazy(() => import('./components/Employees/EmployeeList'));
const AlertsPage = lazy(() => import('./pages/AlertsPage/AlertsPage'));
const LogisticsDataPage = lazy(() => import('./pages/LogisticsDataPage'));
const InventoryPage = lazy(() => import('./pages/InventoryPage'));
const PredictionsPage = lazy(() => import('./pages/PredictionsPage/PredictionsPage'));
const SalesPredictionsPage = lazy(() => import('./pages/Predictions/SalesPredictionsPage'));
const RiskDashboard = lazy(() => import('./pages/RiskDashboard/RiskDashboard'));
const AnalyticsDashboard = lazy(() => import('./pages/AnalyticsDashboard/AnalyticsDashboard'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage/NotificationsPage'));
const OrdersPage = lazy(() => import('./pages/OrdersPage'));
const ProductRiskAnalysis = lazy(() => import('./pages/ProductRiskAnalysis/ProductRiskAnalysis'));
const ProductRiskDetail = lazy(() => import('./pages/ProductRiskAnalysis/ProductRiskDetail'));
const ComponentShowcase = lazy(() => import('./pages/ComponentShowcase'));
const VendorDashboard = lazy(() => import('./pages/VendorDashboard/VendorDashboard'));
const CustomerRegistryPage = lazy(() => import('./pages/CustomerRegistryPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const DriverProfilePage = lazy(() => import('./pages/DriverProfilePage'));
const CommandCenter = lazy(() => import('./pages/CommandCenter/CommandCenter'));
const AIAssistant = lazy(() => import('./pages/AIAssistant/AIAssistant'));

function App() {
    return (
        <Router>
            <AuthProvider>
                <PredictionProvider>
                    <RiskProvider>
                        <NotificationProvider>
                            <ToastContainer />
                            <Suspense fallback={<LoadingScreen />}>
                                <Routes>
                                    {/* Public Routes - No Authentication Required */}
                                    <Route path="/" element={<PublicLayout />}>
                                        <Route index element={<HomePage />} />
                                        <Route path="products" element={<ProductsPage />} />
                                        <Route path="projects" element={<ProjectsPage />} />
                                        <Route path="catalog" element={<CatalogPage />} />
                                        <Route path="offers" element={<OffersPage />} />
                                        <Route path="about" element={<AboutPage />} />
                                        <Route path="reviews" element={<ReviewsPage />} />
                                    </Route>

                                    {/* Login Route */}
                                    <Route path="/login" element={<Login />} />

                                    {/* Dashboard Routes - Authentication Required */}
                                    <Route path="/dashboard" element={
                                        <ProtectedRoute roles={['admin', 'manager', 'operator', 'viewer']}>
                                            <Layout />
                                        </ProtectedRoute>
                                    }>
                                        {/* Dashboard - accessible to all authenticated users */}
                                        <Route index element={<Dashboard />} />
                                        <Route path="events" element={<EventList />} />
                                        <Route path="notifications" element={<NotificationsPage />} />

                                        {/* Operator, Manager & Admin Routes */}
                                        <Route path="command-center" element={<CommandCenter />} />
                                        <Route path="inventory" element={<InventoryPage />} />
                                        <Route path="orders" element={<OrdersPage />} />
                                        <Route path="alerts" element={<AlertsPage />} />
                                        <Route path="logistics-data" element={<LogisticsDataPage />} />

                                        {/* Manager & Admin Routes */}
                                        <Route path="analytics" element={<AnalyticsDashboard />} />
                                        <Route path="risks" element={<RiskDashboard />} />
                                        <Route path="ai-assistant" element={<AIAssistant />} />
                                        <Route path="products/risk-analysis" element={<ProductRiskAnalysis />} />
                                        <Route path="products/risk-analysis/:id" element={<ProductRiskDetail />} />
                                        <Route path="predictions" element={<PredictionsPage />} />
                                        <Route path="predictions/sales" element={<SalesPredictionsPage />} />

                                        {/* Admin Only Routes */}
                                        <Route path="audit-logs" element={<AuditLogsPage />} />
                                        <Route path="employees" element={<EmployeeList />} />
                                        <Route path="drivers/:id" element={<DriverProfilePage />} />
                                        <Route path="customers" element={<CustomerRegistryPage />} />
                                        <Route path="settings" element={<SettingsPage />} />

                                        {/* Vendor Routes */}
                                        <Route path="vendor" element={<VendorDashboard />} />

                                        <Route path="showcase" element={<ComponentShowcase />} />
                                    </Route>

                                    {/* Catch all - redirect to home */}
                                    <Route path="*" element={<Navigate to="/" replace />} />
                                </Routes>
                            </Suspense>
                        </NotificationProvider>
                    </RiskProvider>
                </PredictionProvider>
            </AuthProvider>
        </Router>
    );
}

export default App;
