import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { Trash2, Clock, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

const Profile = () => {
    const { user, syncUser } = useContext(AuthContext);
    const [profile, setProfile] = useState(null);
    const [mySkills, setMySkills] = useState([]);
    const [requests, setRequests] = useState({ incoming: [], outgoing: [] });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfileData = async () => {
            try {
                const token = JSON.parse(localStorage.getItem('user'))?.token;
                const config = { headers: { Authorization: `Bearer ${token}` } };

                const [profileRes, skillsRes, requestsRes] = await Promise.all([
                    axios.get('http://localhost:5000/api/auth/profile', config),
                    axios.get('http://localhost:5000/api/skills', config),
                    axios.get('http://localhost:5000/api/skills/requests/me', config)
                ]);

                setProfile(profileRes.data);
                syncUser(profileRes.data);
                // Filter only my skills from all skills
                setMySkills(skillsRes.data.filter(s => s.user && s.user._id === profileRes.data._id));
                setRequests(requestsRes.data);
            } catch (err) {
                console.error(err);
                toast.error("Failed to load profile data");
            } finally {
                setLoading(false);
            }
        };

        if (user?.token) {
            fetchProfileData();
        } else {
            setLoading(false);
        }
    }, [user?.token, syncUser]);

    const handleDeleteSkill = async (id) => {
        if (!window.confirm("Are you sure you want to delete this skill?")) return;
        
        try {
            const token = JSON.parse(localStorage.getItem('user'))?.token;
            await axios.delete(`http://localhost:5000/api/skills/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMySkills(mySkills.filter(skill => skill._id !== id));
            toast.success("Skill deleted successfully");
        } catch (err) {
            toast.error(err.response?.data?.message || "Error deleting skill");
        }
    };

    const handleUpdateStatus = async (requestId, newStatus) => {
        try {
            const token = JSON.parse(localStorage.getItem('user'))?.token;
            await axios.put(`http://localhost:5000/api/skills/requests/${requestId}`, 
                { status: newStatus },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            
            // Refresh requests
            const res = await axios.get('http://localhost:5000/api/skills/requests/me', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setRequests(res.data);
            
            // If completed, refresh profile to get new time credits
            if (newStatus === 'completed') {
                const profileRes = await axios.get('http://localhost:5000/api/auth/profile', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setProfile(profileRes.data);
                syncUser(profileRes.data);
            }

            toast.success(`Request marked as ${newStatus}`);
        } catch (err) {
            toast.error(err.response?.data?.message || "Error updating request");
        }
    };

    if (loading) return <div className="p-8 text-center text-zinc-400">Loading profile...</div>;
    if (!profile) return <div className="p-8 text-center text-zinc-400">Please login to view profile.</div>;

    return (
        <motion.div 
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
        >
            <div className="bg-[#131417] rounded-xl border border-zinc-800 p-8 mb-8">
                <h1 className="text-3xl font-bold text-zinc-100 mb-1.5">My Profile</h1>
                <p className="text-zinc-400 mb-6 text-sm">{profile.email} • {profile.location}</p>
                <div className="flex gap-4">
                    <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-4 flex items-center gap-3">
                        <Clock className="text-emerald-400" />
                        <div>
                            <div className="text-xs text-zinc-400 font-medium">Time Credits</div>
                            <div className="text-xl font-bold text-zinc-100">{profile.timeCredits} hrs</div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Incoming Requests */}
                <div>
                    <h2 className="text-xl font-bold text-zinc-100 mb-4">Incoming Requests</h2>
                    {requests.incoming.length === 0 ? (
                        <p className="text-zinc-400 bg-[#131417] border border-zinc-800 p-4 rounded-xl text-sm">No one has requested your skills yet.</p>
                    ) : (
                        <div className="space-y-4">
                            {requests.incoming.map(req => (
                                <div key={req._id} className="bg-[#131417] p-5 rounded-xl border border-zinc-800 flex justify-between items-center">
                                    <div>
                                        <h3 className="font-semibold text-zinc-100">{req.skill?.title}</h3>
                                        <p className="text-sm text-zinc-400">Requested by: <span className="font-medium text-zinc-200">{req.requester?.name}</span></p>
                                        <span className={`inline-block mt-2 px-2.5 py-0.5 text-xs rounded-md font-medium border ${
                                            req.status === 'pending' ? 'bg-amber-500/10 text-amber-300 border-amber-500/20' :
                                            req.status === 'accepted' ? 'bg-sky-500/10 text-sky-300 border-sky-500/20' :
                                            req.status === 'completed' ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' :
                                            'bg-red-500/10 text-red-300 border-red-500/20'
                                        }`}>
                                            {req.status.charAt(0).toUpperCase() + req.status.slice(1)}
                                        </span>
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        {req.status === 'pending' && (
                                            <>
                                                <button onClick={() => handleUpdateStatus(req._id, 'accepted')} className="text-xs font-semibold bg-zinc-100 text-zinc-950 px-3 py-1.5 rounded-lg hover:bg-white transition cursor-pointer">Accept</button>
                                                <button onClick={() => handleUpdateStatus(req._id, 'rejected')} className="text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/20 px-3 py-1.5 rounded-lg hover:bg-red-500/20 transition cursor-pointer">Reject</button>
                                            </>
                                        )}
                                        {req.status === 'accepted' && (
                                            <button onClick={() => handleUpdateStatus(req._id, 'completed')} className="text-xs font-semibold bg-emerald-600 text-white px-3 py-1.5 rounded-lg hover:bg-emerald-500 transition flex items-center gap-1 cursor-pointer">
                                                <CheckCircle size={14} /> Mark Completed
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Outgoing Requests */}
                <div>
                    <h2 className="text-xl font-bold text-zinc-100 mb-4">My Requests</h2>
                    {requests.outgoing.length === 0 ? (
                        <p className="text-zinc-400 bg-[#131417] border border-zinc-800 p-4 rounded-xl text-sm">You haven't requested any skills yet.</p>
                    ) : (
                        <div className="space-y-4">
                            {requests.outgoing.map(req => (
                                <div key={req._id} className="bg-[#131417] p-5 rounded-xl border border-zinc-800">
                                    <h3 className="font-semibold text-zinc-100">{req.skill?.title}</h3>
                                    <p className="text-sm text-zinc-400">Provider: <span className="font-medium text-zinc-200">{req.provider?.name}</span></p>
                                    <span className={`inline-block mt-2 px-2.5 py-0.5 text-xs rounded-md font-medium border ${
                                        req.status === 'pending' ? 'bg-amber-500/10 text-amber-300 border-amber-500/20' :
                                        req.status === 'accepted' ? 'bg-sky-500/10 text-sky-300 border-sky-500/20' :
                                        req.status === 'completed' ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' :
                                        'bg-red-500/10 text-red-300 border-red-500/20'
                                    }`}>
                                        Status: {req.status.charAt(0).toUpperCase() + req.status.slice(1)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* My Skills */}
            <div className="mt-12">
                <h2 className="text-xl font-bold text-zinc-100 mb-4">My Offered Skills</h2>
                {mySkills.length === 0 ? (
                    <p className="text-zinc-400 bg-[#131417] border border-zinc-800 p-4 rounded-xl text-sm">You haven't listed any skills yet.</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {mySkills.map(skill => (
                            <div key={skill._id} className="bg-[#131417] p-6 rounded-xl border border-zinc-800 relative group hover:border-zinc-700 transition-colors">
                                <button 
                                    onClick={() => handleDeleteSkill(skill._id)}
                                    className="absolute top-4 right-4 text-zinc-500 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
                                    title="Delete Skill"
                                >
                                    <Trash2 size={17} />
                                </button>
                                <div className="text-xs font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 inline-block px-2.5 py-0.5 rounded-md mb-3">{skill.category}</div>
                                <h3 className="text-lg font-semibold text-zinc-100 mb-2">{skill.title}</h3>
                                <p className="text-zinc-400 text-sm">{skill.description}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default Profile;
