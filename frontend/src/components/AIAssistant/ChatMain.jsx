import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
    Send, AlertCircle, Lock, Globe, ChevronDown, Package, Truck, BarChart3,
    AlertTriangle, Factory, Users, Activity, ShieldAlert, Zap, RefreshCw,
    ChevronRight, TrendingUp, ShoppingCart, Plus, Minus, X, CheckCircle,
    MapPin, Search, Loader2, ChevronLeft
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import aiAssistantService from '../../services/aiAssistantService';
import { toast } from 'react-hot-toast';

const LANGUAGES = [
    { code: 'en', label: 'English', script: 'EN' },
    { code: 'ta', label: 'தமிழ்', script: 'த' },
    { code: 'ml', label: 'മലയാളം', script: 'മ' },
    { code: 'te', label: 'తెలుగు', script: 'తె' },
    { code: 'hi', label: 'हिन्दी', script: 'हि' },
    { code: 'kn', label: 'ಕನ್ನಡ', script: 'ಕ' },
];

const UI_LOCALIZATION = {
    en: { systemData: 'System Data', liveInsights: 'Live Insights', actions: 'Recommended Actions', report: 'Intelligence Report' },
    ta: { systemData: 'அமைப்பு தரவு', liveInsights: 'நேரடி நுண்ணறிவு', actions: 'பரிந்துரைக்கப்பட்ட நடவடிக்கைகள்', report: 'உளவுத்துறை அறிக்கை' },
    ml: { systemData: 'സിസ്റ്റം ഡാറ്റ', liveInsights: 'ലൈവ് സ്ഥിതിവിവരക്കണക്കുകൾ', actions: 'ശുപാർശ ചെയ്യുന്ന നടപടികൾ', report: 'ഇന്റലിജൻസ് റിപ്പോർട്ട്' },
    hi: { systemData: 'सिस्टम डेटा', liveInsights: 'लाइव विवरण', actions: 'अनुशंसित कार्रवाइयां', report: 'इंटेलिजेंस रिपोर्ट' },
    te: { systemData: 'సిస్టమ్ డేటా', liveInsights: 'లైవ్ అంతర్దృష్టులు', actions: 'సిఫార్సు చేయబడిన చర్యలు', report: 'ఇంటెలిజెన్స్ రిపోర్ట్' },
    kn: { systemData: 'ಸಿಸ್ಟಮ್ ಡೇಟಾ', liveInsights: 'ಲೈವ್ ಒಳನೋಟಗಳು', actions: 'ಶಿಫಾರಸು ಮಾಡಿದ ಕ್ರಮಗಳು', report: 'ಇಂಟೆಲಿಜೆನ್ಸ್ ವರದಿ' }
};

// ─── Intent Detection: Detect order creation intent locally ───────────────────
const ORDER_INTENT_PATTERNS = [
    /\bcreate\s+(?:an?\s+)?order\b/i,
    /\bplace\s+(?:an?\s+)?order\b/i,
    /\bnew\s+order\b/i,
    /\border\s+(?:products?|items?|goods?|materials?)\b/i,
    /\border\s+to\b/i,
    /\bsend\s+(?:order|items?|products?)\s+to\b/i,
    /\bi\s+want\s+to\s+order\b/i,
    /\bbook\s+(?:an?\s+)?order\b/i,
    /\binitiate\s+(?:an?\s+)?order\b/i,
];

function detectOrderIntent(text) {
    return ORDER_INTENT_PATTERNS.some((re) => re.test(text));
}

// Extract delivery location from the initial message if provided
function extractLocation(text) {
    const patterns = [
        /order\s+to\s+(.+?)(?:\.|$)/i,
        /send\s+(?:order\s+)?to\s+(.+?)(?:\.|$)/i,
        /deliver(?:y)?\s+to\s+(.+?)(?:\.|$)/i,
        /ship\s+to\s+(.+?)(?:\.|$)/i,
    ];
    for (const p of patterns) {
        const m = text.match(p);
        if (m && m[1]) return m[1].trim().replace(/['"]/g, '');
    }
    return '';
}

// ─── OrderCreationFlow: full conversational UI ────────────────────────────────
function OrderCreationFlow({ onComplete, onCancel }) {
    const STEPS = { PRODUCTS: 'products', LOCATION: 'location', CONFIRM: 'confirm', SUBMITTING: 'submitting', SUCCESS: 'success' };

    const [step, setStep] = useState(STEPS.PRODUCTS);
    const [products, setProducts] = useState([]);
    const [productsLoading, setProductsLoading] = useState(true);
    const [productSearch, setProductSearch] = useState('');
    const [selectedItems, setSelectedItems] = useState([]); // [{ product, quantity }]
    const [deliveryLocation, setDeliveryLocation] = useState('');
    const [customerName, setCustomerName] = useState('');
    const [customerEmail, setCustomerEmail] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [submitError, setSubmitError] = useState('');

    // Detect pre-filled location from parent initial message
    useEffect(() => {
        // Fetch live inventory
        setProductsLoading(true);
        aiAssistantService.getInventoryProducts()
            .then(data => setProducts(data || []))
            .catch(() => setProducts([]))
            .finally(() => setProductsLoading(false));
    }, []);

    // ── Helpers ────────────────────────────────────────────────────────────────
    const filteredProducts = products.filter(p =>
        (p.product_name || '').toLowerCase().includes(productSearch.toLowerCase()) ||
        (p.category || '').toLowerCase().includes(productSearch.toLowerCase())
    );

    const isItemSelected = (item) =>
        selectedItems.some(s => s.product.inventory_id === item.inventory_id);

    const getSelectedQty = (item) => {
        const s = selectedItems.find(s => s.product.inventory_id === item.inventory_id);
        return s ? s.quantity : 0;
    };

    const toggleProduct = (product) => {
        setSelectedItems(prev => {
            if (prev.some(s => s.product.inventory_id === product.inventory_id)) {
                return prev.filter(s => s.product.inventory_id !== product.inventory_id);
            }
            return [...prev, { product, quantity: 1 }];
        });
    };

    const adjustQty = (product, delta) => {
        setSelectedItems(prev => prev.map(s => {
            if (s.product.inventory_id !== product.inventory_id) return s;
            const newQty = Math.max(1, Math.min(s.product.available_quantity || 999, s.quantity + delta));
            return { ...s, quantity: newQty };
        }));
    };

    const totalAmount = selectedItems.reduce((sum, s) => {
        return sum + ((s.product.unit_price || 0) * s.quantity);
    }, 0);

    const handleSubmitOrder = async () => {
        setStep(STEPS.SUBMITTING);
        setSubmitError('');

        const orderItems = selectedItems.map(s => ({
            inventory_item_id: s.product.inventory_id,
            product_name: s.product.product_name,
            quantity: s.quantity,
            unit_price: parseFloat(s.product.unit_price || 0),
            sku: s.product.sku || 'N/A'
        }));

        const result = await aiAssistantService.createOrderViaAI({
            customer_name: customerName || 'AI Order',
            customer_email: customerEmail,
            customer_phone: customerPhone,
            delivery_location: deliveryLocation,
            items: orderItems
        });

        if (result.success) {
            setStep(STEPS.SUCCESS);
            setTimeout(() => onComplete(result.data), 2000);
        } else {
            setSubmitError(result.message || 'Order creation failed. Please try again.');
            setStep(STEPS.CONFIRM);
        }
    };

    // ── Render: Step — Product Selection ──────────────────────────────────────
    if (step === STEPS.PRODUCTS) {
        return (
            <div className="bg-[#111] border border-white/[0.07] rounded-2xl overflow-hidden shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.05] bg-gradient-to-r from-[#3B82F6]/10 to-transparent">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#3B82F6]/20 flex items-center justify-center">
                            <ShoppingCart size={16} className="text-[#3B82F6]" />
                        </div>
                        <div>
                            <div className="text-[13px] font-bold text-white">Select Products</div>
                            <div className="text-[11px] text-[#555]">Step 1 of 3 — Choose items for your order</div>
                        </div>
                    </div>
                    <button onClick={onCancel} className="p-1.5 text-[#555] hover:text-[#888] transition-colors rounded-lg">
                        <X size={16} />
                    </button>
                </div>

                {/* Search */}
                <div className="px-4 py-3 border-b border-white/[0.04]">
                    <div className="relative">
                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#444]" />
                        <input
                            type="text"
                            placeholder="Search products..."
                            value={productSearch}
                            onChange={e => setProductSearch(e.target.value)}
                            className="w-full bg-[#0A0A0A] border border-white/[0.05] rounded-lg pl-9 pr-4 py-2.5 text-[13px] text-white placeholder-[#444] outline-none focus:border-[#3B82F6]/30 transition-all"
                        />
                    </div>
                </div>

                {/* Product List */}
                <div className="max-h-[340px] overflow-y-auto custom-scrollbar">
                    {productsLoading ? (
                        <div className="flex items-center justify-center py-12 gap-3 text-[#555]">
                            <Loader2 size={18} className="animate-spin" />
                            <span className="text-[13px]">Loading inventory...</span>
                        </div>
                    ) : filteredProducts.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 text-[#444]">
                            <Package size={32} className="mb-3 opacity-50" />
                            <span className="text-[13px]">No products found</span>
                        </div>
                    ) : (
                        <div className="divide-y divide-white/[0.04]">
                            {filteredProducts.map((product) => {
                                const selected = isItemSelected(product);
                                const qty = getSelectedQty(product);
                                const outOfStock = !product.available_quantity || product.available_quantity <= 0;
                                return (
                                    <div
                                        key={product.inventory_id}
                                        className={`flex items-center gap-3 px-4 py-3 transition-all ${outOfStock ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer hover:bg-white/[0.02]'} ${selected ? 'bg-[#3B82F6]/[0.06]' : ''}`}
                                        onClick={() => !outOfStock && toggleProduct(product)}
                                    >
                                        {/* Checkbox */}
                                        <div className={`w-5 h-5 rounded flex items-center justify-center border-2 shrink-0 transition-all ${selected ? 'bg-[#3B82F6] border-[#3B82F6]' : 'border-[#333]'}`}>
                                            {selected && <CheckCircle size={12} className="text-black" />}
                                        </div>

                                        {/* Product Info */}
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[13px] font-semibold text-white truncate">{product.product_name}</div>
                                            <div className="flex items-center gap-2 mt-0.5">
                                                {product.category && (
                                                    <span className="text-[10px] text-[#555] bg-white/[0.04] px-2 py-0.5 rounded">{product.category}</span>
                                                )}
                                                <span className={`text-[10px] font-semibold ${outOfStock ? 'text-red-500' : product.available_quantity < 10 ? 'text-amber-500' : 'text-emerald-500'}`}>
                                                    {outOfStock ? 'Out of stock' : `Stock: ${product.available_quantity} ${product.unit || 'units'}`}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Price & Qty */}
                                        <div className="flex items-center gap-3 shrink-0">
                                            <span className="text-[13px] font-bold text-[#3B82F6]">
                                                ₹{parseFloat(product.unit_price || 0).toFixed(0)}
                                            </span>
                                            {selected && (
                                                <div
                                                    className="flex items-center gap-1.5 bg-[#1A1A1A] border border-white/[0.08] rounded-lg px-2 py-1"
                                                    onClick={e => e.stopPropagation()}
                                                >
                                                    <button
                                                        onClick={() => adjustQty(product, -1)}
                                                        className="w-5 h-5 flex items-center justify-center text-[#888] hover:text-white transition-colors"
                                                    >
                                                        <Minus size={12} />
                                                    </button>
                                                    <span className="text-[13px] font-bold text-white w-6 text-center">{qty}</span>
                                                    <button
                                                        onClick={() => adjustQty(product, 1)}
                                                        className="w-5 h-5 flex items-center justify-center text-[#888] hover:text-white transition-colors"
                                                        disabled={qty >= (product.available_quantity || 999)}
                                                    >
                                                        <Plus size={12} />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-4 py-4 border-t border-white/[0.05] flex items-center justify-between bg-[#0D0D0D]">
                    <div className="text-[12px] text-[#555]">
                        {selectedItems.length === 0
                            ? 'No products selected'
                            : `${selectedItems.length} product${selectedItems.length > 1 ? 's' : ''} selected`}
                    </div>
                    <button
                        disabled={selectedItems.length === 0}
                        onClick={() => setStep(STEPS.LOCATION)}
                        className="flex items-center gap-2 px-5 py-2.5 bg-[#3B82F6] text-black font-bold text-[13px] rounded-xl disabled:opacity-30 hover:bg-[#2563EB] transition-all shadow-lg"
                    >
                        Next: Location
                        <ChevronRight size={16} />
                    </button>
                </div>
            </div>
        );
    }

    // ── Render: Step — Delivery Location ─────────────────────────────────────
    if (step === STEPS.LOCATION) {
        return (
            <div className="bg-[#111] border border-white/[0.07] rounded-2xl overflow-hidden shadow-2xl">
                <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.05] bg-gradient-to-r from-[#3B82F6]/10 to-transparent">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#3B82F6]/20 flex items-center justify-center">
                            <MapPin size={16} className="text-[#3B82F6]" />
                        </div>
                        <div>
                            <div className="text-[13px] font-bold text-white">Delivery Details</div>
                            <div className="text-[11px] text-[#555]">Step 2 of 3 — Enter location & contact</div>
                        </div>
                    </div>
                    <button onClick={() => setStep(STEPS.PRODUCTS)} className="p-1.5 text-[#555] hover:text-[#888] transition-colors">
                        <ChevronLeft size={16} />
                    </button>
                </div>

                <div className="p-5 space-y-4">
                    <div>
                        <label className="block text-[11px] font-bold text-[#666] uppercase tracking-widest mb-2">Customer / Contact Name</label>
                        <input
                            type="text"
                            placeholder="e.g. Rajesh Kumar"
                            value={customerName}
                            onChange={e => setCustomerName(e.target.value)}
                            className="w-full bg-[#0A0A0A] border border-white/[0.05] rounded-xl px-4 py-3 text-[14px] text-white placeholder-[#333] outline-none focus:border-[#3B82F6]/30 transition-all"
                        />
                    </div>
                    <div className="flex gap-3">
                        <div className="flex-1">
                            <label className="block text-[11px] font-bold text-[#666] uppercase tracking-widest mb-2">Email Address</label>
                            <input
                                type="email"
                                placeholder="contact@example.com"
                                value={customerEmail}
                                onChange={e => setCustomerEmail(e.target.value)}
                                className="w-full bg-[#0A0A0A] border border-white/[0.05] rounded-xl px-4 py-3 text-[14px] text-white placeholder-[#333] outline-none focus:border-[#3B82F6]/30 transition-all"
                            />
                        </div>
                        <div className="flex-1">
                            <label className="block text-[11px] font-bold text-[#666] uppercase tracking-widest mb-2">Phone Number</label>
                            <input
                                type="tel"
                                placeholder="+91 9876543210"
                                value={customerPhone}
                                onChange={e => setCustomerPhone(e.target.value)}
                                className="w-full bg-[#0A0A0A] border border-white/[0.05] rounded-xl px-4 py-3 text-[14px] text-white placeholder-[#333] outline-none focus:border-[#3B82F6]/30 transition-all"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-[11px] font-bold text-[#666] uppercase tracking-widest mb-2">Delivery Location</label>
                        <div className="relative">
                            <MapPin size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#3B82F6]" />
                            <input
                                type="text"
                                placeholder="e.g. T Nagar, Chennai or BTM Layout, Bangalore"
                                value={deliveryLocation}
                                onChange={e => setDeliveryLocation(e.target.value)}
                                onKeyDown={e => { if (e.key === 'Enter' && deliveryLocation.trim().length >= 3) setStep(STEPS.CONFIRM); }}
                                className="w-full bg-[#0A0A0A] border border-white/[0.05] rounded-xl pl-10 pr-4 py-3 text-[14px] text-white placeholder-[#333] outline-none focus:border-[#3B82F6]/30 transition-all"
                                autoFocus
                            />
                        </div>
                        <p className="text-[11px] text-[#444] mt-1.5 ml-1">Enter the full delivery address including city</p>
                    </div>

                    {/* Quick location chips */}
                    <div>
                        <div className="text-[10px] text-[#444] uppercase tracking-widest mb-2">Quick Select</div>
                        <div className="flex flex-wrap gap-2">
                            {['Chennai', 'Bangalore', 'Mumbai', 'Delhi', 'Hyderabad', 'Coimbatore'].map(city => (
                                <button
                                    key={city}
                                    onClick={() => setDeliveryLocation(prev => prev ? `${prev}, ${city}` : city)}
                                    className="px-3 py-1.5 bg-[#1A1A1A] border border-white/[0.06] text-[12px] text-[#888] rounded-lg hover:text-white hover:border-[#3B82F6]/30 transition-all"
                                >
                                    {city}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="px-5 py-4 border-t border-white/[0.05] flex items-center justify-between bg-[#0D0D0D]">
                    <button onClick={() => setStep(STEPS.PRODUCTS)} className="text-[13px] text-[#555] hover:text-[#888] transition-colors">
                        ← Back
                    </button>
                    <button
                        disabled={deliveryLocation.trim().length < 3}
                        onClick={() => setStep(STEPS.CONFIRM)}
                        className="flex items-center gap-2 px-5 py-2.5 bg-[#3B82F6] text-black font-bold text-[13px] rounded-xl disabled:opacity-30 hover:bg-[#2563EB] transition-all shadow-lg"
                    >
                        Review Order
                        <ChevronRight size={16} />
                    </button>
                </div>
            </div>
        );
    }

    // ── Render: Step — Confirm Order ─────────────────────────────────────────
    if (step === STEPS.CONFIRM) {
        const subtotal = totalAmount;
        const tax = subtotal * 0.18;
        const grandTotal = subtotal + tax;

        return (
            <div className="bg-[#111] border border-white/[0.07] rounded-2xl overflow-hidden shadow-2xl">
                <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.05] bg-gradient-to-r from-emerald-500/10 to-transparent">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                            <CheckCircle size={16} className="text-emerald-400" />
                        </div>
                        <div>
                            <div className="text-[13px] font-bold text-white">Confirm Order</div>
                            <div className="text-[11px] text-[#555]">Step 3 of 3 — Review and place your order</div>
                        </div>
                    </div>
                    <button onClick={() => setStep(STEPS.LOCATION)} className="p-1.5 text-[#555] hover:text-[#888] transition-colors">
                        <ChevronLeft size={16} />
                    </button>
                </div>

                <div className="p-5 space-y-4">
                    {/* Delivery Info */}
                    <div className="bg-[#0A0A0A] border border-white/[0.05] rounded-xl p-4">
                        <div className="text-[10px] font-bold text-[#555] uppercase tracking-widest mb-2">Delivery Details</div>
                        <div className="flex items-center gap-2 text-[13px] text-white">
                            <MapPin size={14} className="text-[#3B82F6] shrink-0" />
                            <span>{deliveryLocation}</span>
                        </div>
                        {customerName && (
                            <div className="flex items-center gap-2 text-[13px] text-[#888] mt-1.5">
                                <Users size={14} className="text-[#555] shrink-0" />
                                <span>{customerName}</span>
                            </div>
                        )}
                    </div>

                    {/* Products */}
                    <div className="bg-[#0A0A0A] border border-white/[0.05] rounded-xl overflow-hidden">
                        <div className="px-4 py-3 border-b border-white/[0.04] text-[10px] font-bold text-[#555] uppercase tracking-widest">
                            Order Items
                        </div>
                        <div className="divide-y divide-white/[0.04]">
                            {selectedItems.map(({ product, quantity }) => (
                                <div key={product.inventory_id} className="flex items-center justify-between px-4 py-3">
                                    <div>
                                        <div className="text-[13px] font-semibold text-white">{product.product_name}</div>
                                        <div className="text-[11px] text-[#555] mt-0.5">
                                            {quantity} × ₹{parseFloat(product.unit_price || 0).toFixed(0)}
                                        </div>
                                    </div>
                                    <div className="font-bold text-[13px] text-[#3B82F6]">
                                        ₹{(parseFloat(product.unit_price || 0) * quantity).toFixed(0)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Totals */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between text-[13px] text-[#666]">
                            <span>Subtotal</span>
                            <span>₹{subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex items-center justify-between text-[13px] text-[#666]">
                            <span>GST (18%)</span>
                            <span>₹{tax.toFixed(2)}</span>
                        </div>
                        <div className="flex items-center justify-between text-[15px] font-bold text-white border-t border-white/[0.05] pt-2">
                            <span>Grand Total</span>
                            <span className="text-[#3B82F6]">₹{grandTotal.toFixed(2)}</span>
                        </div>
                    </div>

                    {/* Error */}
                    {submitError && (
                        <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-[12px] text-red-400">
                            <AlertTriangle size={14} className="shrink-0" />
                            {submitError}
                        </div>
                    )}
                </div>

                <div className="px-5 py-4 border-t border-white/[0.05] flex items-center justify-between bg-[#0D0D0D]">
                    <button onClick={onCancel} className="text-[13px] text-[#555] hover:text-red-400 transition-colors">
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmitOrder}
                        className="flex items-center gap-2 px-6 py-2.5 bg-emerald-500 text-black font-bold text-[13px] rounded-xl hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20"
                    >
                        <CheckCircle size={16} />
                        Confirm & Place Order
                    </button>
                </div>
            </div>
        );
    }

    // ── Render: Step — Submitting ─────────────────────────────────────────────
    if (step === STEPS.SUBMITTING) {
        return (
            <div className="bg-[#111] border border-white/[0.07] rounded-2xl p-8 flex flex-col items-center justify-center gap-4 shadow-2xl">
                <div className="w-14 h-14 rounded-2xl bg-[#3B82F6]/10 flex items-center justify-center">
                    <Loader2 size={28} className="text-[#3B82F6] animate-spin" />
                </div>
                <div className="text-center">
                    <div className="text-[15px] font-bold text-white mb-1">Placing Your Order</div>
                    <div className="text-[12px] text-[#555]">Creating order, deducting inventory, updating dashboard...</div>
                </div>
            </div>
        );
    }

    // ── Render: Step — Success ────────────────────────────────────────────────
    if (step === STEPS.SUCCESS) {
        return (
            <div className="bg-[#111] border border-emerald-500/20 rounded-2xl p-8 flex flex-col items-center justify-center gap-4 shadow-2xl">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
                    <CheckCircle size={28} className="text-emerald-400" />
                </div>
                <div className="text-center">
                    <div className="text-[15px] font-bold text-white mb-1">Order Placed Successfully! 🎉</div>
                    <div className="text-[12px] text-emerald-400">Order is now visible in the Orders module</div>
                </div>
                <div className="flex gap-2 mt-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '100ms' }} />
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '200ms' }} />
                </div>
            </div>
        );
    }

    return null;
}

// ─── Main ChatMain Component ─────────────────────────────────────────────────
const ChatMain = ({
    messages,
    isLoading,
    query,
    setQuery,
    onSendMessage,
    onSuggestionClick
}) => {
    const [selectedLang, setSelectedLang] = useState(LANGUAGES[0]);
    const [showLangMenu, setShowLangMenu] = useState(false);
    const messagesEndRef = useRef(null);
    const langMenuRef = useRef(null);

    // ── Order creation conversational state ────────────────────────────────────
    // null = no active order flow
    // { step: 'active', initialLocation: '' } = flow in progress
    const [orderFlow, setOrderFlow] = useState(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => { scrollToBottom(); }, [messages, isLoading, orderFlow]);

    // Close language menu on outside click
    useEffect(() => {
        const handleClick = (e) => {
            if (langMenuRef.current && !langMenuRef.current.contains(e.target)) {
                setShowLangMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (query.trim() && !isLoading) {
                handleSend(query);
            }
        }
    };

    const handleSend = useCallback((text) => {
        if (!text.trim()) return;
        // Check for order creation intent BEFORE sending to AI
        if (detectOrderIntent(text)) {
            // Inject an "assistant" bubble into the conversation via the normal message handler
            // but don't actually send to the AI RAG pipeline
            const loc = extractLocation(text);
            // Add the user message visually and start the flow
            onSendMessage(text, selectedLang.code, { isOrderFlow: true });
            setOrderFlow({ active: true, initialLocation: loc });
            setQuery('');
            return;
        }
        onSendMessage(text, selectedLang.code);
        setQuery('');
    }, [selectedLang, onSendMessage, setQuery]);

    const handleOrderComplete = useCallback((orderData) => {
        setOrderFlow(null);
        // Inject a success message into the conversation
        const successText = `✅ **Order Created Successfully!**

**Order Number:** ${orderData?.order_number || 'ORD-AI-XXXX'}
**Delivery to:** ${orderData?.delivery_location || 'Specified location'}
**Status:** Confirmed
**Total:** ₹${parseFloat(orderData?.total_amount || 0).toFixed(2)}

Your order is now live in the **Orders module** and inventory has been updated automatically. You can track it in the Orders section.`;
        onSendMessage('__order_success__', selectedLang.code, { isOrderSuccess: true, successText, orderData });
    }, [selectedLang, onSendMessage]);

    const suggestions = [
        { text: 'Create order to Chennai', icon: <ShoppingCart size={14} className="text-emerald-400" /> },
        { text: 'Show low-stock inventory items', icon: <Package size={14} className="text-[#3B82F6]" /> },
        { text: 'What are recent order delays?', icon: <Truck size={14} className="text-[#3B82F6]" /> },
        { text: 'Predict sales for next month', icon: <BarChart3 size={14} className="text-[#3B82F6]" /> },
        { text: 'List active risks and assessments', icon: <AlertTriangle size={14} className="text-[#3B82F6]" /> },
        { text: 'Employee performance overview', icon: <Users size={14} className="text-[#3B82F6]" /> }
    ];

    return (
        <div className="flex-1 flex flex-col bg-[#0A0A0A] h-full relative overflow-hidden">
            {/* Suggestion Chips (shown when no messages) */}
            {messages.length === 0 && !orderFlow && (
                <div className="p-4 md:p-6 pb-2">
                    <div className="mb-4">
                        <h4 className="text-[10px] font-bold text-[#444] uppercase tracking-[0.2em]">Try Asking</h4>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {suggestions.map((suggestion, index) => (
                            <button
                                key={index}
                                onClick={() => {
                                    if (detectOrderIntent(suggestion.text)) {
                                        handleSend(suggestion.text);
                                    } else {
                                        onSuggestionClick(suggestion.text, selectedLang.code);
                                    }
                                }}
                                className="px-5 py-2.5 rounded-full bg-[#1A1A1A] border border-white/[0.05] text-[13px] text-[#888] hover:text-white hover:bg-white/[0.05] transition-all hover:border-[#3B82F6]/30 flex items-center gap-2"
                            >
                                {suggestion.icon}
                                {suggestion.text}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 md:p-6 custom-scrollbar">
                <div className="w-full space-y-8 max-w-5xl mx-auto">
                    {/* Welcome Message */}
                    {messages.length === 0 && !orderFlow && (
                        <div className="flex items-start gap-4">
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#8B6F1A] flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(59,130,246,0.25)]">
                                <Lock size={16} className="text-black" />
                            </div>
                            <div className="bg-[#1A1A1A] border border-white/[0.03] text-[#EEE] px-8 py-6 rounded-2xl rounded-tl-sm shadow-2xl max-w-3xl">
                                <p className="text-[16px] leading-relaxed font-semibold mb-3">
                                    Welcome to THANGAM Agency AI Copilot
                                </p>
                                <p className="text-[14px] leading-relaxed text-[#999]">
                                    I can analyze inventory levels, track orders, forecast sales, assess risks, evaluate suppliers, and manage employee data — all grounded in your live operational database. I can also <span className="text-emerald-400 font-semibold">create orders directly</span> by guiding you step by step. Ask me anything in English, Tamil, Hindi, Telugu, Malayalam, or Kannada.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Message Thread */}
                    {messages.map((msg, index) => (
                        <div key={index} className="space-y-6">
                            {/* User Message */}
                            {msg.query && msg.query !== '__order_success__' && (
                                <div className="flex justify-end">
                                    <div className="max-w-[80%] bg-[#1E293B] border border-[#3B82F6]/20 text-white px-5 py-3.5 rounded-2xl rounded-tr-sm shadow-xl text-[14px] leading-relaxed font-medium">
                                        {msg.query}
                                    </div>
                                </div>
                            )}

                            {/* AI Response — Order Success */}
                            {msg.isOrderSuccess && msg.successText && (
                                <div className="flex items-start gap-4">
                                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-[#3B82F6] flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(16,185,129,0.25)]">
                                        <CheckCircle size={16} className="text-black" />
                                    </div>
                                    <div className="bg-[#1A1A1A] border border-emerald-500/20 text-[#CCC] px-8 py-6 rounded-2xl rounded-tl-sm shadow-2xl max-w-3xl">
                                        <div className="prose prose-invert prose-sm max-w-none
                                            prose-p:text-[14px] prose-p:leading-relaxed prose-p:text-[#BBB] prose-p:my-2
                                            prose-h1:text-white prose-h1:text-[18px] prose-h1:font-bold prose-h1:mb-4 prose-h1:mt-0
                                            prose-h2:text-white prose-h2:text-[16px] prose-h2:font-semibold prose-h2:mt-5 prose-h2:mb-3
                                            prose-h3:text-[#DDD] prose-h3:text-[15px] prose-h3:font-semibold prose-h3:mt-4 prose-h3:mb-2
                                            prose-strong:text-white prose-strong:font-bold
                                            prose-code:text-[#3B82F6] prose-code:bg-white/[0.04] prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded">
                                            <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.successText}</ReactMarkdown>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* AI Response — Order Flow Prompt */}
                            {msg.isOrderFlow && (
                                <div className="flex items-start gap-4">
                                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#8B6F1A] flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(59,130,246,0.25)]">
                                        <ShoppingCart size={16} className="text-black" />
                                    </div>
                                    <div className="bg-[#1A1A1A] border border-white/[0.03] text-[#CCC] px-6 py-4 rounded-2xl rounded-tl-sm shadow-2xl">
                                        <p className="text-[14px] font-semibold text-white mb-1">Starting Order Creation</p>
                                        <p className="text-[13px] text-[#888]">Please select the products you'd like to order from the inventory below.</p>
                                    </div>
                                </div>
                            )}

                            {/* AI Response — Standard RAG */}
                            {msg.response && !msg.isOrderFlow && !msg.isOrderSuccess && (() => {
                                const lang = msg.language || 'en';
                                const t = UI_LOCALIZATION[lang] || UI_LOCALIZATION.en;
                                const sections = parseSections(msg.response);

                                return (
                                    <div className="flex items-start gap-4">
                                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#8B6F1A] flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(59,130,246,0.25)]">
                                            <Lock size={16} className="text-black" />
                                        </div>
                                        <div className="bg-[#1A1A1A] border border-white/[0.03] text-[#CCC] px-8 py-6 rounded-2xl rounded-tl-sm shadow-2xl max-w-3xl w-full">
                                            {sections.length > 0 ? (
                                                <div className="space-y-5">
                                                    {sections.map((sec, si) => (
                                                        <SectionCard key={si} section={sec} t={t} />
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="prose prose-invert prose-sm max-w-none
                                                    prose-p:text-[14px] prose-p:leading-relaxed prose-p:text-[#BBB] prose-p:my-2
                                                    prose-h1:text-white prose-h1:text-[18px] prose-h1:font-bold prose-h1:mb-4 prose-h1:mt-0
                                                    prose-h2:text-white prose-h2:text-[16px] prose-h2:font-semibold prose-h2:mt-5 prose-h2:mb-3
                                                    prose-h3:text-[#DDD] prose-h3:text-[15px] prose-h3:font-semibold prose-h3:mt-4 prose-h3:mb-2
                                                    prose-ul:list-disc prose-ul:pl-5 prose-ul:my-2 prose-ol:pl-5 prose-ol:my-2
                                                    prose-li:marker:text-[#3B82F6] prose-li:my-0.5
                                                    prose-table:w-full prose-table:border-collapse prose-table:mt-3 prose-table:mb-4
                                                    prose-th:bg-white/[0.04] prose-th:px-4 prose-th:py-2.5 prose-th:text-left prose-th:text-[11px] prose-th:uppercase prose-th:tracking-wider prose-th:font-bold prose-th:border-b prose-th:border-white/10 prose-th:text-[#999]
                                                    prose-td:px-4 prose-td:py-2.5 prose-td:border-b prose-td:border-white/[0.04] prose-td:text-[13px]
                                                    prose-strong:text-white prose-strong:font-bold prose-code:text-[#3B82F6] prose-code:bg-white/[0.04] prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-[13px]
                                                    prose-blockquote:border-l-[#3B82F6] prose-blockquote:bg-white/[0.02] prose-blockquote:px-4 prose-blockquote:py-2 prose-blockquote:rounded-r-lg">
                                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.response}</ReactMarkdown>
                                                </div>
                                            )}

                                            {msg.intent && msg.intent !== 'unknown' && msg.intent !== 'general' && msg.intent !== 'general_coordinator' && msg.intent !== 'copilot_managed' && (
                                                <div className="mt-6 pt-4 border-t border-white/[0.05] flex items-center gap-3">
                                                    <span className="px-3 py-1 rounded-full bg-[#3B82F6]/10 border border-[#3B82F6]/20 text-[10px] font-bold text-[#3B82F6] uppercase tracking-wider">
                                                        {msg.intent.replace(/_/g, ' ')}
                                                    </span>
                                                    <span className="text-[10px] text-[#333] font-semibold uppercase tracking-wider">
                                                        RAG-Grounded Response
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })()}
                        </div>
                    ))}

                    {/* Active Order Flow Widget */}
                    {orderFlow?.active && (
                        <div className="max-w-2xl">
                            <OrderCreationFlow
                                initialLocation={orderFlow.initialLocation}
                                onComplete={handleOrderComplete}
                                onCancel={() => setOrderFlow(null)}
                            />
                        </div>
                    )}

                    {/* Loading Indicator */}
                    {isLoading && (
                        <div className="flex items-start gap-4 mt-6">
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#8B6F1A] flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(59,130,246,0.25)]">
                                <Lock size={16} className="text-black animate-pulse" />
                            </div>
                            <div className="bg-[#1A1A1A] border border-white/[0.03] px-6 py-4 rounded-2xl rounded-tl-sm shadow-2xl">
                                <div className="flex items-center gap-3">
                                    <div className="flex gap-1.5">
                                        <div className="w-2 h-2 bg-[#3B82F6]/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                        <div className="w-2 h-2 bg-[#3B82F6]/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                        <div className="w-2 h-2 bg-[#3B82F6]/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                    </div>
                                    <span className="text-[12px] text-[#555] font-medium">Analyzing data...</span>
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
            </div>

            {/* Input Area */}
            <div className="p-4 md:p-6 pt-2 pb-4">
                <div className="w-full max-w-5xl mx-auto relative group">
                    <div className="flex items-end gap-3">
                        {/* Language Selector */}
                        <div className="relative" ref={langMenuRef}>
                            <button
                                onClick={() => setShowLangMenu(!showLangMenu)}
                                className="flex items-center gap-1.5 px-3 py-3.5 bg-[#1A1A1A] border border-white/[0.05] rounded-xl text-[13px] text-[#888] hover:text-white hover:border-white/10 transition-all min-w-[52px] justify-center"
                                title={`Language: ${selectedLang.label}`}
                            >
                                <Globe size={14} />
                                <span className="font-bold text-[12px]">{selectedLang.script}</span>
                                <ChevronDown size={12} className={`transition-transform ${showLangMenu ? 'rotate-180' : ''}`} />
                            </button>
                            {showLangMenu && (
                                <div className="absolute bottom-full mb-2 left-0 bg-[#1A1A1A] border border-white/[0.08] rounded-xl shadow-2xl overflow-hidden min-w-[160px] z-50">
                                    {LANGUAGES.map((lang) => (
                                        <button
                                            key={lang.code}
                                            onClick={() => { setSelectedLang(lang); setShowLangMenu(false); }}
                                            className={`w-full text-left px-4 py-2.5 text-[13px] transition-colors flex items-center justify-between
                                                ${selectedLang.code === lang.code
                                                    ? 'bg-[#3B82F6]/10 text-[#3B82F6] font-bold'
                                                    : 'text-[#888] hover:text-white hover:bg-white/[0.04]'
                                                }`}
                                        >
                                            <span>{lang.label}</span>
                                            <span className="text-[11px] opacity-50">{lang.script}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Main Input */}
                        <div className="flex-1 relative">
                            <textarea
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder={
                                    orderFlow?.active
                                        ? 'Order creation in progress above...'
                                        : selectedLang.code === 'en'
                                            ? 'Ask about inventory, orders, risks... or say "Create order to Chennai"'
                                            : `Type in ${selectedLang.label} or English...`
                                }
                                disabled={!!orderFlow?.active}
                                className="w-full bg-[#1A1A1A] border border-white/[0.05] focus:border-[#3B82F6]/30 rounded-xl px-5 py-4 pr-14 text-[#EEE] placeholder-[#444] font-medium resize-none outline-none transition-all shadow-2xl text-[14px] disabled:opacity-40 disabled:cursor-not-allowed"
                                rows={1}
                                style={{ minHeight: '56px', maxHeight: '200px' }}
                            />
                            <div className="absolute right-3 bottom-3">
                                <button
                                    onClick={() => handleSend(query)}
                                    disabled={!query.trim() || isLoading || !!orderFlow?.active}
                                    className="p-2.5 bg-[#3B82F6] hover:bg-[#D4AD2B] text-black rounded-lg transition-all disabled:opacity-20 disabled:bg-[#333]"
                                >
                                    <Send size={16} />
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center justify-between mt-2 px-1">
                        <span className="text-[10px] text-[#333] font-semibold uppercase tracking-widest">
                            {orderFlow?.active ? '⚡ Order flow active — complete the form above' : 'Enter to send • Shift+Enter for new line'}
                        </span>
                        <span className="text-[10px] text-[#333] font-semibold uppercase tracking-widest">
                            THANGAM Enterprise Copilot • Zero Hallucination
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

// ─── Section Parser (preserved from original) ────────────────────────────────
function parseSections(text) {
    if (!text || typeof text !== 'string') return [];
    const rawSections = text.split(/(?=🔹\s)/);
    const sections = rawSections
        .map(raw => raw.trim())
        .filter(raw => raw.startsWith('🔹'));

    if (sections.length < 2) return [];

    return sections.map(raw => {
        const lines = raw.split('\n').filter(l => l.trim());
        const title = lines[0].replace('🔹', '').trim();
        const body = lines.slice(1).join('\n').trim();
        return { title, body };
    });
}

// ─── SectionCard (preserved from original) ───────────────────────────────────
function SectionCard({ section, t }) {
    const { title, body } = section;
    const isTitleRow = /key\s*data|system\s*data|data\s*points/i.test(title);
    const isInsights = /insight/i.test(title);
    const isActions = /recommend|action/i.test(title);
    const isReport = /report|intelligence/i.test(title);

    const getBorderColor = () => {
        if (isTitleRow) return 'border-[#3B82F6]/20';
        if (isInsights) return 'border-amber-500/20';
        if (isActions) return 'border-emerald-500/20';
        return 'border-white/[0.05]';
    };

    const getTitleColor = () => {
        if (isTitleRow) return 'text-[#3B82F6]';
        if (isInsights) return 'text-amber-400';
        if (isActions) return 'text-emerald-400';
        return 'text-[#CCC]';
    };

    return (
        <div className={`border ${getBorderColor()} rounded-xl overflow-hidden`}>
            <div className={`px-4 py-2.5 border-b ${getBorderColor()} bg-white/[0.02] flex items-center gap-2`}>
                <span className="text-[#3B82F6]">🔹</span>
                <span className={`text-[12px] font-bold uppercase tracking-widest ${getTitleColor()}`}>{title}</span>
            </div>
            <div className="px-4 py-3 prose prose-invert prose-sm max-w-none
                prose-p:text-[13px] prose-p:leading-relaxed prose-p:text-[#BBB] prose-p:my-1.5
                prose-h1:text-white prose-h1:text-[16px] prose-h1:font-bold prose-h1:mb-3 prose-h1:mt-0
                prose-h2:text-white prose-h2:text-[15px] prose-h2:font-semibold prose-h2:mt-4 prose-h2:mb-2
                prose-h3:text-[#DDD] prose-h3:text-[14px] prose-h3:font-semibold prose-h3:mt-3 prose-h3:mb-1.5
                prose-ul:list-disc prose-ul:pl-5 prose-ul:my-1.5 prose-ol:pl-5 prose-ol:my-1.5
                prose-li:marker:text-[#3B82F6] prose-li:my-0.5 prose-li:text-[13px]
                prose-table:w-full prose-table:border-collapse prose-table:mt-2 prose-table:mb-3
                prose-th:bg-white/[0.04] prose-th:px-3 prose-th:py-2 prose-th:text-left prose-th:text-[11px] prose-th:uppercase prose-th:tracking-wider prose-th:font-bold prose-th:border-b prose-th:border-white/10 prose-th:text-[#999]
                prose-td:px-3 prose-td:py-2 prose-td:border-b prose-td:border-white/[0.04] prose-td:text-[12px]
                prose-strong:text-white prose-strong:font-bold
                prose-code:text-[#3B82F6] prose-code:bg-white/[0.04] prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-[12px]">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{body}</ReactMarkdown>
            </div>
        </div>
    );
}

export default ChatMain;
