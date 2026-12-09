import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { ArrowLeft, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

const AddSkill = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ title: "", description: "", category: "Other", location: "" });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const user = JSON.parse(localStorage.getItem("user"));
            const token = user?.token;

            if (!token) {
                toast.error("You must be logged in.");
                setLoading(false);
                return;
            }

            const config = {
                headers: { Authorization: `Bearer ${token}` },
            };

            await axios.post("http://localhost:5000/api/skills", formData, config);
            
            toast.success("Skill listed successfully!");
            navigate("/");

        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to list skill");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[calc(100vh-64px)] bg-transparent py-10 px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mx-auto">
                <button onClick={() => navigate('/')} className="flex items-center text-zinc-400 hover:text-zinc-100 mb-6 transition-colors text-sm font-medium cursor-pointer">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Dashboard
                </button>

                <motion.div 
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35 }}
                    className="bg-[#131417] rounded-2xl shadow-2xl shadow-black/40 overflow-hidden border border-zinc-800"
                >
                    <div className="bg-[#181A1E] border-b border-zinc-800 px-8 py-7">
                        <h2 className="text-2xl font-bold text-zinc-100">Offer a Skill</h2>
                        <p className="text-zinc-400 text-sm mt-1">Share your talent and earn time credits.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="p-8 space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-zinc-300 mb-2">Skill Title</label>
                            <input 
                                type="text" 
                                name="title" 
                                required 
                                placeholder="e.g. Basic Plumbing Fixes" 
                                className="w-full px-4 py-3 rounded-lg border border-zinc-800 focus:border-zinc-600 outline-none transition-colors placeholder-zinc-500 text-zinc-100 bg-[#0B0C0E]" 
                                onChange={handleChange} 
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-zinc-300 mb-2">Category</label>
                            <div className="relative">
                                <select 
                                    name="category" 
                                    className="w-full px-4 py-3 rounded-lg border border-zinc-800 focus:border-zinc-600 outline-none transition-colors text-zinc-100 bg-[#0B0C0E] appearance-none cursor-pointer" 
                                    onChange={handleChange}
                                >
                                    <option value="Other">Select a Category</option>
                                    <option value="Education">Education and Tutoring</option>
                                    <option value="Household">Household and Repairs</option>
                                    <option value="Tech">Tech Support</option>
                                    <option value="Art">Art and Creative</option>
                                    <option value="Sports">Sports</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-zinc-300 mb-2">Description</label>
                            <textarea 
                                name="description" 
                                required 
                                rows="4" 
                                placeholder="Describe what you can help with..." 
                                className="w-full px-4 py-3 rounded-lg border border-zinc-800 focus:border-zinc-600 outline-none transition-colors resize-none placeholder-zinc-500 text-zinc-100 bg-[#0B0C0E]" 
                                onChange={handleChange}
                            ></textarea>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-zinc-300 mb-2">Location (Optional)</label>
                            <input 
                                type="text" 
                                name="location" 
                                placeholder="Leave blank to use your profile location" 
                                className="w-full px-4 py-3 rounded-lg border border-zinc-800 focus:border-zinc-600 outline-none transition-colors placeholder-zinc-500 text-zinc-100 bg-[#0B0C0E]" 
                                onChange={handleChange} 
                            />
                        </div>
                        
                        <div className="pt-2">
                            <button 
                                type="submit" 
                                disabled={loading} 
                                className="w-full flex justify-center items-center bg-zinc-100 hover:bg-white text-zinc-950 font-semibold py-3.5 rounded-lg transition-colors disabled:opacity-60 group cursor-pointer"
                            >
                                {loading ? "Posting..." : "Post Skill to Community"}
                                {!loading && <CheckCircle className="ml-2 h-4 w-4 group-hover:scale-105 transition-transform" />}
                            </button>
                        </div>
                    </form>
                </motion.div>
            </div>
        </div>
    );
};

export default AddSkill;