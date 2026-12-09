import { useState, useContext } from "react";
import AuthContext from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { User, Mail, Lock, MapPin, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

const Register = () => {
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    location: ""
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); 
    setLoading(true);
    const result = await register(
      formData.name,
      formData.email,
      formData.password,
      formData.location
    );
    setLoading(false);
    
    if (result.success) {
      toast.success("Account created successfully!");
      navigate("/"); 
    } else {
      toast.error(result.error || "Registration failed"); 
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35 }}
        className="max-w-md w-full space-y-8 bg-[#131417] border border-zinc-800 p-8 sm:p-10 rounded-2xl shadow-2xl shadow-black/40"
      >
        <div className="text-center">
          <h2 className="text-2xl font-bold text-zinc-100 tracking-tight">Join the Community</h2>
          <p className="mt-2 text-sm text-zinc-400">
            Start earning time credits today
          </p>
        </div>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500 group-focus-within:text-zinc-200 transition-colors">
                <User className="h-4 w-4" />
              </div>
              <input
                name="name"
                type="text"
                required
                className="appearance-none block w-full pl-10 px-4 py-3 border border-zinc-800 rounded-lg placeholder-zinc-500 text-zinc-100 focus:outline-none focus:border-zinc-600 bg-[#0B0C0E] sm:text-sm transition-colors"
                placeholder="Full Name"
                onChange={handleChange}
              />
            </div>

            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500 group-focus-within:text-zinc-200 transition-colors">
                <Mail className="h-4 w-4" />
              </div>
              <input
                name="email"
                type="email"
                required
                className="appearance-none block w-full pl-10 px-4 py-3 border border-zinc-800 rounded-lg placeholder-zinc-500 text-zinc-100 focus:outline-none focus:border-zinc-600 bg-[#0B0C0E] sm:text-sm transition-colors"
                placeholder="Email address"
                onChange={handleChange}
              />
            </div>

            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500 group-focus-within:text-zinc-200 transition-colors">
                <Lock className="h-4 w-4" />
              </div>
              <input
                name="password"
                type="password"
                required
                className="appearance-none block w-full pl-10 px-4 py-3 border border-zinc-800 rounded-lg placeholder-zinc-500 text-zinc-100 focus:outline-none focus:border-zinc-600 bg-[#0B0C0E] sm:text-sm transition-colors"
                placeholder="Password (min 6 chars)"
                onChange={handleChange}
              />
            </div>

            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500 group-focus-within:text-zinc-200 transition-colors">
                <MapPin className="h-4 w-4" />
              </div>
              <input
                name="location"
                type="text"
                required
                className="appearance-none block w-full pl-10 px-4 py-3 border border-zinc-800 rounded-lg placeholder-zinc-500 text-zinc-100 focus:outline-none focus:border-zinc-600 bg-[#0B0C0E] sm:text-sm transition-colors"
                placeholder="Neighborhood (e.g. Downtown)"
                onChange={handleChange}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="group relative w-full flex justify-center items-center py-3 px-4 border border-transparent text-sm font-semibold rounded-lg text-zinc-950 bg-zinc-100 hover:bg-white focus:outline-none transition-colors disabled:opacity-60 cursor-pointer"
          >
            {loading ? "Creating Account..." : "Create Account"}
            {!loading && <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />}
          </button>
        </form>

        <div className="text-center mt-6">
          <p className="text-sm text-zinc-400">
            Already have an account?{' '}
            <Link to="/login" className="text-zinc-100 hover:text-emerald-400 font-semibold transition-colors">
              Sign in instead
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;