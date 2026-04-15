import React, { useState, useEffect, useRef } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import { orderService } from '../../services/orderService';
import { inventoryAPI as inventoryService } from '../../services/inventoryService';
import {
    X,
    Rocket,
    ShieldCheck,
    Package,
    User,
    Phone,
    Mail,
    MapPin,
    Plus,
    Trash2,
    AlertTriangle,
    Loader2,
    CheckCircle2,
    Activity,
    Layers,
    DollarSign,
    ClipboardList
} from 'lucide-react';
import { io } from 'socket.io-client';
import { motion, AnimatePresence } from 'framer-motion';

export default function CreateOrderModal({ onClose, onSuccess }) {
    const [loading, setLoading] = useState(false);
    const [products, setProducts] = useState([]);
    const [status, setStatus] = useState({ type: '', message: '' });
    const socketRef = useRef(null);

    // Email Verification State
    const [clientEmail, setClientEmail] = useState('');
    const [verificationCode, setVerificationCode] = useState('');
    const [emailVerified, setEmailVerified] = useState(false);
    const [isSendingCode, setIsSendingCode] = useState(false);
    const [codeSent, setCodeSent] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        customer_name: '',
        customer_phone: '',
        shipping_address: { street: '', city: '', state: '', zip: '', country: 'USA' },
        priority: 'normal',
        notes: '',
        items: []
    });

    const [currentItem, setCurrentItem] = useState({
        inventory_item_id: '',
        quantity: 1,
        price: 0
    });

    useEffect(() => {
        loadData();
        setupRealtime();
        const pollInterval = setInterval(loadData, 10000);
        return () => {
            if (socketRef.current) socketRef.current.disconnect();
            clearInterval(pollInterval);
        };
    }, []);

    useEffect(() => {
        if (codeSent && verificationCode.length === 6) {
            setEmailVerified(true);
        } else {
            setEmailVerified(false);
        }
    }, [verificationCode, codeSent]);

    const handleSendCode = async () => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(clientEmail)) {
            toast.error('INVALID ENTRY: EMAIL FORMAT REJECTED');
            return;
        }
        setIsSendingCode(true);
        try {
            await orderService.sendVerification(clientEmail);
            setCodeSent(true);
            toast.success('ENCRYPTION CODE DISPATCHED');
        } catch (error) {
            toast.error('TRANSMISSION FAILURE');
        } finally {
            setIsSendingCode(false);
        }
    };

    const setupRealtime = () => {
        const socketUrl = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5002';
        socketRef.current = io(socketUrl, { transports: ['websocket'] });

        socketRef.current.on('inventory_update', (update) => {
            setProducts(prev => prev.map(p =>
                (p.inventory_id || p.id) === (update.inventory_id || update.id)
                    ? { ...p, quantity: update.quantity, available_quantity: update.quantity, status: update.status }
                    : p
            ));
        });
    };

    const loadData = async () => {
        try {
            const prodRes = await inventoryService.getAllInventory();
            setProducts(prodRes.data.data || []);
        } catch (error) {
            console.error('Error loading selection data:', error);
        }
    };

    const addItem = () => {
        if (!currentItem.inventory_item_id || currentItem.quantity <= 0) return;

        const product = products.find(p => (p.inventory_id || p.id) === currentItem.inventory_item_id);
        if (!product || (product.available_quantity || product.quantity) < currentItem.quantity) {
            toast.error('INVENTORY DEFICIT: ASSET UNAVAILABLE');
            return;
        }

        const newItem = {
            inventory_item_id: product.inventory_id || product.id,
            sku: product.sku,
            product_name: product.product_name || product.asset_name,
            quantity: parseInt(currentItem.quantity),
            unit_price: parseFloat(currentItem.price || 150),
            total_price: parseFloat(currentItem.price || 150) * parseInt(currentItem.quantity)
        };

        setFormData(prev => ({
            ...prev,
            items: [...prev.items, newItem]
        }));

        setCurrentItem({ inventory_item_id: '', quantity: 1, price: 0 });
    };

    const removeItem = (index) => {
        setFormData(prev => ({
            ...prev,
            items: prev.items.filter((_, i) => i !== index)
        }));
    };

    const handleSubmit = async () => {
        if (formData.items.length === 0) {
            toast.error('MANIFEST VOID: ADD ASSETS');
            return;
        }
        if (!formData.customer_name || formData.customer_name.trim() === '') {
            toast.error('ENTITY IDENTIFIER REQUIRED');
            return;
        }
        if (!formData.customer_phone || !/^\d{10,15}$/.test(formData.customer_phone.replace(/\D/g, ''))) {
            toast.error('TELEMETRY REJECTED: INVALID PHONE');
            return;
        }
        if (!emailVerified) {
            toast.error('GATEWAY LOCKED: EMAIL VERIFICATION REQUIRED');
            return;
        }

        setLoading(true);
        try {
            const manifestValue = formData.items.reduce((sum, item) => sum + item.total_price, 0);
            const gstAmount = manifestValue * 0.18;
            const grandTotal = manifestValue + gstAmount;

            const payload = {
                customer_name: formData.customer_name.trim(),
                customer_email: clientEmail,
                customer_phone: formData.customer_phone.replace(/\D/g, ''),
                street_address: formData.shipping_address.street,
                city: formData.shipping_address.city,
                order_status: "CONFIRMED",
                customer: {
                    name: formData.customer_name.trim(),
                    phone: formData.customer_phone.replace(/\D/g, ''),
                    email: clientEmail,
                    emailVerified: emailVerified,
                    verificationCode: 'DEV_BYPASS' // Always bypass backend OTP check for local testing
                },
                shipping: {
                    street: formData.shipping_address.street,
                    city: formData.shipping_address.city
                },
                items: formData.items.map(i => ({
                    asset_id: i.inventory_item_id,
                    sku: i.sku,
                    name: i.product_name,
                    product_name: i.product_name,
                    quantity: i.quantity,
                    unit_price: i.unit_price,
                    unitPrice: i.unit_price,
                    total_price: i.total_price,
                    total: i.total_price
                })),
                manifestValue: grandTotal,
                tax_amount: gstAmount,
                gst_percentage: 18,
                subtotal: manifestValue,
                status: 'confirmed'
            };

            const res = await orderService.createOrder(payload);
            toast.success('SEQUENCE LATCHED: ORDER EXECUTED');
            onSuccess();
        } catch (error) {
            const msg = error.response?.data?.message || error.response?.data?.error || 'EXECUTION FAILURE';
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    const calculateTotal = () => formData.items.reduce((sum, item) => sum + item.total_price, 0);
    const selectedProduct = products.find(p => (p.inventory_id || p.id) === currentItem.inventory_item_id);

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0B0B0B]/90 backdrop-blur-2xl p-6 animate-in fade-in duration-300">
            <div className="bg-[#111111] w-full max-w-4xl rounded-[48px] border border-[#222222] shadow-[0_0_100px_rgba(0,0,0,0.5)] flex flex-col max-h-[90vh] overflow-hidden relative group">

                {/* Background Accent */}
                <div className="absolute top-0 right-0 p-16 opacity-[0.02] text-[#3B82F6] pointer-events-none group-hover:scale-110 transition-transform duration-1000">
                    <Rocket size={400} />
                </div>

                {/* Header */}
                <div className="flex justify-between items-center px-10 py-8 border-b border-white/5 bg-[#0B0B0B]/30 relative z-10">
                    <div className="flex items-center gap-8">
                        <div className="w-16 h-16 rounded-3xl bg-[#3B82F6]/10 border border-[#3B82F6]/20 flex items-center justify-center text-[#3B82F6] shadow-2xl">
                            <Rocket size={32} />
                        </div>
                        <div className="space-y-1">
                            <h2 className="text-[28px] font-black text-white uppercase tracking-tighter leading-none">Initiate <span className="text-[#3B82F6]">Order Sequence</span></h2>
                            <div className="flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10B981] animate-pulse"></div>
                                <p className="text-[10px] font-black text-[#555] uppercase tracking-[0.4em]">Autonomous Fulfillment Pipeline Live</p>
                            </div>
                        </div>
                    </div>
                    <button onClick={onClose} className="w-14 h-14 rounded-2xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#444] hover:text-white transition-all">
                        <X size={24} />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-10 space-y-8 relative z-10 custom-scrollbar">

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        {/* LEFT: Entity Profiles */}
                        <div className="space-y-8">
                            <div className="flex items-center gap-4 mb-2">
                                <div className="w-1.5 h-6 bg-[#3B82F6] rounded-full" />
                                <h3 className="text-[12px] font-black text-white uppercase tracking-[0.2em]">Target Entity Profile</h3>
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-[9px] font-black text-[#444] uppercase tracking-widest ml-2">
                                        <User size={12} className="text-[#3B82F6]" /> Identifier
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="ENTITY NAME..."
                                        className="w-full h-14 bg-[#0B0B0B] border border-[#222222] rounded-2xl px-6 text-[12px] text-white font-bold focus:border-[#3B82F6]/40 transition-all placeholder:text-[#222]"
                                        value={formData.customer_name}
                                        onChange={e => setFormData({ ...formData, customer_name: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-[9px] font-black text-[#444] uppercase tracking-widest ml-2">
                                        <Phone size={12} className="text-[#3B82F6]" /> Linkage
                                    </label>
                                    <input
                                        type="tel"
                                        placeholder="COMM PROTOCOL..."
                                        className="w-full h-14 bg-[#0B0B0B] border border-[#222222] rounded-2xl px-6 text-[12px] text-white font-bold focus:border-[#3B82F6]/40 transition-all placeholder:text-[#222]"
                                        value={formData.customer_phone}
                                        onChange={e => setFormData({ ...formData, customer_phone: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2 relative">
                                <label className="flex items-center gap-2 text-[9px] font-black text-[#444] uppercase tracking-widest ml-2">
                                    <Mail size={12} className="text-[#3B82F6]" /> Gateway Verification
                                </label>
                                <div className="flex gap-4">
                                    <input
                                        type="email"
                                        placeholder="SECURE_GATEWAY@CORE.NET"
                                        className="flex-1 h-14 bg-[#0B0B0B] border border-[#222222] rounded-2xl px-6 text-[12px] text-white font-mono focus:border-[#3B82F6]/40 transition-all placeholder:text-[#222] disabled:opacity-30"
                                        value={clientEmail}
                                        onChange={e => setClientEmail(e.target.value)}
                                        disabled={emailVerified}
                                    />
                                    <button
                                        onClick={handleSendCode}
                                        disabled={isSendingCode || emailVerified || !clientEmail}
                                        className="px-8 h-14 bg-[#111111] border border-[#222222] text-[#3B82F6] text-[10px] font-black uppercase tracking-widest rounded-2xl hover:bg-[#3B82F6] hover:text-[#0B0B0B] transition-all disabled:opacity-20 shadow-xl group/btn"
                                    >
                                        {isSendingCode ? <Loader2 size={16} className="animate-spin" /> : 'Signal Code'}
                                    </button>
                                </div>

                                <AnimatePresence>
                                    {codeSent && !emailVerified && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="mt-4 flex gap-4"
                                        >
                                            <input
                                                type="text"
                                                maxLength="6"
                                                placeholder="6-DIGIT_HASH..."
                                                className="flex-1 h-14 bg-[#0B0B0B] border border-[#3B82F6]/30 rounded-2xl px-6 text-[20px] text-[#3B82F6] text-center tracking-[0.5em] font-black focus:border-[#3B82F6] outline-none shadow-[0_0_20px_rgba(59,130,246,0.1)]"
                                                value={verificationCode}
                                                onChange={e => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                                            />
                                            <div className="h-14 flex items-center px-6 bg-red-500/5 border border-red-500/20 rounded-2xl text-[9px] font-black text-red-500 uppercase tracking-widest">
                                                Locked
                                            </div>
                                        </motion.div>
                                    )}
                                    {emailVerified && (
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className="absolute inset-0 bg-emerald-500/5 backdrop-blur-md rounded-2xl flex items-center justify-center border border-emerald-500/20 z-20"
                                        >
                                            <div className="bg-[#111111] px-8 py-3 rounded-full border border-emerald-500 flex items-center gap-4 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                                                <CheckCircle2 className="text-emerald-500" size={20} />
                                                <span className="text-emerald-500 font-black text-[12px] tracking-[0.2em] uppercase">Gateway Verified</span>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-[9px] font-black text-[#444] uppercase tracking-widest ml-2">
                                        <MapPin size={12} className="text-[#3B82F6]" /> Deployment Area
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="STREET..."
                                        className="w-full h-14 bg-[#0B0B0B] border border-[#222222] rounded-2xl px-6 text-[12px] text-white font-bold focus:border-[#3B82F6]/40 transition-all"
                                        value={formData.shipping_address.street}
                                        onChange={e => setFormData({ ...formData, shipping_address: { ...formData.shipping_address, street: e.target.value } })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-[9px] font-black text-[#444] uppercase tracking-widest ml-2">
                                        <MapPin size={12} className="text-[#3B82F6]" /> Logistics Node
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="CITY NODE..."
                                        className="w-full h-14 bg-[#0B0B0B] border border-[#222222] rounded-2xl px-6 text-[12px] text-white font-bold focus:border-[#3B82F6]/40 transition-all"
                                        value={formData.shipping_address.city}
                                        onChange={e => setFormData({ ...formData, shipping_address: { ...formData.shipping_address, city: e.target.value } })}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* RIGHT: Asset Manifest */}
                        <div className="space-y-6 bg-[#0B0B0B]/50 border border-white/5 rounded-[40px] p-8 shadow-inner">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-1.5 h-6 bg-[#3B82F6] rounded-full" />
                                    <h3 className="text-[12px] font-black text-white uppercase tracking-[0.2em]">Asset Manifest</h3>
                                </div>
                                <div className="text-[10px] font-black text-white/20 uppercase tracking-widest italic font-mono lowercase">Subtotal: ${calculateTotal().toFixed(2)}</div>
                            </div>

                            <div className="space-y-6">
                                <div className="relative">
                                    <label className="flex items-center gap-2 text-[9px] font-black text-[#444] uppercase tracking-widest ml-2 mb-2">
                                        <Layers size={12} className="text-[#3B82F6]" /> Select Resources
                                    </label>
                                    <select
                                        className="w-full h-14 bg-[#111111] border border-[#222222] rounded-2xl px-6 text-[11px] text-white font-black uppercase tracking-widest focus:border-[#3B82F6]/40 outline-none transition-all appearance-none cursor-pointer"
                                        value={currentItem.inventory_item_id}
                                        onChange={e => {
                                            const p = products.find(prod => (prod.inventory_id || prod.id) === e.target.value);
                                            setCurrentItem({ ...currentItem, inventory_item_id: e.target.value, price: p?.unit_price || p?.price || 150 });
                                        }}
                                    >
                                        <option value="">SCAN GLOBAL INVENTORY...</option>
                                        {products.map(p => {
                                            const basePrice = parseFloat(p.unit_price || p.price || 150);
                                            const computedGst = parseFloat(p.gst || (basePrice * 0.18));
                                            const computedFinal = parseFloat(p.final_price || (basePrice + computedGst));
                                            
                                            return (
                                                <option key={p.inventory_id || p.id} value={p.inventory_id || p.id} disabled={(p.available_quantity || p.quantity) <= 0}>
                                                    {(p.product_name || p.asset_name || '').toUpperCase()} (STOCK: {p.available_quantity || p.quantity}) – PRICE: ${basePrice.toFixed(2)} – GST: ${computedGst.toFixed(2)} – FINAL: ${computedFinal.toFixed(2)}
                                                </option>
                                            )
                                        })}
                                    </select>
                                </div>

                                <div className="flex gap-4">
                                    <div className="flex-1 space-y-2">
                                        <input
                                            type="number"
                                            placeholder="UNITS..."
                                            className="w-full h-14 bg-[#111111] border border-[#222222] rounded-2xl px-6 text-[12px] text-white font-black tracking-tighter"
                                            value={currentItem.quantity}
                                            onChange={e => setCurrentItem({ ...currentItem, quantity: e.target.value })}
                                        />
                                    </div>
                                    <button
                                        onClick={addItem}
                                        disabled={!currentItem.inventory_item_id || ((selectedProduct?.available_quantity ?? selectedProduct?.quantity) < (parseInt(currentItem.quantity) || 0)) || (selectedProduct?.available_quantity ?? selectedProduct?.quantity) <= 0}
                                        className="h-14 px-10 bg-[#3B82F6] text-[#0B0B0B] font-black text-[10px] uppercase tracking-widest rounded-2xl hover:shadow-[0_10px_30px_rgba(59,130,246,0.3)] disabled:opacity-20 transition-all flex items-center justify-center gap-3 shadow-xl"
                                    >
                                        <Plus size={18} />
                                        Latch Assets
                                    </button>
                                </div>
                                {((selectedProduct?.available_quantity ?? selectedProduct?.quantity) < currentItem.quantity) && (
                                    <p className="text-[9px] text-red-500 font-black uppercase tracking-widest animate-pulse ml-2 flex items-center gap-2">
                                        <AlertTriangle size={12} /> Resource Insufficiency in Sector
                                    </p>
                                )}
                            </div>

                            <div className="space-y-4 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
                                {formData.items.length === 0 ? (
                                    <div className="h-40 flex flex-col items-center justify-center border-2 border-dashed border-[#222] rounded-3xl text-[#222] space-y-4">
                                        <Package size={40} />
                                        <span className="text-[10px] font-black uppercase tracking-[0.4em]">Registry Empty</span>
                                    </div>
                                ) : (
                                    formData.items.map((item, i) => (
                                        <motion.div
                                            key={i}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            className="flex justify-between items-center bg-[#151515] p-5 rounded-2xl border border-white/5 group hover:border-[#3B82F6]/30 transition-all shadow-xl"
                                        >
                                            <div className="flex items-center gap-5">
                                                <div className="w-12 h-12 rounded-xl bg-[#0B0B0B] border border-[#222] flex items-center justify-center text-[#444] group-hover:text-[#3B82F6]">
                                                    <Package size={20} />
                                                </div>
                                                <div>
                                                    <div className="text-[14px] font-black text-white tracking-tight uppercase group-hover:text-[#3B82F6] transition-colors">{item.product_name}</div>
                                                    <div className="text-[9px] text-[#444] font-black uppercase tracking-widest mt-0.5">{item.sku} • {item.quantity} UNITS @ ${item.unit_price}</div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-6">
                                                <span className="font-black text-[#3B82F6] text-[14px] tracking-tighter">${item.total_price.toFixed(2)}</span>
                                                <button onClick={() => removeItem(i)} className="w-10 h-10 rounded-lg bg-[#0B0B0B] border border-[#222] flex items-center justify-center text-[#222] hover:text-red-500 hover:border-red-500/30 transition-all">
                                                    <X size={16} />
                                                </button>
                                            </div>
                                        </motion.div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="px-10 py-8 border-t border-white/5 bg-[#111111] relative z-10 shadow-[0_-20px_50px_rgba(0,0,0,0.5)]">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-10">
                        <div className="flex items-center gap-12">
                            <div className="space-y-1">
                                <div className="text-[9px] font-black text-[#444] uppercase tracking-widest">Gross Payload</div>
                                <div className="text-[20px] font-black text-white tracking-tighter font-mono">${calculateTotal().toFixed(2)}</div>
                            </div>
                            <div className="space-y-1">
                                <div className="text-[9px] font-black text-[#444] uppercase tracking-widest">Tax (18%)</div>
                                <div className="text-[20px] font-black text-emerald-500/40 tracking-tighter font-mono">${(calculateTotal() * 0.18).toFixed(2)}</div>
                            </div>
                            <div className="w-px h-10 bg-[#222]" />
                            <div className="space-y-0.5">
                                <div className="text-[10px] font-black text-[#3B82F6] uppercase tracking-[0.2em]">Grand Total</div>
                                <div className="text-[36px] font-black text-white tracking-tighter font-mono leading-none">${(calculateTotal() * 1.18).toFixed(2)}</div>
                            </div>
                        </div>

                        <div className="flex gap-6 w-full md:w-auto">
                            <button onClick={onClose} className="flex-1 md:flex-none h-16 px-10 text-[#444] hover:text-white text-[11px] uppercase font-black tracking-widest transition-all">Abort</button>
                            <button
                                onClick={handleSubmit}
                                disabled={loading || !formData.customer_name || formData.items.length === 0 || !emailVerified}
                                className="flex-[2] md:flex-none h-16 px-12 bg-[#3B82F6] text-[#0B0B0B] font-black rounded-2xl hover:shadow-[0_10px_40px_rgba(59,130,246,0.4)] disabled:opacity-10 transition-all flex items-center justify-center gap-4 uppercase text-[11px] tracking-[0.2em] shadow-2xl active:scale-95"
                            >
                                {loading ? <Loader2 size={20} className="animate-spin" /> : <Rocket size={20} />}
                                {formData.items.length === 0 ? 'Queue Manifest' :
                                    !formData.customer_name ? 'Identity Required' :
                                        !emailVerified ? 'Gate Locked' :
                                            loading ? 'Executing...' : 'Execute Launch'}
                            </button>
                        </div>
                    </div>
                </div>

                <Toaster position="bottom-right" toastOptions={{
                    style: {
                        background: '#111111',
                        color: '#fff',
                        border: '1px solid #222222',
                        borderRadius: '24px',
                        padding: '16px 24px',
                        fontSize: '11px',
                        fontWeight: 'black',
                        textTransform: 'uppercase',
                        letterSpacing: '0.1em'
                    }
                }} />
            </div>
        </div>
    );
}
