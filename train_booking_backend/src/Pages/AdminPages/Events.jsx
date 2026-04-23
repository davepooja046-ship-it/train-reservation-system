import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Calendar,
  Clock, 
  Users,
  TrainFront,
  DollarSign,
  X,
  MapPin
} from "lucide-react";

import { ApiService } from "../../Services/ApiService";

const AdminEvents = () => {
  const [events, setEvents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  
  const [formData, setFormData] = useState({
    trainName: "",
    originCity: "",
    destinationCity: "",
    travelDate: "",
    departureTime: "",
    arrivalTime: "",
    seatCapacity: 100,
    price: 0,
    status: "CONFIRMED"
  });

  const loadEvents = async () => {
    const res = await ApiService.post("/events/list", {
      isAdminEvent: true,
      isEventPage: true
    });
    setEvents(res.data.events);
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const openAddModal = () => {
    setEditingEvent(null);
    setFormData({
      trainName: "",
      originCity: "",
      destinationCity: "",
      travelDate: "",
      departureTime: "",
      arrivalTime: "",
      seatCapacity: 100,
      price: 0,
      status: "CONFIRMED"
    });
    setShowModal(true);
  };

  const openEditModal = (event) => {
    setEditingEvent(event);
    const dateObj = new Date(event.departureDate);
    const datePart = dateObj.toISOString().split('T')[0]; // YYYY-MM-DD
    const timePart = dateObj.toTimeString().slice(0, 5);  // HH:mm

    setFormData({ 
      ...event, 
      travelDate: datePart, 
      departureTime: timePart,
      arrivalTime: event.arrivalTime ? event.arrivalTime.slice(0, 5) : "" 
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    const combinedDeparture = `${formData.travelDate}T${formData.departureTime}:00`;
    
    const finalData = {
      ...formData,
      departureDate: combinedDeparture,
    };

    if (editingEvent) {
      await ApiService.put(`/events/${editingEvent.id}`, finalData);
    } else {
      await ApiService.post("/events", finalData);
    }
    setShowModal(false);
    loadEvents();
  };

  const handleDelete = async (id) => {
    if(window.confirm("Are you sure you want to delete this trip?")) {
      await ApiService.delete(`/events/${id}`);
      loadEvents();
    }
  };

  const toggleStatus = async (event) => {
    await ApiService.put(`/events/${event.id}`, { active: !event.active });
    loadEvents();
  };

  return (
    <div className="p-10 bg-[#F0F4F8] min-h-screen">
      {/* Header Section */}
      <div className="flex justify-between items-center mb-10 max-w-7xl mx-auto">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Manage Trips</h1>
          <p className="text-slate-500 mt-1 font-medium">Administrative control for train schedules</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 bg-[#FF6B00] text-white px-8 py-4 rounded-3xl hover:bg-[#e66000] transition-all font-bold shadow-xl shadow-orange-200"
        >
          <Plus size={22} strokeWidth={3} /> Add Trip
        </button>
      </div>

      {/* Grid of Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-7xl mx-auto">
        {events.map((event) => {
          const progress = ((parseInt(event.bookedSeats || 0) / event.seatCapacity) * 100).toFixed(1);
          const dateObj = new Date(event.departureDate);
          const displayDate = dateObj.toLocaleDateString('en-GB');
          const displayDepTime = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          const displayArrTime = event.arrivalTime ? event.arrivalTime.slice(0, 5) : "--:--";

          return (
            <div key={event.id} className="bg-blue p-3 rounded-[4rem] shadow-sm border border-slate-100">
              <div className="bg-[#EBF3FF] p-10 rounded-[3.5rem]">
                <div className="flex justify-between items-start mb-8">
                  <div>
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${event.active ? 'bg-green-100 text-green-600' : 'bg-slate-200 text-slate-500'}`}>
                      {event.status} ({event.active ? 'Active' : 'Offline'})
                    </span>   
                    <h2 className="font-black text-3xl text-slate-900 mt-3">{event.trainName}</h2>
                    <div className="flex items-center gap-2 text-slate-500 font-bold mt-2">
                        <MapPin size={16} className="text-[#FF6B00]" />
                        <span>{event.originCity} to {event.destinationCity}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => openEditModal(event)} className="p-3 bg-white text-blue-500 rounded-2xl shadow-sm hover:bg-blue-50 transition-colors">
                      <Pencil size={20} />
                    </button>
                    <button onClick={() => handleDelete(event.id)} className="p-3 bg-white text-red-400 rounded-2xl shadow-sm hover:bg-red-50 transition-colors">
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white p-5 rounded-3xl">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Travel Date</p>
                    <div className="flex items-center gap-3">
                        <Calendar size={18} className="text-blue-500" />
                        <span className="text-slate-900 font-black text-sm">{displayDate}</span>
                    </div>
                  </div>
                  <div className="bg-white p-5 rounded-3xl">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Departure</p>
                    <div className="flex items-center gap-3">
                        <Clock size={18} className="text-purple-500" />
                        <span className="text-slate-900 font-black text-sm">{displayDepTime}</span>
                    </div>
                  </div>
                  <div className="bg-white p-5 rounded-3xl">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Arrival Time</p>
                    <div className="flex items-center gap-3">
                        <Clock size={18} className="text-emerald-500" />
                        <span className="text-slate-900 font-black text-sm">{displayArrTime}</span>
                    </div>
                  </div>
                  <div className="bg-white p-5 rounded-3xl">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Ticket Price</p>
                    <div className="flex items-center gap-3">
                        <DollarSign size={18} className="text-green-500" />
                        <span className="text-slate-900 font-black text-sm">${event.price}</span>
                    </div>
                  </div>
                </div>

                {/* Progress */}
                <div className="mt-10 px-2">
                  <div className="flex justify-between items-end mb-3">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Booking Progress</p>
                    <span className="text-sm font-black text-slate-900">{progress}%</span>
                  </div>
                  <div className="h-2.5 bg-white rounded-full overflow-hidden">
                    <div className="h-full bg-[#FF6B00] transition-all duration-700" style={{ width: `${progress}%` }} />
                  </div>
                </div>

                {/* Footer Toggle */}
                <div className="flex justify-between items-center mt-10 p-5 bg-white/40 rounded-[2rem] border border-white/60">
                  <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest ml-2">Enable Booking</span>
                  <button
                    onClick={() => toggleStatus(event)}
                    className={`w-14 h-7 rounded-full transition-all relative ${event.active ? "bg-[#FF6B00]" : "bg-slate-300"}`}
                  >
                    <div className={`w-5 h-5 bg-white rounded-full absolute top-1 transition-transform shadow-md ${event.active ? "left-8" : "left-1"}`} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white p-10 rounded-[3rem] w-full max-w-xl relative shadow-2xl border-none max-h-[90vh] overflow-y-auto">
            <button onClick={() => setShowModal(false)} className="absolute top-8 right-8 text-slate-300 hover:text-slate-600 transition-colors">
              <X size={28} />
            </button>
            <h2 className="text-4xl font-black mb-8 text-slate-900 tracking-tight">{editingEvent ? "Edit Trip" : "New Trip"}</h2>
            
            <div className="space-y-5 text-left">
              <div>
                <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest ml-4">Train Name</label>
                <div className="relative flex items-center">
                  <span className="absolute left-5 text-slate-400 border-r pr-3 border-slate-200"><TrainFront size={18} /></span>
                  <input
                    value={formData.trainName}
                    onChange={(e) => setFormData({ ...formData, trainName: e.target.value })}
                    className="w-full p-4 pl-16 bg-[#F8FAFC] border-none rounded-2xl outline-none font-bold text-lg text-slate-700"
                    placeholder="Express Name"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest ml-4">Origin</label>
                  <div className="relative flex items-center">
                    <MapPin size={18} className="absolute left-4 text-[#FF6B00] pointer-events-none" />
                    <input 
                      value={formData.originCity} 
                      onChange={(e) => setFormData({ ...formData, originCity: e.target.value })} 
                      className="w-full p-4 pl-12 bg-[#F8FAFC] border-none rounded-2xl outline-none font-bold text-slate-700" 
                      placeholder="City A"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest ml-4">Destination</label>
                  <div className="relative flex items-center">
                    <MapPin size={18} className="absolute left-4 text-[#FF6B00] pointer-events-none" />
                    <input 
                      value={formData.destinationCity} 
                      onChange={(e) => setFormData({ ...formData, destinationCity: e.target.value })} 
                      className="w-full p-4 pl-12 bg-[#F8FAFC] border-none rounded-2xl outline-none font-bold text-slate-700" 
                      placeholder="City B"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest ml-4">Travel Date</label>
                <div className="relative flex items-center">
                  <Calendar size={18} className="absolute left-4 text-blue-500 pointer-events-none" />
                  <input 
                    type="date" 
                    value={formData.travelDate} 
                    onChange={(e) => setFormData({ ...formData, travelDate: e.target.value })} 
                    className="w-full p-4 pl-12 bg-[#F8FAFC] border-none rounded-2xl outline-none font-bold text-slate-700" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest ml-4">Departure Time</label>
                  <div className="relative flex items-center">
                    <Clock size={18} className="absolute left-4 text-purple-500 pointer-events-none" />
                    <input 
                      type="time" 
                      value={formData.departureTime} 
                      onChange={(e) => setFormData({ ...formData, departureTime: e.target.value })} 
                      className="w-full p-4 pl-12 bg-[#F8FAFC] border-none rounded-2xl outline-none font-bold text-slate-700" 
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest ml-4">Arrival Time</label>
                  <div className="relative flex items-center">
                    <Clock size={18} className="absolute left-4 text-emerald-500 pointer-events-none" />
                    <input 
                      type="time" 
                      value={formData.arrivalTime} 
                      onChange={(e) => setFormData({ ...formData, arrivalTime: e.target.value })} 
                      className="w-full p-4 pl-12 bg-[#F8FAFC] border-none rounded-2xl outline-none font-bold text-slate-700" 
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest ml-4">Capacity</label>
                  <div className="relative flex items-center">
                    <Users size={18} className="absolute left-4 text-amber-500" />
                    <input 
                      type="number" 
                      value={formData.seatCapacity} 
                      onChange={(e) => setFormData({ ...formData, seatCapacity: e.target.value })} 
                      className="w-full p-4 pl-12 bg-[#F8FAFC] border-none rounded-2xl outline-none font-bold text-slate-700" 
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest ml-4">Price ($)</label>
                  <div className="relative flex items-center">
                    <DollarSign size={18} className="absolute left-4 text-green-600" />
                    <input 
                      type="number" 
                      value={formData.price} 
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })} 
                      className="w-full p-4 pl-12 bg-[#F8FAFC] border-none rounded-2xl outline-none font-bold text-slate-700" 
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-6">
                <button onClick={() => setShowModal(false)} className="flex-1 py-5 bg-[#EEF2FF] text-[#6366F1] rounded-[2rem] font-bold hover:bg-[#E0E7FF] transition-colors">Cancel</button>
                <button onClick={handleSave} className="flex-[1.5] py-5 bg-[#FF6B00] text-white rounded-[2rem] font-bold shadow-xl shadow-orange-100 active:scale-95 transition-all">
                  {editingEvent ? "Save Changes" : "Save"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminEvents;