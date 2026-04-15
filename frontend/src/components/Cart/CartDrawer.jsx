import React from 'react';
import { useCart } from '../../contexts/CartContext';
import { useNavigate } from 'react-router-dom';

export default function CartDrawer() {
    const { cart, isOpen, toggleCart, removeFromCart, updateQuantity, checkout, loading, refreshCart } = useCart();
    const navigate = useNavigate();

    // Poll for real-time stock/price updates when drawer is open
    React.useEffect(() => {
        let interval;
        if (isOpen) {
            refreshCart(); // Immediate refresh on open
            interval = setInterval(() => {
                refreshCart();
            }, 10000); // 10 seconds polling
        }
        return () => clearInterval(interval);
    }, [isOpen]);

    if (!isOpen) return null;

    const handleCheckout = async () => {
        if (!cart || !cart.items.length) return;
        const result = await checkout({
            customer_name: 'Current User', // Should come from profile
            pickup_address: 'Main Warehouse',
            delivery_address: 'User Default Address'
        });

        if (result.success) {
            alert('Checkout Successful!');
            toggleCart();
            navigate('/orders');
        } else {
            alert('Checkout Failed: ' + result.error);
        }
    };

    const totalItems = cart?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0;
    const totalValue = cart?.items?.reduce((acc, item) => {
        const price = parseFloat(item.unit_price || item.inventory_item?.price || 0);
        return acc + (price * item.quantity);
    }, 0) || 0;

    return (
        <div className="fixed inset-0 z-50 overflow-hidden">
            <div className="absolute inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={toggleCart}></div>

            <div className="fixed inset-y-0 right-0 max-w-full flex">
                <div className="w-screen max-w-md">
                    <div className="h-full flex flex-col bg-white shadow-xl overflow-y-scroll">
                        <div className="flex-1 py-6 overflow-y-auto px-4 sm:px-6">
                            <div className="flex items-start justify-between">
                                <h2 className="text-lg font-medium text-gray-900">Shopping Cart ({totalItems})</h2>
                                <div className="ml-3 h-7 flex items-center">
                                    <button
                                        type="button"
                                        className="-m-2 p-2 text-gray-400 hover:text-gray-500"
                                        onClick={toggleCart}
                                    >
                                        <span className="sr-only">Close panel</span>
                                        <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>
                            </div>

                            <div className="mt-8">
                                <div className="flow-root">
                                    {!cart || !cart.items || cart.items.length === 0 ? (
                                        <p className="text-gray-500 text-center py-10">Your cart is empty.</p>
                                    ) : (
                                        <ul className="-my-6 divide-y divide-gray-200">
                                            {cart.items.map((item) => {
                                                const price = parseFloat(item.unit_price || item.inventory_item?.price || 0);
                                                const stock = item.inventory_item?.current_stock || 0;
                                                const isStockLow = stock < (item.quantity + 5);

                                                return (
                                                    <li key={item.cart_product_id} className="py-6 flex">
                                                        <div className="flex-shrink-0 w-24 h-24 border border-gray-200 rounded-md overflow-hidden bg-gray-100 flex items-center justify-center text-3xl">
                                                            📦
                                                        </div>

                                                        <div className="ml-4 flex-1 flex flex-col">
                                                            <div>
                                                                <div className="flex justify-between text-base font-medium text-gray-900">
                                                                    <h3 className="truncate max-w-[150px]">{item.inventory_item?.product_name || 'Item'}</h3>
                                                                    <p className="ml-4 text-indigo-600">${(price * item.quantity).toFixed(2)}</p>
                                                                </div>
                                                                <div className="flex justify-between mt-1">
                                                                    <p className="text-xs text-gray-500">{item.inventory_item?.sku}</p>
                                                                    <p className="text-xs text-gray-500">Unit: ${price.toFixed(2)}</p>
                                                                </div>

                                                                <div className="mt-2 space-y-1">
                                                                    <p className={`text-xs ${stock < item.quantity ? 'text-red-600 font-bold' : 'text-gray-500'}`}>
                                                                        Stock Available: {stock}
                                                                    </p>

                                                                    {item.is_bulk_warning && (
                                                                        <p className="text-xs text-orange-600 font-semibold flex items-center">
                                                                            ⚠️ High Volume Order
                                                                        </p>
                                                                    )}
                                                                    {isStockLow && !item.is_bulk_warning && (
                                                                        <p className="text-xs text-amber-600 flex items-center">
                                                                            ⚠️ Low Stock Remaining
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                            <div className="flex-1 flex items-end justify-between text-sm mt-3">
                                                                <div className="flex items-center border border-gray-300 rounded">
                                                                    <button
                                                                        className="px-2 py-1 hover:bg-gray-100"
                                                                        onClick={() => updateQuantity(item.cart_product_id, item.quantity - 1)}
                                                                    >-</button>
                                                                    <span className="px-2">{item.quantity}</span>
                                                                    <button
                                                                        className="px-2 py-1 hover:bg-gray-100"
                                                                        onClick={() => updateQuantity(item.cart_product_id, item.quantity + 1)}
                                                                    >+</button>
                                                                </div>

                                                                <div className="flex">
                                                                    <button
                                                                        type="button"
                                                                        className="font-medium text-indigo-600 hover:text-indigo-500"
                                                                        onClick={() => removeFromCart(item.cart_product_id)}
                                                                    >
                                                                        Remove
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="border-t border-gray-200 py-6 px-4 sm:px-6">
                            <div className="flex justify-between text-base font-medium text-gray-900 mb-4">
                                <p>Subtotal</p>
                                <p>${totalValue.toFixed(2)}</p>
                            </div>
                            <p className="mt-0.5 text-sm text-gray-500 mb-6">
                                Shipping and taxes calculated at checkout.
                            </p>

                            {totalValue > 5000 && (
                                <div className="mb-4 bg-yellow-50 border-l-4 border-yellow-400 p-4">
                                    <div className="flex">
                                        <div className="ml-3">
                                            <p className="text-sm text-yellow-700">
                                                High value order requires additional verification.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div>
                                <button
                                    onClick={handleCheckout}
                                    disabled={!cart || !cart.items || cart.items.length === 0 || loading}
                                    className={`w-full flex justify-center items-center px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white ${!cart || !cart.items || cart.items.length === 0 || loading
                                        ? 'bg-gray-300 cursor-not-allowed'
                                        : 'bg-indigo-600 hover:bg-indigo-700'
                                        }`}
                                >
                                    {loading ? 'Processing...' : 'Checkout'}
                                </button>
                            </div>
                            <div className="mt-6 flex justify-center text-sm text-center text-gray-500">
                                <p>
                                    or{' '}
                                    <button
                                        type="button"
                                        className="text-indigo-600 font-medium hover:text-indigo-500"
                                        onClick={toggleCart}
                                    >
                                        Continue Shopping<span aria-hidden="true"> &rarr;</span>
                                    </button>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
