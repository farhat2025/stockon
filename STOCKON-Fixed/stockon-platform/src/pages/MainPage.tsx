import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';

// ============================================
// PREMIUM ICONS
// ============================================
const Shield = ({ className = "" }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>;
const Zap = ({ className = "" }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>;
const Sparkles = ({ className = "" }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m12 3-1.9 5.8-5.8 1.9 5.8 1.9 1.9 5.8 1.9-5.8 5.8-1.9-5.8-1.9z"></path></svg>;
const ArrowRight = ({ className = "" }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>;
const Rocket = ({ className = "" }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"></path><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"></path><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"></path><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"></path></svg>;
const TrendingUp = ({ className = "" }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>;
const Lock = ({ className = "" }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>;
const Users = ({ className = "" }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>;
const Brain = ({ className = "" }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v0A2.5 2.5 0 0 1 9.5 7h-3A2.5 2.5 0 0 1 4 4.5v0A2.5 2.5 0 0 1 6.5 2h3Z"></path><path d="M14.5 2A2.5 2.5 0 0 1 17 4.5v0A2.5 2.5 0 0 1 14.5 7h-3a2.5 2.5 0 0 1-2.5-2.5v0A2.5 2.5 0 0 1 11.5 2h3Z"></path></svg>;
const CheckCircle = ({ className = "" }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>;
const Star = ({ className = "" }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>;
const Menu = ({ className = "" }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="4" x2="20" y1="6" y2="6"></line><line x1="4" x2="20" y1="12" y2="12"></line><line x1="4" x2="20" y1="18" y2="18"></line></svg>;
const X = ({ className = "" }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="18" x2="6" y1="6" y2="18"></line><line x1="6" x2="18" y1="6" y2="18"></line></svg>;

// ============================================
// ANIMATED COUNTER
// ============================================
const AnimatedCounter = ({ value, suffix = "" }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (isInView) {
      let start = 0;
      const end = parseInt(value.replace(/\D/g, ''));
      const duration = 2000;
      const increment = end / (duration / 16);

      const timer = setInterval(() => {
        start += increment;
        if (start >= end) {
          setCount(end);
          clearInterval(timer);
        } else {
          setCount(Math.floor(start));
        }
      }, 16);

      return () => clearInterval(timer);
    }
  }, [isInView, value]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
};

// ============================================
// NAVIGATION COMPONENT
// ============================================
const Navigation = ({ isScrolled, mobileMenuOpen, setMobileMenuOpen, handleGetStarted }) => (
  <nav className={`
    fixed top-0 left-0 right-0 z-50 transition-all duration-300
    ${isScrolled ? 'bg-slate-950/95 backdrop-blur-xl shadow-2xl py-4' : 'bg-transparent py-6'}
  `}>
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl blur-lg opacity-50 group-hover:opacity-75 transition" />
            <div className="relative bg-gradient-to-r from-purple-500 to-blue-500 p-2 rounded-xl">
              <Lock className="w-6 h-6 text-white" />
            </div>
          </div>
          <span className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
            STOCKON
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center gap-8">
          <a href="#features" className="text-slate-300 hover:text-purple-400 font-medium transition-colors">Features</a>
          <a href="#how-it-works" className="text-slate-300 hover:text-purple-400 font-medium transition-colors">How It Works</a>
          <a href="#security" className="text-slate-300 hover:text-purple-400 font-medium transition-colors">Security</a>
          <a href="#pricing" className="text-slate-300 hover:text-purple-400 font-medium transition-colors">Pricing</a>
          <a href="#agents" className="text-slate-300 hover:text-purple-400 font-medium transition-colors">AI Agents</a>
        </div>

        {/* CTA Buttons */}
        <div className="hidden lg:flex items-center gap-4">
          <Link
            to="/dashboard"
            className="text-slate-300 hover:text-purple-400 font-semibold transition"
          >
            Dashboard
          </Link>
          <button
            onClick={handleGetStarted}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-purple-500/30 transition-all duration-200 flex items-center gap-2"
          >
            <Rocket className="w-4 h-4" />
            Get Started
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 rounded-lg hover:bg-white/10 transition text-white"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:hidden mt-4 py-4 border-t border-slate-700"
        >
          <div className="flex flex-col gap-4">
            <a href="#features" className="text-slate-300 hover:text-purple-400 font-medium py-2 transition-colors">Features</a>
            <a href="#how-it-works" className="text-slate-300 hover:text-purple-400 font-medium py-2 transition-colors">How It Works</a>
            <a href="#security" className="text-slate-300 hover:text-purple-400 font-medium py-2 transition-colors">Security</a>
            <a href="#pricing" className="text-slate-300 hover:text-purple-400 font-medium py-2 transition-colors">Pricing</a>
            <a href="#agents" className="text-slate-300 hover:text-purple-400 font-medium py-2 transition-colors">AI Agents</a>
            <button
              onClick={handleGetStarted}
              className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-xl"
            >
              Get Started
            </button>
          </div>
        </motion.div>
      )}
    </div>
  </nav>
);

// ============================================
// HERO SECTION - PREMIUM
// ============================================
const PremiumHeroSection = ({ handleGetStarted }) => {
  const particles = Array.from({ length: 30 });
  
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden px-6 py-32">
      {/* Floating Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {particles.map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-purple-500/30 rounded-full"
            initial={{
              x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1920),
              y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 1080),
            }}
            animate={{
              x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1920),
              y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 1080),
            }}
            transition={{
              duration: Math.random() * 10 + 20,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        ))}
      </div>

      {/* Gradient Mesh Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <motion.div
          className="absolute top-0 left-1/4 w-[800px] h-[800px] bg-purple-500/30 rounded-full blur-[120px]"
          animate={{
            scale: [1, 1.2, 1],
            x: [0, 100, 0],
            y: [0, -50, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-blue-500/30 rounded-full blur-[120px]"
          animate={{
            scale: [1, 1.3, 1],
            x: [0, -100, 0],
            y: [0, 50, 0],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute top-1/2 left-1/2 w-[700px] h-[700px] bg-cyan-500/20 rounded-full blur-[120px]"
          animate={{
            scale: [1, 1.4, 1],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        
        {/* Grid overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(139,92,246,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(139,92,246,0.03)_1px,transparent_1px)] bg-[size:100px_100px]" />
        
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-950/50 to-slate-950" />
      </div>
      
      <div className="max-w-7xl mx-auto w-full z-10">
        {/* Premium Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex justify-center mb-8"
        >
          <div className="group relative inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500/10 via-blue-500/10 to-cyan-500/10 border border-purple-500/20 rounded-full backdrop-blur-xl overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/0 via-purple-500/10 to-purple-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span className="text-sm font-medium bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
              Built by AI, Powered by Investors
            </span>
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          </div>
        </motion.div>

        {/* Main Heading */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-center mb-6"
        >
          <h1 className="text-7xl md:text-9xl font-black mb-6 relative">
            <span className="absolute inset-0 bg-gradient-to-r from-purple-600 via-blue-500 to-cyan-500 bg-clip-text text-transparent blur-2xl opacity-50">
              STOCKON
            </span>
            <span className="relative bg-gradient-to-r from-purple-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent animate-gradient">
              STOCKON
            </span>
          </h1>
        </motion.div>

        {/* Subtitle */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-center mb-12"
        >
          <p className="text-xl md:text-3xl text-slate-300 max-w-4xl mx-auto leading-relaxed">
            The <span className="text-purple-400 font-bold">AI-powered</span> investment ecosystem that turns{' '}
            <span className="text-blue-400 font-bold">ideas</span> into{' '}
            <span className="text-cyan-400 font-bold">funded startups</span> — instantly.
          </p>
        </motion.div>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-20"
        >
          <button
            onClick={handleGetStarted}
            className="group relative px-10 py-5 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl font-bold text-lg overflow-hidden shadow-2xl shadow-purple-500/30 hover:shadow-purple-500/50 transition-all"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-purple-400 to-blue-400 opacity-0 group-hover:opacity-100 transition-opacity" />
            <span className="relative flex items-center gap-3">
              <Rocket className="w-6 h-6" />
              Launch Demo
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </span>
          </button>

          <button className="group px-10 py-5 bg-white/5 backdrop-blur-xl border-2 border-white/10 rounded-2xl font-bold text-lg hover:bg-white/10 hover:border-white/20 transition-all shadow-2xl">
            <span className="flex items-center gap-3">
              Connect Wallet
              <Lock className="w-5 h-5 group-hover:scale-110 transition-transform" />
            </span>
          </button>
        </motion.div>

        {/* Stats - Glassmorphism Cards */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.8 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto"
        >
          {[
            { value: "$10M+", label: "Secured", icon: Lock, color: "purple" },
            { value: "5000+", label: "Transactions", icon: TrendingUp, color: "blue" },
            { value: "99.9%", label: "Success Rate", icon: CheckCircle, color: "cyan" },
            { value: "150+", label: "AI Agents", icon: Brain, color: "pink" },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 1 + i * 0.1 }}
              whileHover={{ scale: 1.05, y: -5 }}
              className="group relative bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-xl border border-white/10 rounded-3xl p-8 overflow-hidden"
            >
              <stat.icon className="w-8 h-8 text-purple-400 mb-4 relative z-10" />
              <div className="relative z-10">
                <div className="text-4xl font-black bg-gradient-to-r from-purple-400 to-purple-200 bg-clip-text text-transparent mb-2">
                  <AnimatedCounter value={stat.value} />
                </div>
                <div className="text-slate-400 font-medium">{stat.label}</div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-6 h-10 border-2 border-white/20 rounded-full flex justify-center pt-2"
        >
          <motion.div className="w-1 h-2 bg-white/60 rounded-full" />
        </motion.div>
      </motion.div>
    </section>
  );
};

// ============================================
// FEATURES SECTION
// ============================================
const PremiumFeaturesSection = () => {
  const features = [
    {
      icon: "💡",
      title: "AI Idea Validator",
      description: "Instantly assess startup potential and success probability using our ML engine with Agent #01. Get comprehensive market analysis in seconds.",
    },
    {
      icon: "💰",
      title: "Auto Funding Engine",
      description: "Connects verified investors to promising AI-evaluated startups in minutes with intelligent matching and automated deal flow.",
    },
    {
      icon: "⚡",
      title: "Smart Marketplace",
      description: "Buy and sell startup equity — transparent, automated, and AI-driven with Agent #05 Market Maker providing instant liquidity.",
    },
    {
      icon: "🔒",
      title: "EscrowDAO Security",
      description: "Smart contracts ensure funds are held securely on Ethereum network with Agent #02 multi-sig protection and automatic release.",
    },
    {
      icon: "🤖",
      title: "150+ AI Agents",
      description: "Autonomous intelligent agents handling everything from risk assessment to smart contract deployment, working 24/7.",
    },
    {
      icon: "🏛️",
      title: "DAO Governance",
      description: "Community-driven dispute resolution and token-weighted voting for transparent decision-making and fair outcomes.",
    },
  ];

  return (
    <section id="features" className="relative py-32 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-20"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="inline-block mb-6"
          >
            <div className="px-6 py-3 bg-gradient-to-r from-purple-500/10 to-blue-500/10 border border-purple-500/20 rounded-full backdrop-blur-xl">
              <span className="text-sm font-medium text-purple-400">Complete Investment Ecosystem</span>
            </div>
          </motion.div>
          
          <h2 className="text-5xl md:text-7xl font-black mb-6">
            <span className="bg-gradient-to-r from-purple-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Everything You Need
            </span>
          </h2>
          
          <p className="text-xl text-slate-400 max-w-3xl mx-auto">
            Validate, fund, and trade startup equity with our complete suite of AI-powered tools
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const icons = {
              "💡": Brain,
              "💰": TrendingUp,
              "⚡": Zap,
              "🔒": Lock,
              "🤖": Brain,
              "🏛️": Users,
            };
            const IconComponent = icons[feature.icon] || Brain;
            
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="group relative bg-gradient-to-br from-white/10 to-white/[0.02] backdrop-blur-xl border border-white/10 rounded-3xl p-8 overflow-hidden transition-all duration-300 hover:border-purple-500/50 hover:scale-105"
              >
                <div className="relative w-16 h-16 bg-gradient-to-br from-purple-500/20 to-blue-500/20 rounded-2xl flex items-center justify-center border border-purple-500/20 mb-6">
                  <IconComponent className="w-8 h-8 text-purple-400" />
                </div>

                <h3 className="text-2xl font-bold mb-4 bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                  {feature.title}
                </h3>
                
                <p className="text-slate-400 leading-relaxed mb-6">
                  {feature.description}
                </p>

                <div className="flex items-center gap-2 text-purple-400 font-medium group-hover:gap-4 transition-all">
                  <span>Learn more</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

// ============================================
// TRUST INDICATORS
// ============================================
const TrustIndicators = () => {
  return (
    <motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      className="relative py-20 px-6"
    >
      <div className="max-w-7xl mx-auto">
        <div className="bg-gradient-to-r from-purple-500/5 via-blue-500/5 to-cyan-500/5 backdrop-blur-xl border border-white/10 rounded-3xl p-12">
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { icon: Shield, text: "Bank-Grade Security", subtext: "256-bit encryption" },
              { icon: CheckCircle, text: "Verified Investors", subtext: "KYC/AML compliant" },
              { icon: Users, text: "Global Community", subtext: "150+ countries" },
              { icon: Star, text: "5-Star Rated", subtext: "Trusted by 10,000+" },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-500/20 to-blue-500/20 rounded-2xl mb-4">
                  <item.icon className="w-8 h-8 text-purple-400" />
                </div>
                <div className="text-lg font-bold mb-1">{item.text}</div>
                <div className="text-sm text-slate-400">{item.subtext}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
};

// ============================================
// FAQ SECTION
// ============================================
const FAQSection = () => {
  const [openItems, setOpenItems] = useState<number[]>([]);

  const toggleItem = (index: number) => {
    setOpenItems(prev => 
      prev.includes(index) 
        ? prev.filter(i => i !== index)
        : [...prev, index]
    );
  };

  const faqs = [
    {
      question: "How does STOCKON's AI technology work?",
      answer: "Our AI agents analyze thousands of data points from market trends, user behavior, and investment patterns to provide personalized recommendations and risk assessments. Each AI agent specializes in different aspects of investment, from market analysis to portfolio optimization."
    },
    {
      question: "What makes STOCKON different from traditional investment platforms?",
      answer: "STOCKON combines AI-powered insights with a complete investment ecosystem - from idea validation to actual trading. Unlike traditional platforms that only facilitate trades, we help you discover opportunities, validate ideas, and execute investments with AI-guided precision."
    },
    {
      question: "Is my investment secure on STOCKON?",
      answer: "Yes, we employ bank-grade security with 256-bit encryption, multi-factor authentication, and compliance with KYC/AML regulations. Your funds are held in regulated custodial accounts with full insurance coverage."
    },
    {
      question: "How do I get started with investing?",
      answer: "Simply create an account, complete our quick KYC verification, and you're ready to explore. Our AI agents will guide you through the entire process and provide personalized investment recommendations based on your goals and risk tolerance."
    },
    {
      question: "What types of investments can I make?",
      answer: "You can invest in startup equity, tokenized assets, and traditional securities. Our platform supports both retail and accredited investors, with investments starting as low as $100 for diversified access to opportunities."
    },
    {
      question: "How does the AI marketplace work?",
      answer: "Our marketplace features specialized AI agents that help you discover, analyze, and execute investment opportunities. Each agent has unique capabilities - from market scanning to risk analysis - and they work together to optimize your portfolio."
    },
    {
      question: "What are the fees?",
      answer: "We charge a transparent 1% management fee on successful investments and 0.5% for trading. There are no upfront costs, hidden fees, or subscription charges. You only pay when you make money."
    },
    {
      question: "Can I lose money on investments?",
      answer: "Yes, all investments carry risk, and you could lose some or all of your investment. However, our AI agents work to minimize risk through diversification, real-time monitoring, and intelligent exit strategies. We provide comprehensive risk assessments for every opportunity."
    },
    {
      question: "How do I contact support?",
      answer: "Our 24/7 support team is available via live chat, email, and phone. You can also access our comprehensive knowledge base and video tutorials. Premium users get priority support with dedicated account managers."
    },
    {
      question: "What countries can use STOCKON?",
      answer: "STOCKON is available in over 150 countries, with local compliance and support in major markets. We continuously expand our coverage and work with regulatory authorities worldwide to ensure full compliance."
    }
  ];

  return (
    <motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      className="relative py-32 px-6"
    >
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent" />
      
      <div className="max-w-4xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500/10 via-blue-500/10 to-cyan-500/10 border border-purple-500/20 rounded-full backdrop-blur-xl mb-8">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span className="text-sm font-medium bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
              Frequently Asked Questions
            </span>
          </div>
          
          <h2 className="text-6xl md:text-8xl font-black mb-6">
            <span className="bg-gradient-to-r from-purple-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Got Questions?
            </span>
          </h2>
          
          <p className="text-xl text-slate-400 max-w-3xl mx-auto">
            Find answers to common questions about STOCKON's AI-powered investment platform
          </p>
        </motion.div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
              className="bg-gradient-to-r from-white/[0.08] to-white/[0.02] backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden hover:border-purple-500/30 transition-all duration-300"
            >
              <button
                onClick={() => toggleItem(index)}
                className="w-full px-8 py-6 text-left flex items-center justify-between hover:bg-white/5 transition-colors"
              >
                <h3 className="text-lg md:text-xl font-semibold text-white pr-4">
                  {faq.question}
                </h3>
                <div className={`flex-shrink-0 w-6 h-6 rounded-full bg-purple-500/20 flex items-center justify-center transition-transform ${openItems.includes(index) ? 'rotate-45' : ''}`}>
                  <X className="w-4 h-4 text-purple-400" />
                </div>
              </button>
              
              <motion.div
                initial={false}
                animate={{
                  height: openItems.includes(index) ? 'auto' : 0,
                  opacity: openItems.includes(index) ? 1 : 0
                }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="px-8 pb-6">
                  <p className="text-slate-400 leading-relaxed">{faq.answer}</p>
                </div>
              </motion.div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mt-16"
        >
          <div className="bg-gradient-to-r from-purple-500/10 via-blue-500/10 to-cyan-500/10 backdrop-blur-xl border border-white/10 rounded-3xl p-12">
            <h3 className="text-3xl font-bold mb-4">
              <span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
                Still have questions?
              </span>
            </h3>
            <p className="text-slate-400 mb-8">
              Our AI support team is available 24/7 to help you get started
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button className="px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-purple-500/30 transition-all flex items-center gap-2">
                <Users className="w-5 h-5" />
                Contact Support
              </button>
              <button className="px-8 py-4 bg-white/5 backdrop-blur-xl border-2 border-white/10 rounded-xl font-semibold hover:bg-white/10 hover:border-white/20 transition-all">
                View Documentation
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
};

// ============================================
// MAIN COMPONENT
// ====================================================
const MainPage = () => {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleGetStarted = () => {
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-x-hidden">
      <Navigation 
        isScrolled={isScrolled}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        handleGetStarted={handleGetStarted}
      />

      <PremiumHeroSection handleGetStarted={handleGetStarted} />
      
      <TrustIndicators />
      
      <PremiumFeaturesSection />
      
      <FAQSection />
      
      <style>{`
        .animate-gradient {
          background: linear-gradient(-45deg, #8b5cf6, #3b82f6, #06b6d4, #8b5cf6);
          background-size: 400% 400%;
          -webkit-background-clip: text;
          background-clip: text;
          animation: gradient 3s ease infinite;
        }
        
        @keyframes gradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
      `}</style>
    </div>
  );
};

export default MainPage;