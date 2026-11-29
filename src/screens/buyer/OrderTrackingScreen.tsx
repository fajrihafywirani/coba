import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  CreditCard,
  MessageCircle,
  Package,
  PackageCheck,
  Phone,
  RotateCcw,
  Truck,
  X,
} from 'lucide-react';
import { Order, OrderStatus } from '../../types';
import { formatRupiah } from '../../utils/format';
import { CallTarget } from '../../components/CallModal';

const steps: { status: OrderStatus; label: string; Icon: React.ElementType }[] = [
  { status: 'Diproses', label: 'Diproses', Icon: Clock3 },
  { status: 'Dikemas', label: 'Dikemas', Icon: Package },
  { status: 'Dikirim', label: 'Dikirim', Icon: Truck },
  { status: 'Sampai', label: 'Sampai', Icon: PackageCheck },
];

const reasons = [
  'Ingin mengubah alamat pengirim',
  'Ingin mengubah pemesanan (ukuran, warna, jumlah, dll.)',
  'Menemukan harga yang lebih murah di toko lain',
  'Tidak ingin membeli lagi',
  'Lainnya',
];

interface Props {
  orders: Order[];
  onBack: () => void;
  onCallDriver: (target: CallTarget) => void;
  onOpenReturn: (order: Order) => void;
  onResumePayment: (order: Order) => void;
  onCancelOrder: (orderId: string, reason: string) => void;
  onChatOwner: (order: Order) => void;
}

export const OrderTrackingScreen: React.FC<Props> = ({
  orders,
  onBack,
  onCallDriver,
  onOpenReturn,
  onResumePayment,
  onCancelOrder,
  onChatOwner,
}) => {
  const [filter, setFilter] = useState<'Semua' | 'Belum Bayar'>('Semua');
  const [selectedId, setSelectedId] = useState(orders[0]?.id || '');
  const [cancelOrder, setCancelOrder] = useState<Order | null>(null);
  const [reason, setReason] = useState(reasons[0]);
  const [customReason, setCustomReason] = useState('');

  const visible = filter === 'Belum Bayar'
    ? orders.filter((o) => o.paymentStatus === 'Belum Bayar' && !o.cancelled)
    : orders;
  const order = visible.find((o) => o.id === selectedId) || visible[0];

  const confirmCancel = () => {
    if (!cancelOrder) return;
    const finalReason = reason === 'Lainnya' ? customReason.trim() : reason;
    if (!finalReason) return;
    onCancelOrder(cancelOrder.id, finalReason);
    setCancelOrder(null);
  };

  return (
    <div className="flex-1 flex flex-col pb-6">
      <div className="bg-pakujang-header px-5 pt-5 pb-7 rounded-b-[32px] text-white">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center"><ArrowLeft className="w-5 h-5" /></button>
          <div><h1 className="text-xl font-extrabold">Pesanan Saya</h1><p className="text-xs text-lime-100">Pembayaran dan status pengiriman</p></div>
        </div>
        <div className="grid grid-cols-2 gap-1.5 mt-4 p-1 bg-white/10 rounded-2xl">
          {(['Semua', 'Belum Bayar'] as const).map((tab) => (
            <button key={tab} onClick={() => setFilter(tab)} className={`py-2 rounded-xl text-xs font-bold ${filter === tab ? 'bg-white text-emerald-900' : 'text-white'}`}>
              {tab}{tab === 'Belum Bayar' ? ` (${orders.filter((o) => o.paymentStatus === 'Belum Bayar' && !o.cancelled).length})` : ''}
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 mt-4 space-y-3.5">
        {visible.length > 0 && (
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {visible.map((item) => (
              <button key={item.id} onClick={() => setSelectedId(item.id)} className={`shrink-0 px-3 py-2 rounded-xl text-[11px] font-bold border ${item.id === order?.id ? 'bg-pakujang-btn text-white border-transparent' : 'bg-white border-emerald-100 text-slate-600'}`}>
                #{item.id} • {item.city}
              </button>
            ))}
          </div>
        )}

        {!order ? (
          <div className="bg-white rounded-[22px] p-8 text-center card-shadow">
            <CreditCard className="w-8 h-8 text-emerald-700 mx-auto" />
            <p className="text-sm font-extrabold mt-2">Tidak ada pesanan belum dibayar</p>
            <p className="text-xs text-slate-500 mt-1">Semua pembayaran sudah selesai.</p>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-[22px] p-4 card-shadow">
              <div className="flex justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold text-emerald-700">Pesanan #{order.id}</p>
                  <p className="text-sm font-extrabold mt-0.5">{order.cancelled ? 'Pesanan Dibatalkan' : order.status}</p>
                  <p className="text-[10px] text-slate-500 mt-1">{order.createdAt} • {order.shippingMethod}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-extrabold text-emerald-800">{formatRupiah(order.total)}</p>
                  <span className={`inline-block mt-1 text-[9px] font-bold px-2 py-1 rounded-full ${order.paymentStatus === 'Belum Bayar' ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-800'}`}>{order.paymentStatus}</span>
                </div>
              </div>
              {order.cancelled && <div className="mt-3 p-3 rounded-xl bg-red-50 text-xs text-red-700">Alasan: {order.cancellationReason}</div>}
              {order.paymentStatus === 'Belum Bayar' && !order.cancelled && (
                <div className="mt-3 bg-amber-50 border border-amber-200 rounded-xl p-3">
                  <p className="text-[10px] text-amber-700">Batas pembayaran: {order.paymentDeadline}</p>
                  <button onClick={() => onResumePayment(order)} className="w-full mt-2 py-2.5 rounded-xl bg-pakujang-btn text-white text-xs font-bold">Lanjutkan Pembayaran {order.paymentMethod}</button>
                </div>
              )}
            </div>

            {!order.cancelled && (
              <div className="bg-white rounded-[22px] p-4 card-shadow">
                <h2 className="text-xs font-extrabold uppercase tracking-wide mb-4">Status Pesanan & Pengiriman</h2>
                <div className="flex items-start">
                  {steps.map(({ status, label, Icon }, index) => {
                    const current = steps.findIndex((s) => s.status === order.status);
                    const done = index <= current;
                    return (
                      <React.Fragment key={status}>
                        <div className="flex-1 text-center">
                          <div className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center ${done ? 'bg-pakujang-btn text-white' : 'bg-slate-100 text-slate-400'}`}><Icon className="w-4 h-4" /></div>
                          <p className={`text-[9px] font-bold mt-1.5 ${done ? 'text-emerald-800' : 'text-slate-400'}`}>{label}</p>
                        </div>
                        {index < steps.length - 1 && <div className={`h-0.5 flex-1 mt-4 -mx-2 ${index < current ? 'bg-emerald-600' : 'bg-slate-200'}`} />}
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            )}

            {order.driverName && order.driverPhone && !order.cancelled && (
              <div className="bg-white rounded-[22px] p-4 card-shadow border border-emerald-100">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-pakujang-btn text-white flex items-center justify-center font-extrabold">{order.driverName.charAt(0)}</div>
                  <div className="flex-1 min-w-0"><p className="text-sm font-extrabold truncate">{order.driverName}</p><p className="text-[10px] text-slate-500">{order.driverVehicle || order.shippingMethod}</p><p className="text-xs font-bold text-emerald-700">{order.driverPhone}</p></div>
                </div>
                <button onClick={() => onCallDriver({ name: order.driverName!, phone: order.driverPhone!, roleLabel: order.driverVehicle || order.shippingMethod, mode: 'call' })} className="w-full mt-3 py-3 rounded-xl bg-pakujang-btn text-white text-xs font-bold flex items-center justify-center gap-2"><Phone className="w-4 h-4" /> Telepon Pengantar</button>
              </div>
            )}

            <div className="bg-white rounded-[22px] p-4 card-shadow space-y-2">
              <button onClick={() => onChatOwner(order)} className="w-full py-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold flex items-center justify-center gap-2"><MessageCircle className="w-4 h-4" /> Chat Pemilik</button>
              {!order.cancelled && order.status !== 'Dikirim' && order.status !== 'Sampai' && (
                <button onClick={() => setCancelOrder(order)} className="w-full py-3 rounded-xl border border-red-200 text-red-600 text-xs font-bold">Batalkan Pesanan</button>
              )}
              {!order.cancelled && order.status === 'Sampai' && (
                <>
                  <button onClick={() => setCancelOrder(order)} className="w-full py-3 rounded-xl border border-red-200 text-red-600 text-xs font-bold">Batalkan / Ajukan Pengembalian</button>
                  <button onClick={() => onOpenReturn(order)} className="w-full py-3 rounded-xl bg-amber-50 text-amber-800 text-xs font-bold flex items-center justify-center gap-2"><RotateCcw className="w-4 h-4" /> Ajukan Retur dengan Foto Bukti</button>
                </>
              )}
            </div>
          </>
        )}
      </div>

      {cancelOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-3">
          <div className="w-full max-w-[400px] bg-white rounded-[28px] p-5 shadow-2xl">
            <div className="flex justify-between items-center"><div><h2 className="text-base font-extrabold">Pilih Alasan Pembatalan</h2><p className="text-[10px] text-slate-500">Pesanan #{cancelOrder.id}</p></div><button onClick={() => setCancelOrder(null)} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"><X className="w-4 h-4" /></button></div>
            <div className="space-y-2 mt-4">
              {reasons.map((item) => (
                <button key={item} onClick={() => setReason(item)} className={`w-full p-3 rounded-xl border text-left text-xs font-semibold flex justify-between ${reason === item ? 'border-emerald-600 bg-emerald-50' : 'border-slate-200'}`}>
                  {item}{reason === item && <CheckCircle2 className="w-4 h-4 text-emerald-700" />}
                </button>
              ))}
            </div>
            {reason === 'Lainnya' && <textarea value={customReason} onChange={(e) => setCustomReason(e.target.value)} rows={2} placeholder="Tuliskan alasan lainnya..." className="w-full mt-2 px-3 py-2.5 rounded-xl border border-slate-200 text-xs" />}
            <button onClick={confirmCancel} className="w-full mt-4 py-3.5 rounded-2xl bg-red-600 text-white text-sm font-bold">Konfirmasi Pembatalan</button>
          </div>
        </div>
      )}
    </div>
  );
};
