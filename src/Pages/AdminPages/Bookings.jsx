import { useEffect, useState } from "react";
import {
  Pencil,
  Download,
  ChevronDown,
  Search,
  XCircle,
} from "lucide-react";

import EditBookingModal from "../../Components/EditBookingModal";
import { ApiService } from "../../Services/ApiService";

export default function ManageTrainBookings() {
  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [trainFilter, setTrainFilter] = useState("");

  /* ================= HELPERS ================= */
  const formatDate = (dateStr) => {
    if (!dateStr || dateStr === "-") return "-";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  /* ================= LOAD BOOKINGS ================= */
  const loadTickets = async () => {
    try {
      const response = await ApiService.get("/tickets/list");
      const tickets = Array.isArray(response?.data) ? response.data : [];

      const formatted = tickets.map((item) => ({
        id: item.id,
        user: item.user?.name || "N/A",
        train: item.event?.trainName || item.event?.title || "N/A",
        origin: item.event?.originCity || "Unknown",
        destination: item.event?.destinationCity || "Unknown",
        date: formatDate(item.event?.departureDate),
        time: item.event?.departureDate
          ? new Date(item.event.departureDate).toLocaleTimeString("en-GB", {
              hour: "2-digit",
              minute: "2-digit",
            })
          : "-",
        seats: Array.isArray(item.seats) ? item.seats.join(", ") : item.seats || "-",
        // Added explicit status check for softDelete
        status: item.softDelete ? "CANCELLED" : (item.status || "BOOKED"),
        capacity: item.event?.capacity || 0,
      }));

      setBookings(formatted);
      setFilteredBookings(formatted);
    } catch (error) {
      console.error("Network or Mapping Error:", error);
      setBookings([]);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  /* ================= FILTER LOGIC ================= */
  useEffect(() => {
    let temp = [...bookings];
    if (searchTerm.trim()) {
      temp = temp.filter(
        (b) =>
          b.id.toString().includes(searchTerm) ||
          b.user?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          b.train?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (statusFilter) {
      temp = temp.filter((b) => b.status === statusFilter);
    }
    if (trainFilter) {
      temp = temp.filter((b) => b.train === trainFilter);
    }
    setFilteredBookings(temp);
  }, [searchTerm, statusFilter, trainFilter, bookings]);

  /* ================= ACTIONS ================= */
  const openEditModal = (booking) => {
  // Get all bookings for same train, date and time (ignore cancelled)
  const sameTripBookings = bookings.filter(
    (b) =>
      b.train === booking.train &&
      b.date === booking.date &&
      b.time === booking.time &&
      b.status !== "CANCELLED"
  );

  // Collect all seats from those bookings
  const allSeats = sameTripBookings.flatMap((b) =>
    b.seats && b.seats !== "-"
      ? b.seats.split(",").map((s) => s.trim())
      : []
  );

  setSelectedBooking({
    ...booking,
    allSeats,      // needed for gray (already booked) seats
    capacity: booking.capacity,  // change if your train capacity is different
  });

  setIsEditOpen(true);
};


  const closeModal = () => {
    setIsEditOpen(false);
    setSelectedBooking(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSelectedBooking((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (data) => {
    try {
      await ApiService.put(`/tickets/update/${data.id}`, data);
      loadTickets();
      closeModal();
    } catch (err) {
      console.error("Update failed", err);
    }
  };

  const deleteBooking = async (booking) => {
    if (window.confirm("Are you sure you want to delete this booking?")) {
      await ApiService.delete(`/tickets/delete/${booking.id}`);
      loadTickets();
    }
  };

  const handleExport = async (data) => {
    try {
      const response = await ApiService.postBlob("/tickets/export/excel", data);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = "train_bookings.xlsx";
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Export failed", err);
    }
  };

  const uniqueTrains = [...new Set(bookings.map((b) => b.train))];
  const statusOptions = [
    { value: "", label: "All Status" },
    { value: "BOOKED", label: "Booked" },
    { value: "CANCELLED", label: "Cancelled" }
  ];

  return (
    <div className="w-full p-6 bg-gray-50 min-h-screen">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Train Trip Bookings</h1>
        <p className="text-gray-500 mt-1">View and manage all train ticket bookings</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex items-center">
            <Search size={18} className="absolute left-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search ID, passenger or train..."
              className="pl-10 pr-5 py-2 rounded-full border border-gray-200 bg-white shadow-sm w-72 focus:outline-none focus:ring-2 focus:ring-orange-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="appearance-none px-5 py-2 pr-10 rounded-full border bg-white shadow-sm focus:outline-none"
            >
              {statusOptions.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
            <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
          <div className="relative">
            <select
              value={trainFilter}
              onChange={(e) => setTrainFilter(e.target.value)}
              className="appearance-none px-5 py-2 pr-10 rounded-full border bg-white shadow-sm focus:outline-none"
            >
              <option value="">All Trains</option>
              {uniqueTrains.map((train, index) => 
                train && <option key={index} value={train}>{train}</option>
              )}
            </select>
            <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
        </div>
        <button
          onClick={() => handleExport(filteredBookings)}
          className="flex items-center gap-2 px-5 py-2 rounded-full border bg-white shadow-sm hover:bg-gray-50 transition"
        >
          <Download size={16} /> Export
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-orange-50 text-gray-800 font-semibold">
              <tr>
                <th className="p-4 text-left">Booking ID</th>
                <th className="p-4 text-left">Passenger</th>
                <th className="p-4 text-left">Train</th>
                <th className="p-4 text-left">Route</th>
                <th className="p-4 text-left">Date</th>
                <th className="p-4 text-left">Time</th>
                <th className="p-4 text-left">Seats</th>
                <th className="p-4 text-left">Status</th> 
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.length > 0 ? (
                filteredBookings.map((b) => (
                  <tr key={b.id} className="border-b last:border-b-0 hover:bg-gray-50 transition">
                    <td className="p-4 font-medium">{b.id}</td>
                    <td className="p-4">{b.user}</td>
                    <td className="p-4">{b.train}</td>
                    <td className="p-4 text-gray-600">{b.origin} → {b.destination}</td>
                    <td className="p-4">{b.date}</td>
                    <td className="p-4">{b.time}</td>
                    <td className="p-4 font-mono text-xs">{b.seats}</td>
                    {/* New Status Body Cell */}
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        b.status === "CANCELLED" 
                          ? "bg-red-100 text-red-600 border border-red-200" 
                          : "bg-green-100 text-green-600 border border-green-200"
                      }`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex justify-center gap-3">
                        <button
                          onClick={() => openEditModal(b)}
                          className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition"
                          title="Edit Booking"
                        >
                          <Pencil size={18} />
                        </button>
                        <button
                          onClick={() => deleteBooking(b)}
                          className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition"
                          title="Cancel Booking"
                        >
                          <XCircle size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" className="p-10 text-center text-gray-400">
                    No bookings found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isEditOpen && (
        <EditBookingModal
          isEditOpen={isEditOpen}
          selectedBooking={selectedBooking}
          closeModal={closeModal}
          handleChange={handleChange}
          handleSave={handleSave}
        />
      )}
    </div>
  );
}