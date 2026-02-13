
import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, Send, LogOut, Bot, User, Activity, Paperclip, Sparkles } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

// Simple Error Boundary Implementation within the same file for speed
class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error("Uncaught error:", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="p-8 text-white bg-red-900/20 m-4 rounded-xl border border-red-500/50">
                    <h2 className="text-xl font-bold mb-2">Something went wrong.</h2>
                    <p className="font-mono text-sm bg-black/50 p-4 rounded">{this.state.error?.toString()}</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="mt-4 px-4 py-2 bg-red-600 rounded hover:bg-red-700"
                    >
                        Reload Page
                    </button>
                </div>
            );
        }
        return this.props.children;
    }
}

function AnalysisMessage({ content }) {
    // simplified renderer to be safe
    return (
        <div className="prose prose-invert prose-p:leading-relaxed prose-pre:bg-black/30 prose-pre:border prose-pre:border-white/10 max-w-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {content || ""}
            </ReactMarkdown>
        </div>
    )
}

export default function Dashboard() {
    const { user, signOut } = useAuth()
    const navigate = useNavigate()
    const [analyzing, setAnalyzing] = useState(false)
    const [chatHistory, setChatHistory] = useState([])
    const [message, setMessage] = useState('')
    const [chatContext, setChatContext] = useState(null)

    // Language State
    const [language, setLanguage] = useState('English')

    const chatEndRef = useRef(null)
    const fileInputRef = useRef(null)

    const handleSignOut = async () => {
        await signOut()
        navigate('/login')
    }

    const handleFileUpload = async (event) => {
        const uploadedFile = event.target.files?.[0]
        if (!uploadedFile) return

        setAnalyzing(true)

        const formData = new FormData()
        formData.append('file', uploadedFile)
        // Pass selected language to backend
        formData.append('language', language)

        try {
            console.log(`Uploading file ${uploadedFile.name} with language ${language}`)
            const response = await fetch('http://localhost:8000/api/analyze', {
                method: 'POST',
                body: formData,
            })

            if (!response.ok) {
                const errorText = await response.text()
                throw new Error(`Analysis failed: ${response.status} ${errorText}`)
            }

            const data = await response.json()

            if (!data.success && !data.content) {
                throw new Error(data.error || "Unknown analysis error")
            }

            setChatContext(data.searched_text)

            // Add Analysis as the first message
            const analysisMsg = {
                role: 'assistant',
                content: `### 📄 Analysis of ${uploadedFile.name} (${language})\n\n${data.content || "No content returned."}`
            }
            setChatHistory(prev => [...prev, analysisMsg])

        } catch (error) {
            console.error("Upload/Analysis Error:", error)
            setChatHistory(prev => [...prev, { role: 'assistant', content: `❌ **Error:** ${error.message}. Please try again.` }])
        } finally {
            setAnalyzing(false)
            // Reset file input
            if (fileInputRef.current) fileInputRef.current.value = ''
        }
    }

    const handleSendMessage = async (e) => {
        e.preventDefault()
        if (!message.trim()) return

        const userMsg = { role: 'user', content: message }
        setChatHistory(prev => [...prev, userMsg])
        setMessage('')

        try {
            const response = await fetch('http://localhost:8000/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: userMsg.content,
                    history: chatHistory,
                    context: chatContext
                })
            })

            const data = await response.json()
            setChatHistory(prev => [...prev, { role: 'assistant', content: data.content }])
        } catch (error) {
            setChatHistory(prev => [...prev, { role: 'assistant', content: "⚠️ Connection error. Please try again." }])
        }
    }

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [chatHistory, analyzing])

    return (
        <ErrorBoundary>
            <div className="min-h-screen bg-[#050505] text-white flex flex-col h-screen font-sans selection:bg-blue-500/30">

                {/* Navbar */}
                <nav className="border-b border-white/5 bg-black/40 backdrop-blur-xl px-6 py-4 flex justify-between items-center z-50 absolute top-0 w-full">
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <div className="absolute inset-0 bg-blue-500 blur-lg opacity-20 animate-pulse"></div>
                            <Activity className="text-blue-500 w-6 h-6 relative z-10" />
                        </div>
                        <span className="font-bold text-lg bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-emerald-400 to-blue-400">
                            HIA <span className="text-white/40 font-normal mx-2">|</span> AI Agent
                        </span>
                    </div>
                    <button
                        onClick={handleSignOut}
                        className="p-2 hover:bg-white/5 rounded-full transition-colors text-white/50 hover:text-white"
                        title="Sign Out"
                    >
                        <LogOut className="w-5 h-5" />
                    </button>
                </nav>

                {/* Main Chat Area */}
                <div className="flex-1 overflow-y-auto relative custom-scrollbar pt-20 pb-32">
                    <div className="max-w-4xl mx-auto px-4 w-full min-h-full flex flex-col">

                        {/* Empty State */}
                        {chatHistory.length === 0 && !analyzing && (
                            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-8 animate-in fade-in duration-700">
                                <div className="relative group">
                                    <div className="absolute -inset-4 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-full blur-2xl opacity-20 group-hover:opacity-40 transition-opacity duration-500"></div>
                                    <div className="relative bg-white/5 border border-white/10 p-6 rounded-3xl backdrop-blur-xl shadow-2xl">
                                        <Bot className="w-16 h-16 text-white" />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <h2 className="text-3xl font-bold">Hello, {user?.user_metadata?.first_name || 'User'}</h2>
                                    <p className="text-gray-400 max-w-md">I am your personal Health Insights Agent. Upload a medical report to get started.</p>
                                </div>

                                {/* Language Selector */}
                                <div className="flex bg-white/5 p-1 rounded-full border border-white/10">
                                    {['English', 'Hindi', 'Gujarati'].map((lang) => (
                                        <button
                                            key={lang}
                                            onClick={() => setLanguage(lang)}
                                            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${language === lang
                                                ? 'bg-gradient-to-r from-blue-600 to-emerald-600 text-white shadow-lg'
                                                : 'text-gray-400 hover:text-white hover:bg-white/5'
                                                }`}
                                        >
                                            {lang}
                                        </button>
                                    ))}
                                </div>

                                <button
                                    onClick={() => fileInputRef.current?.click()}
                                    className="px-8 py-4 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-full font-semibold text-white shadow-lg shadow-blue-500/20 hover:scale-105 hover:shadow-blue-500/40 transition-all flex items-center gap-2 group"
                                >
                                    <Upload className="w-5 h-5 group-hover:-translate-y-1 transition-transform" />
                                    Upload PDF Report
                                </button>
                            </div>
                        )}

                        {/* Messages */}
                        <div className="space-y-8 py-8">
                            {chatHistory.map((msg, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                                >
                                    {/* Avatar */}
                                    <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${msg.role === 'user' ? 'bg-white/10' : 'bg-gradient-to-br from-blue-600 to-emerald-600 shadow-lg shadow-blue-900/20'
                                        }`}>
                                        {msg.role === 'user' ? <User className="w-5 h-5" /> : <Sparkles className="w-5 h-5 text-white" />}
                                    </div>

                                    {/* Bubble */}
                                    <div className={`max-w-[85%] rounded-3xl px-6 py-4 ${msg.role === 'user'
                                        ? 'bg-blue-600 text-white rounded-tr-sm'
                                        : 'bg-white/5 border border-white/10 text-gray-100 rounded-tl-sm shadow-xl'
                                        }`}>
                                        <AnalysisMessage content={msg.content} />
                                    </div>
                                </motion.div>
                            ))}

                            {/* Loading Indicator */}
                            {analyzing && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="flex gap-4"
                                >
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-emerald-600 flex items-center justify-center animate-pulse">
                                        <Activity className="w-5 h-5 text-white animate-spin" />
                                    </div>
                                    <div className="bg-white/5 border border-white/10 rounded-3xl rounded-tl-sm px-6 py-4 flex items-center gap-3">
                                        <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></span>
                                        <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-75"></span>
                                        <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-150"></span>
                                        <span className="text-sm text-gray-400 ml-2">
                                            Analyzing medical data in {language}...
                                        </span>
                                    </div>
                                </motion.div>
                            )}
                            <div ref={chatEndRef} />
                        </div>
                    </div>
                </div>

                {/* Input Area (Bottom) */}
                <div className="fixed bottom-0 w-full bg-[#050505]/80 backdrop-blur-xl border-t border-white/5 p-4 z-40">
                    <div className="max-w-4xl mx-auto relative">
                        <form onSubmit={handleSendMessage} className="relative flex items-end gap-2 bg-white/5 border border-white/10 rounded-3xl p-2 transition-colors focus-within:border-blue-500/30 focus-within:bg-white/10">

                            {/* Hidden File Input */}
                            <input
                                type="file"
                                accept=".pdf"
                                ref={fileInputRef}
                                onChange={handleFileUpload}
                                className="hidden"
                            />

                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="p-3 text-gray-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-full transition-all"
                                title="Upload Report"
                            >
                                <Paperclip className="w-5 h-5" />
                            </button>

                            <input
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder="Ask your Health Agent..."
                                className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder:text-gray-500 py-3 max-h-32 resize-none"
                                disabled={!chatContext && chatHistory.length === 0}
                            />

                            <button
                                type="submit"
                                disabled={!message.trim() || analyzing}
                                className="p-3 bg-blue-600 hover:bg-blue-500 text-white rounded-full disabled:opacity-50 disabled:bg-gray-700 transition-all shadow-lg hover:shadow-blue-500/20"
                            >
                                <Send className="w-5 h-5" />
                            </button>
                        </form>
                        <p className="text-center text-xs text-gray-600 mt-3">
                            AI can make mistakes. Please verify important medical information.
                        </p>
                    </div>
                </div>

            </div>
        </ErrorBoundary>
    )
}
