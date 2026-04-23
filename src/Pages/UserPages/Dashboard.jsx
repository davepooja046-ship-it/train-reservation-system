import { useState, useEffect } from "react";
import { Calendar, Clock, Users } from "lucide-react";
import BookingModal from "../../Components/BookingModal.jsx";
import { useNavigate } from "react-router-dom";
import { ApiService } from "../../Services/ApiService.js";

const dashboardStats = [
    {
        id: 1,
        title: "Total Bookings",
        value: 0,
        bg: "bg-orange-50",
        iconBg: "bg-orange-500",
    },
    {
        id: 2,
        title: "Available Trips",
        value: 0,
        tag: "Upcoming and Live",
        bg: "bg-purple-50",
        iconBg: "bg-purple-500",
    },
];

const Dashboard = () => {
    const navigate = useNavigate();
    const userString = localStorage.getItem('authDetail-tickethub');
    const user = userString ? JSON.parse(userString) : { name: "User", id: "" };
    const name = user.name ? user.name.split(' ')[0] : "User";
    const userId = user.id;

    const [events, setEvents] = useState([]);
    const [open, setOpen] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [dashBoardStatasctics, setDashBoardStatistics] = useState(dashboardStats);

    const loadEvents = async () => {
        try {
            const res = await ApiService.post("/events/list", {});
            const eventList = res.data?.events || [];
            
            const actualTotalBookings = eventList.reduce((acc, event) => {
                return acc + (Number(event.bookedSeats) || 0);
            }, 0);

            const formattedData = eventList.map((event) => {
                const dateObj = new Date(event.departureDate);
                
                const dateOptions = { month: "short", day: "2-digit", year: "numeric" };
                const formattedDate = isNaN(dateObj.getTime()) ? "Date TBD" : dateObj.toLocaleDateString("en-US", dateOptions);

                const formattedTime = isNaN(dateObj.getTime()) 
                    ? "N/A" 
                    : dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });

                // Format Arrival Time (HH:mm) from the database column
                const formattedArrival = event.arrivalTime 
                    ? event.arrivalTime.slice(0, 5) 
                    : "--:--";

                const booked = Number(event.bookedSeats || 0);
                const capacity = Number(event.seatCapacity || 1);
                const progressPercent = Math.min((booked / capacity) * 100, 100);

                return {
                    ...event,
                    title: event.trainName || "Unknown Train",
                    date: formattedDate,
                    displayTime: formattedTime,
                    displayArrival: formattedArrival, // Added for UI
                    bookingCount: booked,
                    capacity: capacity,
                    progress: progressPercent.toFixed(1),
                    route: event.originCity && event.destinationCity 
                        ? `${event.originCity} → ${event.destinationCity}`
                        : "Route TBD"
                };
            });

            setEvents(formattedData.slice(0, 3));

            const modifiedStats = dashboardStats.map((item) => {
                if (item.id === 1) return { ...item, value: actualTotalBookings }; 
                if (item.id === 2) return { ...item, value: eventList.length };
                return item;
            });
            setDashBoardStatistics(modifiedStats);

        } catch (error) {
            console.error("Error fetching events:", error);
        }
    };

    useEffect(() => {
        loadEvents();
    }, []);

    const handleBooking = async (data) => {
        const payload = { 
            eventId: data.id, 
            userId: userId, 
            price: data.price, 
            noOfTickets: data.ticketCount, 
            seats: data.seats 
        };
        const response = await ApiService.post("/tickets/add", payload);
        alert(response?.description);
        setOpen(false);
        loadEvents();
    };

    return (
    <div className="min-h-screen p-8 bg-[url('/bg3.jpg')] bg-cover bg-center bg-no-repeat bg-fixed">
        <div className="max-w-7xl mx-auto">
            
            {/* Header Section: Now with Transparent Black Card */}
            <div className="mb-10 p-8 rounded-[2.5rem] bg-black/40 backdrop-blur-md border border-white/10 shadow-2xl">
                <h1 className="text-3xl font-extrabold text-white">Good day, {name}!</h1>
                <p className="text-gray-200 mt-1 font-medium">Here's what's happening with your trips bookings</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
                {dashBoardStatasctics.map((stat) => (
                    <div key={stat.id} className={`p-10 rounded-[2.5rem] border border-white/10 shadow-xl ${stat.bg.replace('50', '900/60')} backdrop-blur-md flex justify-between items-start`}>
                        <div className="w-full">
                            <div className="flex justify-between items-center mb-6">
                                <div className={`w-14 h-14 ${stat.iconBg} flex items-center justify-center rounded-2xl`}>
                                    <Users size={24} className="text-white" />
                                </div>
                                {stat.tag && (
                                    <span className="text-[10px] font-black text-white bg-white/20 px-4 py-1.5 rounded-full uppercase tracking-widest">
                                        {stat.tag}
                                    </span>
                                )}
                            </div>
                            <div>
                                <p className="text-gray-300 font-bold text-sm uppercase tracking-wider">{stat.title}</p>
                                <h3 className="text-5xl font-black mt-2 text-white">{stat.value}</h3>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Popular Trips Header: Now in a Transparent Black Card */}
            <div className="flex items-center justify-between mb-8 p-6 rounded-[2rem] bg-black/40 backdrop-blur-md border border-white/10">
                <div>
                    <h2 className="text-2xl font-black text-white">Popular Trips</h2>
                    <p className="text-gray-300 font-bold text-sm">Book your trips now</p>
                </div>
                <button 
                    onClick={() => navigate('/user/events')} 
                    className="bg-white/10 hover:bg-white/20 text-white px-6 py-2 rounded-full text-sm font-black transition-all uppercase tracking-widest border border-white/20"
                >
                    View All
                </button>
            </div>

            {/* Train Trip Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {events.map((event) => {
                    return (
                        <div key={event.id} className="bg-black/50 backdrop-blur-lg rounded-[2.5rem] p-8 border border-white/10 flex flex-col justify-between transition-transform hover:scale-[1.02] text-white">
                            <div>
                                <h3 className="text-xl font-black text-white mb-1">{event.title}</h3>
                                <p className="text-gray-300 font-bold text-sm mb-6">{event.route}</p>

                                <div className="space-y-4 text-sm font-bold text-gray-300">
                                    <div className="flex items-center gap-3">
                                        <Calendar size={18} className="text-orange-400" /> {event.date}
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Clock size={18} className="text-orange-400" /> 
                                        <div className="flex items-center gap-1">
                                            <span>{event.displayTime}</span>
                                            <span className="text-white mx-1">:</span>
                                            <span className="text-white-400">{event.displayArrival}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Users size={18} className="text-orange-400" /> {event.bookingCount}/{event.capacity} booked
                                    </div>
                                </div>

                                <div className="mt-8">
                                    <div className="flex justify-between text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
                                        <span>Booking Progress</span>
                                        <span className="text-white">{event.progress}%</span>
                                    </div>
                                    <div className="w-full h-1.5 rounded-full bg-white/10">
                                        <div 
                                            className="h-1.5 bg-[#FF6B00] rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(255,107,0,0.5)]" 
                                            style={{ width: `${event.progress}%` }}
                                        ></div>
                                    </div>
                                </div>
                            </div>

                            <div className="border-t border-white/10 pt-6 mt-8 flex items-center justify-between">
                                <div>
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Price</p>
                                    <p className="text-2xl font-black text-white">₹{event.price}</p>
                                </div>
                                <button className="bg-[#FF6B00] text-white px-8 py-3 rounded-full font-black text-sm hover:bg-[#e66000] transition-all shadow-xl shadow-orange-900/20" 
                                    onClick={() => { setSelectedEvent(event); setOpen(true); }}>
                                    Reservation Now
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>

        {open && <BookingModal event={selectedEvent} isOpen={open} onConfirm={handleBooking} onClose={() => setOpen(false)} />}
    </div>
);
};

export default Dashboard;