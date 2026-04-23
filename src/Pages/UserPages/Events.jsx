import { useState, useEffect } from "react";
import BookingModal from "../../Components/BookingModal.jsx";
import { ApiService } from "../../Services/ApiService.js";
import { Calendar, Users, MapPin, Clock } from "lucide-react";

const Events = () => {
  const user = JSON.parse(localStorage.getItem("authDetail-tickethub"));
  const userId = user?.id;

  const [events, setEvents] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const loadEvents = async () => {
    try {
      const res = await ApiService.post("/events/list", {
        isUserEvent: true
      });

      const formatted = res.data.events.map((event) => {
        const departure = new Date(event.departureDate);

        const formatTime = (timeString) => {
          if (!timeString) return "--:--";
          const [hours, minutes] = timeString.split(':');
          const h = parseInt(hours);
          const ampm = h >= 12 ? 'pm' : 'am';
          const formattedHours = h % 12 || 12;
          return `${formattedHours.toString().padStart(2, '0')}:${minutes} ${ampm}`;
        };

        return {
          ...event,
          formattedDate: departure.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
          formattedTime: departure.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          }).toLowerCase(),
          formattedArrivalTime: formatTime(event.arrivalTime),
        };
      });

      setEvents(formatted);
    } catch (err) {
      console.error("Failed to load events", err);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleBooking = async (data) => {try{
    const payload = {
      eventId: data.id,
      userId,
      price: data.price,
      noOfTickets: data.ticketCount,
      seats: data.seats
    };

    await ApiService.post("/tickets/add", payload);
    setOpen(false);
    alert("Your trip reservations confirmed successfully");
    loadEvents();
  }
  catch (err) {
      console.error("Booking failed", err);
      alert("Reservation failed. Please try again.");
  }
    };

  const getStatus = (booked, capacity) => {
    const percent = (booked / capacity) * 100;
    if (percent >= 100) return { text: "FULL", color: "bg-red-500/20 text-red-400 border border-red-500/30" };
    if (percent >= 70) return { text: "FAST FILLING", color: "bg-orange-500/20 text-orange-400 border border-orange-500/30" };
    return { text: "AVAILABLE", color: "bg-green-500/20 text-green-400 border border-green-500/30" };
  };

  return (
    <div className="min-h-screen p-10 bg-[url('/bg3.jpg')] bg-cover bg-center bg-no-repeat bg-fixed">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-10 p-8 rounded-[2.5rem] bg-black/60 backdrop-blur-xl border border-white/10 shadow-2xl">
          <h1 className="text-3xl font-black text-white uppercase tracking-tight">Active Trips</h1>
          <p className="text-sm text-gray-400 font-bold uppercase tracking-widest mt-1">
            Browse and secure your seats for upcoming journeys
          </p>
        </div>

        {/* Grid Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {events.map((event) => {
            const booked = Number(event.bookedSeats ?? 0);
            const capacity = Number(event.seatCapacity ?? 0);
            const percent = capacity > 0 ? Math.min((booked / capacity) * 100, 100) : 0;
            const status = getStatus(booked, capacity);

            return (
              <div
                key={event.id}
                className="bg-black/80 backdrop-blur-2xl rounded-[2.5rem] border border-white/10 shadow-2xl hover:scale-[1.02] transition-all group overflow-hidden"
              >
                {/* Header Container */}
                <div className="p-8 flex justify-between items-start border-b border-white/5 bg-white/5">
                  <div>
                    <h3 className="text-2xl font-black text-white group-hover:text-orange-400 transition-colors uppercase">
                      {event.trainName}
                    </h3>
                    <div className="flex items-center gap-2 text-sm font-bold text-orange-500 mt-2 italic">
                      <MapPin size={16} />
                      {event.originCity} → {event.destinationCity}
                    </div>
                  </div>

                  <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${status.color}`}>
                    {status.text}
                  </span>
                </div>

                {/* Main Content Area */}
                <div className="p-8 grid grid-cols-2 gap-6">
                  <div className="bg-white/5 border border-white/5 rounded-2xl p-4">
                    <div className="flex items-center gap-2 text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">
                      <Calendar size={14} className="text-orange-500" />
                      Departure Date
                    </div>
                    <p className="text-white font-bold">{event.formattedDate}</p>
                  </div>

                  <div className="bg-white/5 border border-white/5 rounded-2xl p-4">
                    <div className="flex items-center gap-2 text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">
                      <Clock size={14} className="text-blue-400" />
                      Schedule
                    </div>
                    <div className="flex items-center gap-1 text-white font-bold">
                      <span>{event.formattedTime}</span>
                      <span className="text-gray-600 px-1">|</span>
                      <span className="text-white-400">{event.formattedArrivalTime}</span>
                    </div>
                  </div>

                  <div className="bg-white/5 border border-white/5 rounded-2xl p-4 col-span-2">
                    <div className="flex justify-between items-end mb-3">
                      <div className="flex items-center gap-2 text-[10px] font-black text-gray-500 uppercase tracking-widest">
                        <Users size={14} className="text-purple-400" />
                        Allocation: <span className="text-white ml-1">{booked} / {capacity} Seats</span>
                      </div>
                      <span className="text-xs font-black text-white">{percent.toFixed(0)}%</span>
                    </div>
                    <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-orange-500 rounded-full transition-all duration-1000 shadow-[0_0_15px_rgba(249,115,22,0.4)]"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="p-8 flex justify-between items-center bg-white/5 border-t border-white/5">
                  <div>
                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Charges</p>
                    <p className="text-3xl font-black text-white">₹{event.price}</p>
                  </div>

                  <button
                    disabled={percent >= 100}
                    onClick={() => {
                      setSelectedEvent(event);
                      setOpen(true);
                    }}
                    className={`px-10 py-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all active:scale-95 shadow-xl
                      ${
                        percent >= 100
                          ? "bg-gray-800 text-gray-500 cursor-not-allowed border border-white/5"
                          : "bg-orange-600 text-white hover:bg-orange-500 shadow-orange-900/20 border border-orange-400/20"
                      }`}
                  >
                    {percent >= 100 ? "Sold Out" : " Reservation Now "}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {open && (
        <BookingModal
          event={selectedEvent}
          isOpen={open}
          onConfirm={handleBooking}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
};

export default Events;