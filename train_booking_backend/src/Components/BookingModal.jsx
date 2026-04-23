import { useEffect, useState } from "react";
import { Calendar, Users, X } from "lucide-react";
import generateSeats from "../Helper/generateSeat";

const BookingModal = ({ event, isOpen, onClose, onConfirm }) => {
  const [seats, setSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);

  useEffect(() => {
    if (!event) return;

    const generatedSeats = generateSeats(event.seatCapacity || 0);

    // Flatten all booked seats from the 'allSeats' array provided by the backend
    const bookedSeatNumbers = (event.allSeats || [])
      .flat()
      .map(String); 

    const updated = generatedSeats.map((s) =>
      bookedSeatNumbers.includes(String(s.seatNo))
        ? { ...s, status: "BOOKED" }
        : s
    );

    setSeats(updated);
    setSelectedSeats([]); 
  }, [event]);

  if (!isOpen || !event) return null;

  const toggleSeat = (seat) => {
    if (seat.status === "BOOKED") return;

    setSelectedSeats((prev) =>
      prev.includes(seat.seatNo)
        ? prev.filter((n) => n !== seat.seatNo)
        : [...prev, seat.seatNo]
    );
  };

  const bays = [];
  for (let i = 0; i < seats.length; i += 8) {
    bays.push(seats.slice(i, i + 8));
  }

  const totalAmount = selectedSeats.length * event.price;
  const availableSeats = event.seatCapacity - (event.bookedSeats || 0);

  const SeatBox = ({ seat }) => {
    const isSelected = selectedSeats.includes(seat.seatNo);
    
    // Style adjustments for compact layout
    const style =
      seat.status === "BOOKED"
        ? "bg-[#DEE4EE] text-[#94A3B8] cursor-not-allowed border-transparent" 
        : isSelected
        ? "bg-[#FF6B00] text-white border-[#FF6B00]"
        : "bg-[#FFFBEB] text-gray-700 border-[#FDE68A] hover:border-orange-300";

    return (
      <button
        disabled={seat.status === "BOOKED"}
        onClick={() => toggleSeat(seat)}
        className={`border-[1.5px] rounded-xl py-2 flex flex-col items-center justify-center transition-all duration-200 ${style}`}
      >
        <div className="text-sm font-black">{seat.seatNo}</div>
        <div className="text-[8px] font-bold uppercase opacity-70 tracking-tighter">{seat.berthType}</div>
      </button>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      {/* Reduced max-width for better vertical alignment */}
      <div className="bg-white w-full max-w-lg rounded-[2.5rem] p-8 shadow-2xl relative border-none">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-black text-gray-900">{event.trainName}</h2>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-gray-100 transition-colors">
            <X size={20} className="text-gray-400" />
          </button>
        </div>

        {/* Compact Info Section */}
        <div className="flex gap-4 mb-6">
          <div className="flex items-center gap-2 bg-[#F8FAFB] px-4 py-2 rounded-xl text-xs font-bold text-gray-500">
            <Calendar size={14} className="text-blue-500" />
            {new Date(event.departureDate).toLocaleDateString("en-GB")}
          </div>
          <div className="flex items-center gap-2 bg-[#F8FAFB] px-4 py-2 rounded-xl text-xs font-bold text-gray-500">
            <Users size={14} className="text-orange-500" />
            {availableSeats} Available
          </div>
        </div>

        {/* Legend - Condensed */}
        <div className="flex gap-5 text-[9px] font-black uppercase tracking-widest text-gray-400 mb-6">
          <div className="flex items-center gap-1.5">
            <span className="w-4 h-4 bg-[#FF6B00] rounded-md" /> Selected
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-4 h-4 bg-[#FFFBEB] border border-orange-100 rounded-md" /> Available
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-4 h-4 bg-[#DEE4EE] rounded-md" /> Booked
          </div>
        </div>

        {/* Seat Map - Optimized for space */}
        <div className="max-h-[300px] overflow-y-auto space-y-4 pr-2 custom-scrollbar">
          {bays.map((bay, index) => (
            <div key={index} className="bg-white border border-gray-100 rounded-2xl p-4">
              <div className="text-[10px] font-black uppercase tracking-widest text-gray-300 mb-3">Bay {index + 1}</div>
              <div className="grid grid-cols-4 gap-2.5">
                {bay.map((seat) => (
                  <SeatBox key={seat.seatNo} seat={seat} />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer Summary - Side-by-side layout */}
        <div className="mt-6 pt-6 border-t border-gray-50">
          <div className="flex justify-between items-end mb-6">
            <div>
              <p className="text-[10px] font-black uppercase text-gray-400 tracking-wider mb-1">Total Amount</p>
              <p className="text-3xl font-black text-gray-900">₹{totalAmount}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black uppercase text-gray-400 tracking-wider mb-1">Selected</p>
              <p className="font-black text-gray-900">{selectedSeats.length} Seats</p>
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={onClose} className="flex-1 py-4 rounded-full bg-gray-100 text-gray-500 font-black text-xs uppercase tracking-widest hover:bg-gray-200 transition-all">
              Cancel
            </button>
            <button
              disabled={selectedSeats.length === 0}
              onClick={() => onConfirm({ ...event, seats: selectedSeats, price: event.price, ticketCount: selectedSeats.length })}
              className="flex-[1.5] py-4 rounded-full bg-[#FF6B00] text-white font-black text-xs uppercase tracking-widest shadow-lg shadow-orange-100 disabled:opacity-30 hover:bg-[#e66000] transition-all"
            >
              Confirm Reservation
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingModal;