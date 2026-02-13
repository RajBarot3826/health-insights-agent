
import { motion, useScroll, useTransform } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Activity, Shield, Zap, ArrowRight, Brain, FileText, MessageSquare } from 'lucide-react'

const fadeInUp = {
    hidden: { opacity: 0, y: 60 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
}

const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.2
        }
    }
}

export default function Landing() {
    const navigate = useNavigate()
    const { scrollYProgress } = useScroll()
    const y = useTransform(scrollYProgress, [0, 1], [0, -50])

    return (
        <div className="min-h-screen bg-[#050505] text-white overflow-x-hidden selection:bg-blue-500/30">

            {/* Navigation */}
            <nav className="fixed w-full z-50 bg-black/50 backdrop-blur-lg border-b border-white/10">
                <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <Activity className="text-blue-500 w-6 h-6" />
                        <span className="font-bold text-xl tracking-tight">HIA</span>
                    </div>
                    <div className="flex gap-6 items-center">
                        <button
                            onClick={() => navigate('/login')}
                            className="text-gray-300 hover:text-white transition-colors text-sm font-medium"
                        >
                            Sign In
                        </button>
                        <button
                            onClick={() => navigate('/login')}
                            className="bg-white text-black px-5 py-2 rounded-full font-medium text-sm hover:bg-gray-200 transition-colors"
                        >
                            Get Started
                        </button>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative min-h-screen flex items-center justify-center pt-20 px-6 overflow-hidden">
                {/* Animated Background Elements */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-[128px] animate-pulse" />
                    <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-600/10 rounded-full blur-[128px] animate-pulse" style={{ animationDelay: '2s' }} />
                </div>

                <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-2 gap-12 items-center relative z-10">
                    <motion.div
                        variants={staggerContainer}
                        initial="hidden"
                        animate="visible"
                        className="text-left"
                    >
                        <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm mb-6">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                            </span>
                            AI-Powered Health Analysis v2.0
                        </motion.div>

                        <motion.h1 variants={fadeInUp} className="text-5xl lg:text-7xl font-bold leading-tight mb-6">
                            Your Health, <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-emerald-400 to-purple-400">
                                Decoded by AI.
                            </span>
                        </motion.h1>

                        <motion.p variants={fadeInUp} className="text-xl text-gray-400 mb-8 max-w-xl leading-relaxed">
                            Upload your medical reports and let our advanced AI agents analyze, explain, and answer your questions in plain English.
                        </motion.p>

                        <motion.div variants={fadeInUp} className="flex flex-wrap gap-4">
                            <button
                                onClick={() => navigate('/login')}
                                className="px-8 py-4 bg-blue-600 rounded-full font-semibold hover:bg-blue-500 transition-all shadow-lg shadow-blue-500/25 flex items-center gap-2 group"
                            >
                                Analyze Report
                                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </button>
                            <button className="px-8 py-4 bg-white/5 border border-white/10 rounded-full font-semibold hover:bg-white/10 transition-colors">
                                View Demo
                            </button>
                        </motion.div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="relative lg:h-[600px] flex items-center justify-center"
                    >
                        {/* Abstract 3D Representation */}
                        <div className="relative w-full aspect-square max-w-md">
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                                className="absolute inset-0 rounded-full border border-blue-500/20 border-dashed"
                            />
                            <motion.div
                                animate={{ rotate: -360 }}
                                transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                                className="absolute inset-[40px] rounded-full border border-emerald-500/20 border-dashed"
                            />
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="relative w-64 h-64 bg-gradient-to-tr from-blue-600 to-emerald-600 rounded-full blur-2xl opacity-40 animate-pulse" />
                                <div className="absolute bg-black/80 backdrop-blur-xl border border-white/10 p-6 rounded-2xl shadow-2xl max-w-xs w-full">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="h-10 w-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
                                            <FileText size={20} />
                                        </div>
                                        <div>
                                            <div className="h-2 w-24 bg-gray-700 rounded mb-2" />
                                            <div className="h-2 w-16 bg-gray-800 rounded" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="h-2 w-full bg-gray-800 rounded" />
                                        <div className="h-2 w-full bg-gray-800 rounded" />
                                        <div className="h-2 w-2/3 bg-gray-800 rounded" />
                                    </div>
                                    <div className="mt-4 pt-4 border-t border-white/10">
                                        <div className="flex items-center gap-2 text-emerald-400 text-sm font-medium">
                                            <Brain size={16} />
                                            <span>AI Analysis Complete</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Features Grid */}
            <section className="py-24 px-6 relative z-10 bg-black/50">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl lg:text-5xl font-bold mb-4">Advanced Medical Intelligence</h2>
                        <p className="text-gray-400 max-w-2xl mx-auto">Our tri-agent system processes complex medical data into actionable health insights.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        <FeatureCard
                            icon={<Brain className="w-8 h-8 text-purple-400" />}
                            title="Deep Learning Analysis"
                            desc="Uses Llama-3 70B models to understand context, medical terminology, and correlations in your reports."
                        />
                        <FeatureCard
                            icon={<MessageSquare className="w-8 h-8 text-blue-400" />}
                            title="Interactive Chat"
                            desc="Don't just read results. Ask questions. 'What does this level mean?' 'Is this serious?' Get answers instantly."
                        />
                        <FeatureCard
                            icon={<Shield className="w-8 h-8 text-emerald-400" />}
                            title="Secure & Private"
                            desc="Your health data is encrypted at rest and in transit. We prioritize your privacy above all else."
                        />
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-8 border-t border-white/5 text-center text-gray-500 text-sm">
                <p>© 2024 Health Insights Agent. Powered by Groq & Supabase.</p>
            </footer>
        </div>
    )
}

function FeatureCard({ icon, title, desc }) {
    return (
        <motion.div
            whileHover={{ y: -5 }}
            className="p-8 rounded-3xl bg-white/5 border border-white/10 hover:border-blue-500/30 transition-colors group"
        >
            <div className="mb-6 p-4 rounded-2xl bg-white/5 inline-block group-hover:bg-blue-500/10 transition-colors">
                {icon}
            </div>
            <h3 className="text-xl font-bold mb-3 group-hover:text-blue-400 transition-colors">{title}</h3>
            <p className="text-gray-400 leading-relaxed">
                {desc}
            </p>
        </motion.div>
    )
}
