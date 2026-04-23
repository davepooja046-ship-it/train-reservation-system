import { CalendarCheck, DollarSign, TrainFront } from "lucide-react";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import { useEffect, useState } from "react";
import getStatus from "../../Helper/getStatus";
import formatDate from "../../Helper/formatDate";
import { useNavigate } from "react-router-dom";
import { ApiService } from "../../Services/ApiService";

const stats = [
    {
        id: 1,
        title: "Total Booked Seats (24h)",
        value: 0,
        bg: "bg-orange-50",
        iconBg: "bg-orange-500",
        icon: CalendarCheck,
    },
    {
        id: 2,
        title: "Total Revenue (24h)",
        value: 0,
        bg: "bg-green-50",
        iconBg: "bg-green-500",
        icon: DollarSign,
    },
];

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [dashBoardStatasctics, setDashBoardStatistics] = useState(stats);
    const [events, setEvents] = useState([]);
    const [bookingCount, setBookingCount] = useState([]);
    const [bookingRevenue, setBookingRevenue] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [bookingCapacity, setBookingCapacity] = useState([]);
    const [cancelCount, setCancelledCount] = useState([]);
    const [eventStatus, setEventStatus] = useState([]);

    const barChartOptions = {
    chart: { type: "column", borderRadius: 20 },
    title: { text: null },
    credits: { enabled: false },
    xAxis: {
        categories: bookingCapacity.map((item) => item.name),
        crosshair: true
    },
    yAxis: {
        min: 0,
        max: 300,            // Sets the top limit of the Y-axis
        tickInterval: 50,    // Ensures increments are exactly 50
        title: { text: "Total Capacity" },
    },
    tooltip: {
        shared: true,
        useHTML: true
    },
    plotOptions: {
        column: {
            pointPadding: 0.2,
            borderWidth: 0
        }
    },
    series: [
    
    {
        name: "Total Capacity",
        data: bookingCapacity.map(item => item.y),
        color: "#6366f1" // Indigo
    },
    {
        name: "Cancelled Seats",
        data: cancelCount.map(item => item.y),
        color: "#ef4444" // Red
    },
    {
        name: "Trip Revenue",
        data: bookingRevenue.map(item => item.y),
        color: "#22c55e" // Green
    },
],
};
    const pieChartOptions = {
        chart: { type: "pie" },
        title: { text: "" },
        credits: { enabled: false },
        plotOptions: {
            pie: {
                innerSize: "60%",
                dataLabels: { enabled: true },
            },
        },
        series: [
            {
                name: "Trips",
                data: eventStatus,
            },
        ],
    };

    const loadEvents = async () => {
        try {
            const res = await ApiService.post("/events/list", { isAdminEvent: true });
            const allEvents = res.data.events || [];
            setEvents(allEvents);

            const statusCount = { UPCOMING: 0, LIVE: 0, COMPLETED: 0 };

            // Update Stats Cards
            const modifiedStats = stats.map((item) => {
                if (item.id === 1) return { ...item, value: res.data?.totalBookings || 0 };
                if (item.id === 2) return { ...item, value: `$${res.data?.totalRevenue || 0}` };
                return item;
            });
            setDashBoardStatistics(modifiedStats);

            // Mapping actual data from the API response
            const bookingCountData = allEvents.map(event => ({
                name: event.trainName,
                y: Number(event.bookingCount) || 0
            }));

            const cancelledCountData = allEvents.map(event => ({
                name: event.trainName,
                y: Number(event.cancelledCount) || 0
            }));

            const bookingCapacityData = allEvents.map(event => ({
                name: event.trainName,
                y: Number(event.seatCapacity) || 0
            }));

            const bookingPriceData = allEvents.map(event => ({
                name: event.trainName,
                y: Number(event.bookingRevenue) || 0
            }));

            allEvents.forEach(event => {
                const status = getStatus(event.departureDate); 
                if (statusCount[status] !== undefined) {
                    statusCount[status] += 1;
                }
            });

            const chartData = [
                { name: "UPCOMING", y: statusCount.UPCOMING, color: "#3b82f6" },
                { name: "LIVE", y: statusCount.LIVE, color: "#22c55e" },
                { name: "COMPLETED", y: statusCount.COMPLETED, color: "#94a3b8" },
            ];

            // Set all states to trigger chart re-render with actual values
            setEventStatus(chartData);
            setBookingCount(bookingCountData);
            setBookingCapacity(bookingCapacityData);
            setBookingRevenue(bookingPriceData);
            setCancelledCount(cancelledCountData);
        } catch (error) {
            console.error("Error loading events", error);
        }
    };

    const loadTickets = async () => {
        try {
            const response = await ApiService.get("/tickets/list");
            const tickets = response?.data;
            if (!tickets) return;

            const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
            const recentBookings = tickets
                .filter(ticket => new Date(ticket.createdAt) >= twentyFourHoursAgo)
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .slice(0, 3);

            const formatted = recentBookings.map((item) => ({
                id: item.id,
                user: item.user?.name,
                train: item.event?.trainName,
                route: `${item.event?.originCity} → ${item.event?.destinationCity}`,
                date: formatDate(item.event?.departureDate),
                seats: item.seats.join(', '),
                price: item.price,
                status: getStatus(item.event?.departureDate),
            }));

            setBookings(formatted);
        } catch (error) {
            console.error("Error loading tickets", error);
        }
    };

    useEffect(() => {
        loadEvents();
        loadTickets();
    }, []);

    return (
        <div className="w-full p-8 space-y-8 bg-white min-h-screen">
            {/* HEADER */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                <p className="text-gray-500 mt-1">Real-time overview of your train booking system</p>
            </div>

            {/* STATS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {dashBoardStatasctics.map((item, index) => {
                    const Icon = item.icon;
                    return (
                        <div key={index} className={`${item.bg} rounded-[2.5rem] p-8 flex justify-between items-center transition-transform hover:scale-[1.01]`}>
                            <div className="w-full">
                                <div className={`w-14 h-14 ${item.iconBg} rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-gray-200`}>
                                    <Icon className="text-white" size={28} />
                                </div>
                                <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">{item.title}</p>
                                <h2 className="text-4xl font-black mt-2 text-gray-900">{item.value}</h2>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* CHARTS */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-[#F8FAFB] rounded-[2.5rem] p-8">
                    <h3 className="text-xl font-bold text-gray-900 mb-1">Train Analytics</h3>
                    <p className="text-sm font-medium text-gray-400 mb-6">Booking vs Capacity vs Revenue</p>
                    {bookingCount.length === 0 ? (
                        <div className="flex items-center justify-center h-64 text-gray-400 font-bold uppercase tracking-widest">No Data Available</div>
                    ) : (
                        <HighchartsReact highcharts={Highcharts} options={barChartOptions} />
                    )}
                </div>

                <div className="bg-[#F8FAFB] rounded-[2.5rem] p-8">
                    <h3 className="text-xl font-bold text-gray-900 mb-1">Trip Status</h3>
                    <p className="text-sm font-medium text-gray-400 mb-6">Current schedule distribution</p>
                    <HighchartsReact highcharts={Highcharts} options={pieChartOptions} />
                </div>
            </div>

            {/* RECENT BOOKINGS */}
            {bookings.length > 0 && (
                <div className="space-y-4">
                    <div className="flex justify-between items-center mb-2">
                        <h2 className="text-2xl font-bold text-gray-900">Recent Trip Bookings</h2>
                        <button 
                            className="text-orange-500 font-bold text-sm uppercase tracking-widest hover:underline"
                            onClick={() => navigate('/admin/bookings')}
                        >
                            View All →
                        </button>
                    </div>

                    <div className="grid gap-4">
                        {bookings.map((booking) => (
                            <div key={booking.id} className="bg-[#F8FAFB] rounded-3xl p-6 flex flex-col md:flex-row justify-between md:items-center gap-4 transition-all hover:bg-gray-100">
                                <div className="flex items-center gap-4">
                                    <div className="bg-orange-100 p-3 rounded-2xl">
                                        <TrainFront className="text-orange-600" size={24} />
                                    </div>
                                    <div>
                                        <h4 className="font-extrabold text-lg text-gray-900">{booking.train}</h4>
                                        <p className="text-sm font-bold text-gray-400">
                                            {booking.user} • {booking.route} • {booking.date}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-[10px] font-black bg-orange-100 text-orange-600 px-4 py-1.5 rounded-full uppercase tracking-widest">
                                        Seats: {booking.seats}
                                    </span>
                                    <span className="text-[10px] font-black bg-blue-100 text-blue-600 px-4 py-1.5 rounded-full uppercase tracking-widest">
                                        {booking.status}
                                    </span>
                                    <span className="text-lg font-black text-gray-900 ml-2">
                                        ${booking.price}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;