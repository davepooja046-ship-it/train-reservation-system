import React, { useState, useEffect } from "react";
import { X, Users, Calendar, Train } from "lucide-react";
import generateSeats from "../Helper/generateSeat";

const EditBookingModal = ({
  isEditOpen,
  selectedBooking,
  closeModal,
  handleChange,
  handleSave,
}) => {
  const [selectedSeats, setSelectedSeats] = useState([]);

  // Sync seats when modal opens
  useEffect(() => {
    if (selectedBooking?.tickets) {
      const seats = selectedBooking.tickets
        .split(",")
        .map((s) => s.trim());
      setSelectedSeats(seats);
    } else {
      setSelectedSeats([]);
    }
  }, [selectedBooking, isEditOpen]);

  if (!isEditOpen || !selectedBooking) return null;

  // =========================
  // Seat & Booking Logic
  // =========================

  const capacity = parseInt(selectedBooking.capacity) || 50;
  const allSeats = generateSeats(capacity);

  // Normalize all booked seats safely
  const bookedSeatsInEvent = selectedBooking.allSeats
    ? selectedBooking.allSeats.flatMap((seatGroup) => {
        if (Array.isArray(seatGroup)) {
          return seatGroup.map((s) => String(s));
        }
        if (typeof seatGroup === "string") {
          return seatGroup.split(",").map((s) => s.trim());
        }
        return [];
      })
    : [];

  // Current booking's original seats
  const initialSeats = selectedBooking.tickets
    ? selectedBooking.tickets.split(",").map((s) => s.trim())
    : [];

  // Disable seats booked by others
  const disabledSeats = bookedSeatsInEvent.filter(
    (seat) => !initialSeats.includes(seat)
  );

  const toggleSeat = (seatNumber) => {
    const seatStr = String(seatNumber);

    if (disabledSeats.includes(seatStr)) return;

    setSelectedSeats((prev) =>
      prev.includes(seatStr)
        ? prev.filter((s) => s !== seatStr)
        : [...prev, seatStr]
    );
  };

  // Group into bays (8 seats each)
  const bays = [];
  for (let i = 0; i < allSeats.length; i += 8) {
    bays.push(allSeats.slice(i, i + 8));
  }

  const saveBooking = () => {
    handleSave({
      ...selectedBooking,
      seats: selectedSeats,
      tickets: selectedSeats.join(", "),
    });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
      <div className="bg-white rounded-[2.5rem] w-full max-w-2xl p-8 relative shadow-2xl flex flex-col max-h-[95vh] animate-in fade-in zoom-in duration-200">

        {/* Close Button */}
        <button
          onClick={closeModal}
          className="absolute top-6 right-8 text-gray-400 hover:text-gray-600 transition-all hover:rotate-90"
        >
          <X size={28} />
        </button>

        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-1">
            <Train className="text-orange-500" size={24} />
            <h2 className="text-3xl font-extrabold text-slate-800">
              {selectedBooking.event || "Edit Reservation"}
            </h2>
          </div>

          <div className="flex gap-4 mt-3">
            <span className="flex items-center gap-2 px-4 py-1.5 bg-blue-50 text-blue-600 rounded-full text-xs font-bold">
              <Calendar size={14} /> {selectedBooking.date || "N/A"}
            </span>

            <span className="flex items-center gap-2 px-4 py-1.5 bg-orange-50 text-orange-600 rounded-full text-xs font-bold">
              <Users size={14} />{" "}
              {capacity - bookedSeatsInEvent.length} Available
            </span>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto pr-4 space-y-6">

          {/* Admin Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-5 rounded-3xl border border-slate-100">
            <div className="md:col-span-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                Event Title
              </label>
              <input
                name="event"
                value={selectedBooking.event || ""}
                onChange={handleChange}
                className="w-full mt-1 px-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none font-medium"
              />
            </div>

            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                Date
              </label>
              <input
                name="date"
                value={selectedBooking.date || ""}
                onChange={handleChange}
                className="w-full mt-1 px-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none font-medium"
              />
            </div>

            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                Time
              </label>
              <input
                name="time"
                value={selectedBooking.time || ""}
                onChange={handleChange}
                className="w-full mt-1 px-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none font-medium"
              />
            </div>
          </div>

          {/* Legend */}
          <div className="flex gap-6 text-[10px] font-black uppercase tracking-tighter text-slate-400 border-b pb-4">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-orange-500 rounded-md"></div>
              <span className="text-orange-600">Selected</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-yellow-50 border-2 border-yellow-100 rounded-md"></div>
              <span>Available</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-slate-200 rounded-md"></div>
              <span>Booked</span>
            </div>
          </div>

          {/* Seat Map */}
          <div className="space-y-8 py-2">
            {bays.map((baySeats, bayIndex) => (
              <div
                key={bayIndex}
                className="relative bg-white border border-slate-100 rounded-3xl p-6 shadow-sm"
              >
                <p className="absolute -top-3 left-6 px-3 bg-white text-[10px] font-black text-slate-300 uppercase tracking-widest border border-slate-100 rounded-full">
                  Bay {bayIndex + 1}
                </p>

                <div className="grid grid-cols-4 gap-4">
                  {baySeats.map((seat) => {
                    const seatStr = String(seat.number);
                    const isBooked = disabledSeats.includes(seatStr);
                    const isSelected = selectedSeats.includes(seatStr);

                    return (
                      <button
                        key={seat.number}
                        disabled={isBooked}
                        onClick={() => toggleSeat(seatStr)}
                        className={`relative h-16 flex flex-col items-center justify-center rounded-2xl border-2 transition-all duration-200
                          ${
                            isBooked
                              ? "bg-slate-200 border-slate-300 cursor-not-allowed"
                              : isSelected
                              ? "bg-orange-500 border-orange-600 text-white shadow-lg scale-105"
                              : "bg-yellow-50 border-yellow-100 hover:border-yellow-400 text-slate-700"
                          }`}
                      >
                        <span className="text-lg font-black">
                          {seat.number}
                        </span>
                        <span
                          className={`text-[8px] font-bold uppercase ${
                            isSelected
                              ? "text-orange-100"
                              : "text-slate-400"
                          }`}
                        >
                          {seat.type || "SEAT"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-6">
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
              Seats Selected
            </p>
            <p className="text-3xl font-black text-slate-800">
              {selectedSeats.length}
              <span className="text-xs font-bold text-slate-400 ml-2 uppercase">
                Passengers
              </span>
            </p>
          </div>

          <div className="flex gap-4 w-full sm:w-auto">
            <button
              onClick={closeModal}
              className="flex-1 px-8 py-3 rounded-2xl bg-slate-100 font-bold text-slate-600 hover:bg-slate-200"
            >
              Cancel
            </button>

            <button
              onClick={saveBooking}
              className="flex-1 px-10 py-3 rounded-2xl bg-orange-500 text-white font-black hover:bg-orange-600 shadow-xl"
            >
              Update Booking
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditBookingModal;
