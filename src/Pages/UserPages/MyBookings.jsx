import { useEffect, useState } from "react";
import { Calendar, Clock, Ticket, Download, X } from "lucide-react";
import formatDate from "../../Helper/formatDate";
import getStatus from "../../Helper/getStatus";
import { ApiService } from "../../Services/ApiService";

// Updated status styles for dark theme
const statusStyles = {
    UPCOMING: "bg-orange-500/20 text-orange-400 border border-orange-500/30",
    COMPLETED: "bg-green-500/20 text-green-400 border border-green-500/30",
    LIVE: "bg-green-500/20 text-green-400 border border-green-500/30",
    CANCELLED: "bg-red-500/20 text-red-400 border border-red-500/30",
};

const formatBookedOn = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric"
    });
};

const CancelModal = ({ booking, onClose, onConfirm }) => {
    if (!booking) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-black/80 border border-white/10 backdrop-blur-xl rounded-[2.5rem] p-8 w-full max-w-md shadow-2xl relative text-white">
                <button
                    onClick={onClose}
                    className="absolute top-6 right-6 text-gray-400 hover:text-white transition-colors"
                >
                    <X size={24} />
                </button>

                <div className="flex justify-center mb-6">
                    <div className="w-20 h-20 flex items-center justify-center rounded-full bg-red-500/20 border border-red-500/30">
                        <X size={40} className="text-red-500" />
                    </div>
                </div>

                <h2 className="text-2xl font-black text-center mb-2 uppercase tracking-tight">
                    Terminate Contract
                </h2>
                <p className="text-sm text-gray-400 text-center mb-8 font-medium">
                    Are you sure you want to cancel booking <span className="text-white">#{booking.id}</span>? This action cannot be undone.
                </p>

                <div className="flex gap-4">
                    <button
                        onClick={onClose}
                        className="flex-1 border border-white/10 rounded-2xl py-3 text-xs font-black uppercase tracking-widest hover:bg-white/5 transition-all"
                    >
                        Back
                    </button>
                    <button
                        onClick={() => onConfirm(booking)}
                        className="flex-1 bg-red-600 text-white rounded-2xl py-3 text-xs font-black uppercase tracking-widest hover:bg-red-500 transition-all shadow-lg shadow-red-900/40"
                    >
                        Confirm
                    </button>
                </div>
            </div>
        </div>
    );
};

const MyBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState(null);

    const id = JSON.parse(localStorage.getItem("authDetail-tickethub")).id;

    const loadEventsByUser = async () => {
        const response = await ApiService.get(`/tickets/list/${id}`)
        const mapped = response.data.map((b) => {
            const departure = b.event?.departureDate ? new Date(b.event.departureDate) : null;
            return {
                id: b.id,
                eventName: b.event?.trainName || "N/A",
                route: b.event ? `${b.event.originCity} → ${b.event.destinationCity}` : "N/A",
                date: departure ? departure.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—",
                time: departure ? departure.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "—",
                tickets: Array.isArray(b.seats) ? b.seats.join(", ") : "—",
                bookedOn: formatBookedOn(b.createdAt),
                status: getStatus(b.event?.departureDate),
            };
        });
        setBookings(mapped);
    };

    useEffect(() => {
        loadEventsByUser();
    }, []);

    const handleDownload = async (booking) => {
        try {
            const response = await ApiService.postBlob("/tickets/export/excel", Array.isArray(booking) ? booking : [booking])
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", `ticket-${booking.id}.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Excel download error:", error);
        }
    }

    return (
        // Added Background Image to the main container
        <div className="min-h-screen p-8 bg-[url('/bg3.jpg')] bg-cover bg-center bg-no-repeat bg-fixed">
            <div className="max-w-7xl mx-auto">
                <div className="mb-10 p-8 rounded-[2.5rem] bg-black/50 backdrop-blur-xl border border-white/10 shadow-2xl">
                    <h1 className="text-3xl font-black text-white uppercase tracking-tight">My Bookings</h1>
                    <p className="text-sm text-gray-400 font-bold uppercase tracking-widest mt-1">
                        Active Contracts & Historical Records
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {bookings.map((booking) => (
                        <div
                            key={booking.id}
                            className="bg-black/60 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-8 shadow-2xl hover:scale-[1.02] transition-all hover:border-orange-500/40 group"
                        >
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <h2 className="font-black text-xl text-white group-hover:text-orange-400 transition-colors uppercase">
                                        {booking.eventName}
                                    </h2>
                                    <p className="text-sm text-orange-500 font-bold border-l-2 border-orange-500 pl-2 mt-1 italic">
                                        {booking.route}
                                    </p>
                                    <p className="text-[10px] text-gray-500 font-black mt-2 uppercase tracking-tighter">
                                        ID: {booking.id}
                                    </p>
                                </div>
                                <span className={`text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-widest ${statusStyles[booking.status]}`}>
                                    {booking.status}
                                </span>
                            </div>

                            <div className="grid grid-cols-2 gap-3 mb-8">
                                <div className="bg-white/5 border border-white/5 rounded-2xl p-4">
                                    <div className="flex items-center text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1 gap-2">
                                        <Calendar size={12} className="text-orange-500" /> Date
                                    </div>
                                    <p className="text-sm font-bold text-white">{booking.date}</p>
                                </div>

                                <div className="bg-white/5 border border-white/5 rounded-2xl p-4">
                                    <div className="flex items-center text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1 gap-2">
                                        <Clock size={12} className="text-blue-400" /> Time
                                    </div>
                                    <p className="text-sm font-bold text-white">{booking.time}</p>
                                </div>

                                <div className="bg-white/5 border border-white/5 rounded-2xl p-4">
                                    <div className="flex items-center text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1 gap-2">
                                        <Ticket size={12} className="text-purple-400" /> Seats
                                    </div>
                                    <p className="text-sm font-bold text-white truncate">{booking.tickets}</p>
                                </div>

                                <div className="bg-white/5 border border-white/5 rounded-2xl p-4">
                                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Booked</p>
                                    <p className="text-sm font-bold text-white">{booking.bookedOn}</p>
                                </div>
                            </div>

                            <div className="flex gap-3 mt-auto">
                                <button className="flex-1 flex items-center justify-center gap-2 bg-white/10 border border-white/10 text-white text-xs font-black uppercase tracking-widest py-3 rounded-2xl hover:bg-white/20 transition-all active:scale-95"
                                    onClick={() => handleDownload(booking)}>
                                    <Download size={14} />
                                    <span>PDF</span>
                                </button>

                                <button
                                    onClick={() => {
                                        setSelectedBooking(booking);
                                        setShowCancelModal(true);
                                    }}
                                    className="flex-1 flex items-center justify-center gap-2 bg-red-600/20 border border-red-600/30 text-red-500 text-xs font-black uppercase tracking-widest py-3 rounded-2xl hover:bg-red-600 hover:text-white transition-all active:scale-95"
                                >
                                    <X size={14} />
                                    <span>Cancel</span>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {bookings.length === 0 && (
                    <div className="text-center p-20 bg-black/40 backdrop-blur-md rounded-[3rem] border border-white/5 mt-10">
                        <div className="text-gray-500 font-black uppercase tracking-[0.3em] text-xl">
                            No Active Contracts Found
                        </div>
                    </div>
                )}
            </div>

            {showCancelModal && (
                <CancelModal
                    booking={selectedBooking}
                    onClose={() => setShowCancelModal(false)}
                    onConfirm={async (bookingToCancel) => {
                        await ApiService.delete(`/tickets/delete/${bookingToCancel.id}`);
                        setShowCancelModal(false);
                        loadEventsByUser();
                    }}
                />
            )}
        </div>
    );
};

export default MyBookings;