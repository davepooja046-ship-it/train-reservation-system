import { useEffect, useState } from "react";
import { User, Mail, Phone, Calendar, Save, Edit2 } from "lucide-react";
import { ApiService } from "../../Services/ApiService.js";

const Profile = () => {
    const [user, setUser] = useState(null);
    const [formData, setFormData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    
    const id = JSON.parse(localStorage.getItem('authDetail-tickethub')).id;

    const getUserProfile = async () => {
        try {
            setLoading(true);
            const response = await ApiService.get(`/users/${id}`);
            setUser(response.data);
            setFormData({
                name: response.data.name,
                email: response.data.email,
                memberSince: response.data.createdAt.split("T")[0],
                phone: response.data.phone
            });
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getUserProfile();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSave = async () => {
        await ApiService.put(`/users/update/${id}`, formData);
        setIsEditing(false);
        getUserProfile(); 
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[url('/bg3.jpg')] bg-cover flex items-center justify-center">
                <div className="text-white font-black uppercase tracking-[0.3em] animate-pulse">Loading Profile...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen p-8 bg-[url('/bg3.jpg')] bg-cover bg-center bg-no-repeat bg-fixed flex items-center justify-center">
            <div className="w-full max-w-xl bg-black/70 backdrop-blur-2xl rounded-[3rem] border border-white/10 p-10 shadow-2xl relative overflow-hidden">
                
                {/* Header Section */}
                <div className="flex justify-between items-start mb-8 relative z-10">
                    <div>
                        <h2 className="text-xl font-black text-white flex items-center gap-2 uppercase tracking-tight">
                            <User className="text-orange-500" size={22} />
                            Personal Information
                        </h2>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Update your personal details</p>
                    </div>

                    {isEditing ? (
                        <button
                            onClick={handleSave}
                            className="flex items-center gap-2 bg-orange-600 text-white px-6 py-2.5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-orange-500 transition-all shadow-lg shadow-orange-900/40"
                        >
                            <Save size={16} /> Save
                        </button>
                    ) : (
                        <button
                            onClick={() => setIsEditing(true)}
                            className="flex items-center gap-2 border border-orange-500 text-orange-500 px-5 py-2.5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-orange-500/10 transition-all"
                        >
                            <Edit2 size={16} /> Edit Profile
                        </button>
                    )}
                </div>

                {/* Profile Center Avatar Area */}
                <div className="flex flex-col items-center text-center mt-5 mb-10 relative z-10">
                    <div className="w-20 h-20 rounded-3xl bg-yellow-600 flex items-center justify-center text-white text-2xl font-black shadow-xl border border-white/20">
                        {user?.initials || user?.name?.charAt(0)}
                    </div>

                    <h3 className="text-2xl font-black text-white mt-4 tracking-tight">{user?.name}</h3>
                    <p className="text-sm text-gray-400 font-medium">{user?.email || "Email"}</p>

                    <div className="flex gap-2 mt-4">
                        <span className="px-4 py-1.5 rounded-full text-[10px] font-black bg-orange-500/20 text-orange-400 border border-orange-500/30 uppercase tracking-widest">
                            {user?.role || "Member"}
                        </span>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="flex justify-center gap-12 mb-10 pb-8 border-b border-white/5 relative z-10">
                    <div className="text-center">
                        <p className="text-3xl font-black text-white tabular-nums">{user?.totalBookings || 0}</p>
                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Bookings</p>
                    </div>
                    <div className="text-center">
                        <p className="text-3xl font-black text-white tabular-nums">{user?.cancelledBookings || 0}</p>
                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Cancelled</p>
                    </div>
                </div>

                {/* Editable Fields Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                    <div className="space-y-2">
                        <label className="flex items-center gap-2 text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">
                            <User size={14} className="text-orange-500" /> Full Name
                        </label>
                        <input
                            type="text"
                            name="name"
                            value={formData?.name}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className="w-full px-4 py-3 rounded-2xl border border-white/10 bg-white/5 text-white font-bold text-sm focus:outline-none focus:border-orange-500/50 disabled:opacity-50 transition-all"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="flex items-center gap-2 text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">
                            <Mail size={14} className="text-orange-500" /> Email Address
                        </label>
                        <input
                            type="email"
                            name="email"
                            value={formData?.email}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className="w-full px-4 py-3 rounded-2xl border border-white/10 bg-white/5 text-white font-bold text-sm focus:outline-none focus:border-orange-500/50 disabled:opacity-50 transition-all"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="flex items-center gap-2 text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">
                            <Calendar size={14} className="text-orange-500" /> Member Since
                        </label>
                        <input
                            type="date"
                            name="memberSince"
                            value={formData?.memberSince}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className="w-full px-4 py-3 rounded-2xl border border-white/10 bg-white/5 text-white font-bold text-sm focus:outline-none focus:border-orange-500/50 disabled:opacity-50 transition-all"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="flex items-center gap-2 text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">
                            <Phone size={14} className="text-orange-500" /> Mobile Number
                        </label>
                        <input
                            type="text"
                            name="phone"
                            value={formData?.phone}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className="w-full px-4 py-3 rounded-2xl border border-white/10 bg-white/5 text-white font-bold text-sm focus:outline-none focus:border-orange-500/50 disabled:opacity-50 transition-all"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;