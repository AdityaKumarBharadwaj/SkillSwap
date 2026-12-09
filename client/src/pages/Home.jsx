import { useContext, useEffect, useState } from "react";
import AuthContext from "../context/AuthContext";
import { Clock, MapPin, Search, PlusCircle, Star, User, Zap, Shield, ArrowRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import heroVideo from "../assets/hero_bg-video.mp4";
import axios from "axios";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

const Home = () => {
  const { user, refreshUser } = useContext(AuthContext);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [requestingId, setRequestingId] = useState(null);
  const navigate = useNavigate();

  // Fetch Skills
  const fetchSkills = async () => {
    try {
      const { data } = await axios.get("http://localhost:5000/api/skills");
      setSkills(data);
    } catch (error) {
      console.error("Error fetching skills:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
    if (user?.token) {
      refreshUser();
    }
  }, [user?.token, refreshUser]);

  const handleRequestSkill = async (skillId) => {
    if (!user) {
      toast.error("Please login to request a skill");
      navigate("/login");
      return;
    }

    try {
      setRequestingId(skillId);
      const token = JSON.parse(localStorage.getItem('user'))?.token;
      await axios.post(`http://localhost:5000/api/skills/${skillId}/request`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Skill requested successfully! Check your Profile.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to request skill");
    } finally {
      setRequestingId(null);
    }
  };

  // If not logged in, show the Landing Page
  if (!user) {
    return (
      <div className="bg-transparent">
        {/* Hero Section Wrapper */}
        <div className="relative bg-[#0B0C0E] min-h-screen border-b border-zinc-800/70">
          {/* Background Video */}
          <div className="absolute inset-0 w-full h-full overflow-hidden z-0">
            <video 
              autoPlay 
              loop 
              muted 
              playsInline
              className="w-full h-full object-cover opacity-30"
            >
              <source src={heroVideo} type="video/mp4" />
            </video>
            <div className="absolute inset-0 bg-gradient-to-b from-[#0B0C0E]/60 via-[#0B0C0E]/75 to-[#0B0C0E]"></div>
          </div>

          {/* Hero Section */}
          <div className="relative z-10 pt-14">
            <div className="py-24 sm:py-32 lg:pb-40">
              <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <div className="mx-auto max-w-2xl text-center">
                  <motion.h1 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="text-4xl font-bold tracking-tight text-zinc-100 sm:text-6xl"
                  >
                    Exchange Skills, <span className="text-emerald-400">Build Community.</span>
                  </motion.h1>
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3, duration: 0.8 }}
                    className="mt-6 text-lg leading-8 text-zinc-400"
                  >
                    The marketplace where time is the only currency. Teach what you love, learn what you need. Join thousands of neighbors exchanging value without spending a dime.
                  </motion.p>
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6, duration: 0.8 }}
                    className="mt-10 flex items-center justify-center gap-x-6"
                  >
                    <Link to="/register" className="rounded-lg bg-zinc-100 px-7 py-3.5 text-sm font-semibold text-zinc-950 hover:bg-white transition-colors">
                      Join the Neighborhood
                    </Link>
                    <a href="#how-it-works" className="text-sm font-semibold leading-6 text-zinc-300 flex items-center gap-1 group hover:text-white transition-colors">
                      Learn more <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </a>
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Section */}
        <div id="how-it-works" className="relative z-10 py-24 sm:py-32 bg-[#0B0C0E]">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="mx-auto max-w-2xl lg:text-center">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-emerald-400">Time is currency</h2>
              <p className="mt-2 text-3xl font-bold tracking-tight text-zinc-100 sm:text-4xl">Everything you need to exchange skills</p>
            </div>
            <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
              <dl className="grid max-w-xl grid-cols-1 gap-6 lg:max-w-none lg:grid-cols-3">
                <div className="flex flex-col bg-[#131417] p-8 rounded-xl border border-zinc-800">
                  <dt className="flex items-center gap-x-3 text-base font-semibold leading-7 text-zinc-100">
                    <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-zinc-800 text-emerald-400 border border-zinc-700/70">
                      <Clock className="h-5 w-5" />
                    </div>
                    Earn Time Credits
                  </dt>
                  <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-zinc-400">
                    <p className="flex-auto">For every hour you spend helping a neighbor, you earn one Time Credit. Everyone's time is valued equally.</p>
                  </dd>
                </div>
                <div className="flex flex-col bg-[#131417] p-8 rounded-xl border border-zinc-800">
                  <dt className="flex items-center gap-x-3 text-base font-semibold leading-7 text-zinc-100">
                    <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-zinc-800 text-emerald-400 border border-zinc-700/70">
                      <Search className="h-5 w-5" />
                    </div>
                    Find What You Need
                  </dt>
                  <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-zinc-400">
                    <p className="flex-auto">Use your earned credits to get help with anything from plumbing and guitar lessons to tech support.</p>
                  </dd>
                </div>
                <div className="flex flex-col bg-[#131417] p-8 rounded-xl border border-zinc-800">
                  <dt className="flex items-center gap-x-3 text-base font-semibold leading-7 text-zinc-100">
                    <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-zinc-800 text-emerald-400 border border-zinc-700/70">
                      <Shield className="h-5 w-5" />
                    </div>
                    Safe & Secure
                  </dt>
                  <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-zinc-400">
                    <p className="flex-auto">Our platform verifies users and facilitates a secure exchange system so you can swap skills with peace of mind.</p>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // LOGGED IN VIEW (DASHBOARD)
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
    >
      
      {/* --- SECTION 1: USER STATS --- */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-zinc-100 tracking-tight">Hello, {user.name}</h1>
        <p className="text-zinc-400 mt-1.5 text-sm">Here is what's happening in your neighborhood.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
        {/* Credit Card */}
        <div className="bg-[#131417] rounded-xl p-6 border border-emerald-500/25 hover:border-emerald-500/40 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <span className="bg-emerald-500/10 text-emerald-400 p-2 rounded-lg border border-emerald-500/20"><Clock className="h-5 w-5" /></span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/20">Time Bank</span>
          </div>
          <div className="text-4xl font-bold text-zinc-100 mb-1">{user.timeCredits} <span className="text-xl font-medium text-zinc-400">hrs</span></div>
          <div className="text-zinc-400 text-sm">Available balance</div>
        </div>

        {/* Location Card */}
        <div className="bg-[#131417] rounded-xl p-6 border border-zinc-800 hover:border-zinc-700 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <span className="bg-zinc-800 text-zinc-300 p-2 rounded-lg border border-zinc-700/70"><MapPin className="h-5 w-5" /></span>
          </div>
          <div className="text-2xl font-bold text-zinc-100 mb-1">{user.location}</div>
          <div className="text-zinc-400 text-sm">Current Neighborhood</div>
        </div>

        {/* Reputation Card */}
        <div className="bg-[#131417] rounded-xl p-6 border border-zinc-800 hover:border-zinc-700 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <span className="bg-amber-500/10 text-amber-400 p-2 rounded-lg border border-amber-500/20"><Star className="h-5 w-5" /></span>
          </div>
          <div className="text-2xl font-bold text-zinc-100 mb-1">Newcomer</div>
          <div className="text-zinc-400 text-sm">Complete 1st swap to level up</div>
        </div>
      </div>

      {/* --- SECTION 2: ACTIONS --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-12">
        <Link to="/add-skill" className="flex items-center p-5 bg-[#131417] border border-zinc-800 rounded-xl hover:border-zinc-600 transition-colors group">
          <div className="bg-zinc-800 text-emerald-400 p-3.5 rounded-lg border border-zinc-700/70 group-hover:bg-zinc-700/70 transition-colors mr-5">
            <PlusCircle className="h-6 w-6" />
          </div>
          <div className="text-left">
            <h3 className="text-base font-semibold text-zinc-100">Offer a Skill</h3>
            <p className="text-sm text-zinc-400">List what you can teach and earn credits</p>
          </div>
        </Link>

        <div className="flex items-center p-5 bg-[#131417] border border-zinc-800 rounded-xl hover:border-zinc-600 transition-colors group cursor-pointer">
          <div className="bg-zinc-800 text-zinc-300 p-3.5 rounded-lg border border-zinc-700/70 group-hover:bg-zinc-700/70 transition-colors mr-5">
            <Search className="h-6 w-6" />
          </div>
          <div className="text-left">
            <h3 className="text-base font-semibold text-zinc-100">Find Help</h3>
            <p className="text-sm text-zinc-400">Browse below to request a neighbor's skill</p>
          </div>
        </div>
      </div>

      {/* --- SECTION 3: SKILLS FEED --- */}
      <div>
        <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-zinc-100">Community Skills Feed</h2>
            <span className="text-sm text-zinc-400 font-medium">{skills.length} available</span>
        </div>
        
        {loading ? (
          <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-zinc-300"></div>
          </div>
        ) : skills.length === 0 ? (
          <div className="text-center py-16 bg-[#131417] rounded-xl border border-zinc-800">
            <p className="text-zinc-400 font-medium">No skills listed yet. Be the first!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {skills.map((skill) => (
              <motion.div 
                whileHover={{ y: -2 }}
                key={skill._id} 
                className="bg-[#131417] rounded-xl border border-zinc-800 hover:border-zinc-700 overflow-hidden transition-colors flex flex-col"
              >
                <div className="p-6 flex-grow">
                  <div className="flex justify-between items-start mb-4">
                    <span className={`px-2.5 py-1 rounded-md text-xs font-medium tracking-wide uppercase border
                      ${skill.category === 'Education' ? 'bg-sky-500/10 text-sky-300 border-sky-500/20' : 
                        skill.category === 'Household' ? 'bg-amber-500/10 text-amber-300 border-amber-500/20' :
                        skill.category === 'Tech' ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' :
                        'bg-zinc-800 text-zinc-300 border-zinc-700'}`}>
                      {skill.category}
                    </span>
                    <span className="text-xs font-medium text-zinc-500">
                      {new Date(skill.createdAt).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}
                    </span>
                  </div>
                  
                  <h3 className="text-lg font-semibold text-zinc-100 mb-2">{skill.title}</h3>
                  <p className="text-zinc-400 text-sm line-clamp-3 mb-4 leading-relaxed">
                    {skill.description}
                  </p>
                </div>
                
                <div className="px-6 py-4 mt-auto border-t border-zinc-800/80 bg-[#101114]">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="bg-zinc-800 p-2 rounded-full border border-zinc-700">
                        <User className="h-4 w-4 text-zinc-400" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-zinc-200">
                           {skill.user ? skill.user.name : "Unknown"}
                        </span>
                        <span className="text-xs text-zinc-500">
                           {skill.location}
                        </span>
                      </div>
                    </div>
                    <button 
                        onClick={() => handleRequestSkill(skill._id)}
                        disabled={requestingId === skill._id || (skill.user && skill.user._id === user._id)}
                        className={`text-sm font-semibold px-4 py-2 rounded-lg transition-colors cursor-pointer ${
                            skill.user && skill.user._id === user._id 
                                ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' 
                                : 'bg-zinc-100 text-zinc-950 hover:bg-white'
                        }`}
                    >
                      {requestingId === skill._id ? "..." : (skill.user && skill.user._id === user._id) ? "Yours" : "Request"}
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

    </motion.div>
  );
};
export default Home;