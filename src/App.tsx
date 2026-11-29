import { useEffect, useState } from 'react';
import { MobileShell } from './components/MobileShell';
import { CallModal, CallTarget } from './components/CallModal';
import { NotificationDrawer } from './components/NotificationDrawer';
import { LoginScreen } from './screens/LoginScreen';
import { BuyerBottomNav, BuyerTab } from './screens/buyer/BuyerBottomNav';
import { BuyerHomeScreen } from './screens/buyer/BuyerHomeScreen';
import { ProductDetailScreen } from './screens/buyer/ProductDetailScreen';
import { CartScreen } from './screens/buyer/CartScreen';
import { CheckoutScreen } from './screens/buyer/CheckoutScreen';
import { PaymentScreen } from './screens/buyer/PaymentScreen';
import { OrderTrackingScreen } from './screens/buyer/OrderTrackingScreen';
import { ReturnRequestScreen } from './screens/buyer/ReturnRequestScreen';
import { BuyerProfileScreen } from './screens/buyer/BuyerProfileScreen';
import { OwnerBottomNav, OwnerTab } from './screens/owner/OwnerBottomNav';
import { OwnerDashboardScreen } from './screens/owner/OwnerDashboardScreen';
import { OwnerProductsScreen } from './screens/owner/OwnerProductsScreen';
import { OwnerOrdersScreen } from './screens/owner/OwnerOrdersScreen';
import { OwnerReportsScreen } from './screens/owner/OwnerReportsScreen';
import {
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
} from './data/initialData';
import {
  AppNotification,
  CartItem,
  Order,
  Product,
  ReturnRequest,
  UserAccount,
} from './types';

export default function App() {
  const [user, setUser] = useState<UserAccount | null>(null);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);

  // Buyer state
  const [buyerTab, setBuyerTab] = useState<BuyerTab>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [returnOrder, setReturnOrder] = useState<Order | null>(null);
  const [paymentOrder, setPaymentOrder] = useState<Order | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [cart, setCart] = useState<CartItem[]>([
    {
      productId: 'prod-1',
      variantLabel: 'Ukuran L (45 cm)',
      unitPrice: 45000,
      quantity: 1,
    },
  ]);

  // Owner state
  const [ownerTab, setOwnerTab] = useState<OwnerTab>('dashboard');
  const [openCalcOnProducts, setOpenCalcOnProducts] = useState(false);
  const [openAddOnProducts, setOpenAddOnProducts] = useState(false);

  // Shared UI modals
  const [callTarget, setCallTarget] = useState<CallTarget | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const showToast = (msg: string) => setToast(msg);

  const handleLogin = (account: UserAccount) => {
    setUser(account);
    setSelectedProduct(null);
    setIsCheckoutOpen(false);
    setReturnOrder(null);
    setPaymentOrder(null);
    setBuyerTab('home');
    setOwnerTab('dashboard');
    showToast(
      account.role === 'buyer'
        ? `Selamat datang, ${account.name}`
        : 'Masuk ke Dasbor Pemilik Pak Ujang'
    );
  };

  const handleLogout = () => {
    setUser(null);
    setSelectedProduct(null);
    setIsCheckoutOpen(false);
    setReturnOrder(null);
    setPaymentOrder(null);
    setNotifOpen(false);
    showToast('Anda telah keluar dari akun');
  };

  const addToCart = (
    product: Product,
    variantLabel: string,
    unitPrice: number,
    quantity: number
  ) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (i) => i.productId === product.id && i.variantLabel === variantLabel
      );
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + quantity };
        return updated;
      }
      return [...prev, { productId: product.id, variantLabel, unitPrice, quantity }];
    });
    showToast(`${product.name} ditambahkan ke keranjang`);
  };

  const handleBuyNow = (
    product: Product,
    variantLabel: string,
    unitPrice: number,
    quantity: number
  ) => {
    addToCart(product, variantLabel, unitPrice, quantity);
    setSelectedProduct(null);
    setIsCheckoutOpen(true);
  };

  const updateCartQty = (productId: string, variantLabel: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.variantLabel === variantLabel
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeCartItem = (productId: string, variantLabel: string) => {
    setCart((prev) =>
      prev.filter((i) => !(i.productId === productId && i.variantLabel === variantLabel))
    );
    showToast('Item dihapus dari keranjang');
  };

  const handleCreateOrder = (newOrder: Order) => {
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        role: 'owner',
        title: `Pesanan Baru #${newOrder.id}`,
        message: `${newOrder.buyerName} memesan ke ${newOrder.city} (${newOrder.shippingMethod}).`,
        time: 'Baru saja',
        read: false,
      },
      ...prev,
    ]);
    showToast(`Pesanan #${newOrder.id} berhasil dibuat!`);
  };

  const handleSubmitReturn = (orderId: string, request: ReturnRequest) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, returnRequest: request } : o))
    );
    setReturnOrder((prev) => (prev ? { ...prev, returnRequest: request } : null));
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        role: 'owner',
        title: `Pengajuan Retur #${orderId}`,
        message: `Pembeli mengajukan retur: "${request.reason}"`,
        time: 'Baru saja',
        read: false,
      },
      ...prev,
    ]);
    showToast('Pengajuan retur berhasil dikirim ke Pemilik');
  };

  const handlePaymentPaid = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, paymentStatus: 'Sudah Bayar' } : order
      )
    );
    setPaymentOrder((prev) =>
      prev?.id === orderId ? { ...prev, paymentStatus: 'Sudah Bayar' } : prev
    );
    showToast(`Pembayaran pesanan #${orderId} berhasil dikonfirmasi`);
  };

  const handleCancelOrder = (orderId: string, reason: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? { ...order, cancelled: true, cancellationReason: reason }
          : order
      )
    );
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        role: 'owner',
        title: `Pembatalan Pesanan #${orderId}`,
        message: reason,
        time: 'Baru saja',
        read: false,
      },
      ...prev,
    ]);
    showToast(`Pesanan #${orderId} dibatalkan`);
  };

  const handleOwnerUpdateOrder = (orderId: string, updates: Partial<Order>) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...updates } : o)));
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        role: 'buyer',
        title: `Update Pesanan #${orderId}`,
        message: `Status diperbarui: ${updates.status || 'Info pengiriman diperbarui'}`,
        time: 'Baru saja',
        read: false,
      },
      ...prev,
    ]);
    showToast(`Pesanan #${orderId} berhasil diperbarui`);
  };

  const handleOwnerApproveReturn = (
    orderId: string,
    courierName: string,
    courierPhone: string,
    courierMethod: string,
    resolutionNote: string
  ) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId && o.returnRequest
          ? {
              ...o,
              returnRequest: {
                ...o.returnRequest,
                status: 'Disetujui — Pengembalian via Kurir Lokal / Kargo',
                courierName,
                courierPhone,
                courierMethod,
                resolutionNote,
              },
            }
          : o
      )
    );
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        role: 'buyer',
        title: `Retur #${orderId} Disetujui`,
        message: `Kurir ${courierName} (${courierPhone}) siap menjemput barang retur.`,
        time: 'Baru saja',
        read: false,
      },
      ...prev,
    ]);
    showToast(`Retur #${orderId} disetujui & kurir ditugaskan`);
  };

  const handleOwnerRejectReturn = (orderId: string, resolutionNote: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId && o.returnRequest
          ? {
              ...o,
              returnRequest: {
                ...o.returnRequest,
                status: 'Ditolak Pemilik',
                resolutionNote,
              },
            }
          : o
      )
    );
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        role: 'buyer',
        title: `Retur #${orderId} Belum Disetujui`,
        message: resolutionNote || 'Silakan hubungi Pak Ujang untuk informasi lebih lanjut.',
        time: 'Baru saja',
        read: false,
      },
      ...prev,
    ]);
    showToast(`Pengajuan retur #${orderId} ditolak`);
  };

  const roleNotifications = user
    ? notifications.filter((n) => n.role === user.role)
    : [];
  const unreadNotifCount = roleNotifications.filter((n) => !n.read).length;

  const markAllNotifsRead = () => {
    if (!user) return;
    setNotifications((prev) =>
      prev.map((n) => (n.role === user.role ? { ...n, read: true } : n))
    );
  };

  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);
  const activeOrderCount = orders.filter((o) => o.status !== 'Sampai' && !o.cancelled).length;

  return (
    <MobileShell toast={toast}>
      {/* 1. LOGIN / REGISTRATION SCREEN */}
      {!user && <LoginScreen onLogin={handleLogin} />}

      {/* 2. STRICT BUYER FLOW */}
      {user && user.role === 'buyer' && (
        <>
          {returnOrder ? (
            <ReturnRequestScreen
              order={orders.find((o) => o.id === returnOrder.id) || returnOrder}
              onBack={() => setReturnOrder(null)}
              onSubmitReturn={handleSubmitReturn}
              onCallCourier={(t) => setCallTarget(t)}
            />
          ) : paymentOrder ? (
            <PaymentScreen
              order={orders.find((o) => o.id === paymentOrder.id) || paymentOrder}
              onBack={() => {
                setPaymentOrder(null);
                setBuyerTab('orders');
              }}
              onPaid={handlePaymentPaid}
              onGoToTracking={() => {
                setPaymentOrder(null);
                setBuyerTab('orders');
              }}
            />
          ) : isCheckoutOpen ? (
            <CheckoutScreen
              user={user}
              cart={cart}
              products={products}
              onBack={() => setIsCheckoutOpen(false)}
              onCreateOrder={handleCreateOrder}
              onProceedPayment={(order) => {
                setIsCheckoutOpen(false);
                setPaymentOrder(order);
              }}
              onGoToTracking={() => {
                setIsCheckoutOpen(false);
                setBuyerTab('orders');
              }}
            />
          ) : selectedProduct ? (
            <ProductDetailScreen
              product={selectedProduct}
              isFavorite={favorites.includes(selectedProduct.id)}
              onToggleFavorite={(id) =>
                setFavorites((prev) =>
                  prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
                )
              }
              onBack={() => setSelectedProduct(null)}
              onAddToCart={addToCart}
              onBuyNow={handleBuyNow}
              onChatOwner={() =>
                setCallTarget({
                  name: 'Pak Ujang',
                  phone: '0812-6700-1122',
                  roleLabel: 'Pemilik UMKM',
                  mode: 'whatsapp',
                })
              }
            />
          ) : (
            <>
              {buyerTab === 'home' && (
                <BuyerHomeScreen
                  user={user}
                  products={products}
                  unreadNotifs={unreadNotifCount}
                  onOpenNotifications={() => setNotifOpen(true)}
                  onSelectProduct={(p) => setSelectedProduct(p)}
                  onQuickAdd={(p) =>
                    addToCart(
                      p,
                      p.variants[0]?.label || p.sizeSpec,
                      p.price + (p.variants[0]?.priceDelta || 0),
                      1
                    )
                  }
                />
              )}
              {buyerTab === 'cart' && (
                <CartScreen
                  cart={cart}
                  products={products}
                  onUpdateQty={updateCartQty}
                  onRemoveItem={removeCartItem}
                  onCheckout={() => setIsCheckoutOpen(true)}
                  onBrowseProducts={() => setBuyerTab('home')}
                  onBack={() => setBuyerTab('home')}
                />
              )}
              {buyerTab === 'orders' && (
                <OrderTrackingScreen
                  orders={orders}
                  onBack={() => setBuyerTab('home')}
                  onCallDriver={(t) => setCallTarget(t)}
                  onOpenReturn={(o) => setReturnOrder(o)}
                  onResumePayment={(order) => setPaymentOrder(order)}
                  onCancelOrder={handleCancelOrder}
                  onChatOwner={(order) =>
                    setCallTarget({
                      name: 'Pak Ujang',
                      phone: '0812-6700-1122',
                      roleLabel: `Tanya Pesanan #${order.id}`,
                      mode: 'whatsapp',
                    })
                  }
                />
              )}
              {buyerTab === 'profile' && (
                <BuyerProfileScreen
                  user={user}
                  orders={orders}
                  onLogout={handleLogout}
                  onBack={() => setBuyerTab('home')}
                />
              )}
              <BuyerBottomNav
                activeTab={buyerTab}
                onChange={(t) => setBuyerTab(t)}
                cartCount={cartCount}
                activeOrderCount={activeOrderCount}
              />
            </>
          )}
        </>
      )}

      {/* 3. STRICT OWNER FLOW */}
      {user && user.role === 'owner' && (
        <>
          {ownerTab === 'dashboard' && (
            <OwnerDashboardScreen
              products={products}
              orders={orders}
              unreadNotifs={unreadNotifCount}
              onOpenNotifications={() => setNotifOpen(true)}
              onNavigateTab={(t) => {
                setOpenCalcOnProducts(false);
                setOpenAddOnProducts(false);
                setOwnerTab(t);
              }}
              onOpenCalculator={() => {
                setOpenCalcOnProducts(true);
                setOpenAddOnProducts(false);
                setOwnerTab('products');
              }}
              onAddProduct={() => {
                setOpenAddOnProducts(true);
                setOpenCalcOnProducts(false);
                setOwnerTab('products');
              }}
              onLogout={handleLogout}
            />
          )}
          {ownerTab === 'products' && (
            <OwnerProductsScreen
              products={products}
              showCalculatorInitial={openCalcOnProducts}
              openAddInitial={openAddOnProducts}
              onToggleActive={(id) =>
                setProducts((prev) =>
                  prev.map((p) => (p.id === id ? { ...p, isActive: !p.isActive } : p))
                )
              }
              onAddProduct={(prod) => {
                setProducts((prev) => [prod, ...prev]);
                showToast(`Produk "${prod.name}" ditambahkan`);
              }}
              onUpdateProduct={(id, updates) => {
                setProducts((prev) =>
                  prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
                );
                showToast('Perubahan produk berhasil disimpan');
              }}
              onBack={() => setOwnerTab('dashboard')}
            />
          )}
          {ownerTab === 'orders' && (
            <OwnerOrdersScreen
              orders={orders}
              onUpdateOrder={handleOwnerUpdateOrder}
              onApproveReturn={handleOwnerApproveReturn}
              onRejectReturn={handleOwnerRejectReturn}
              onBack={() => setOwnerTab('dashboard')}
            />
          )}
          {ownerTab === 'reports' && (
            <OwnerReportsScreen
              orders={orders}
              products={products}
              onDownload={(period) =>
                showToast(`Laporan ${period.toLowerCase()} siap diunduh / dicetak`)
              }
              onBack={() => setOwnerTab('dashboard')}
            />
          )}
          <OwnerBottomNav
            activeTab={ownerTab}
            onChange={(t) => {
              setOpenCalcOnProducts(false);
              setOpenAddOnProducts(false);
              setOwnerTab(t);
            }}
            pendingCount={activeOrderCount}
          />
        </>
      )}

      <CallModal target={callTarget} onClose={() => setCallTarget(null)} />
      <NotificationDrawer
        open={notifOpen}
        notifications={roleNotifications}
        onClose={() => setNotifOpen(false)}
        onMarkAllRead={markAllNotifsRead}
      />
    </MobileShell>
  );
}
