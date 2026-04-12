import React from 'react';

const Hero = () => {
    return (
        <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
            {/* Background Elements */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
                <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-blue-100/50 blur-3xl animate-float" style={{ animationDuration: '8s' }} />
                <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-indigo-100/40 blur-3xl animate-float" style={{ animationDuration: '10s', animationDelay: '1s' }} />
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
                <div className="text-center max-w-3xl mx-auto">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-sm font-medium mb-6 animate-fade-in-up">
                        <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                        Now Live: Two-Pot Integration
                    </div>

                    <h1 className="text-5xl md:text-7xl font-display font-bold text-gray-900 tracking-tight mb-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                        Take the <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Weight Off</span>
                    </h1>

                    <p className="text-xl md:text-2xl text-gray-600 mb-10 leading-relaxed animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                        We lift the burden of tax compliance off your shoulders.
                        <span className="block mt-2">Personalized, instant, and lighter than air.</span>
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
                        <button className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-lg shadow-lg shadow-blue-500/30 transition-all hover:scale-105 active:scale-95">
                            Get Started Free
                        </button>
                        <button className="w-full sm:w-auto px-8 py-4 bg-white text-gray-700 border border-gray-200 hover:border-blue-200 hover:bg-blue-50 rounded-xl font-semibold text-lg transition-all flex items-center justify-center gap-2">
                            <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Watch Demo
                        </button>
                    </div>
                </div>

                {/* Floating UI Cards (Decorative) */}
                <div className="mt-20 relative h-[400px] w-full max-w-5xl mx-auto hidden md:block">
                    {/* Card 1: Chatbot */}
                    <div className="absolute top-0 left-10 w-72 bg-white rounded-2xl p-4 shadow-glass border border-white/50 animate-float" style={{ animationDelay: '0s' }}>
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">🤖</div>
                            <div className="text-sm font-bold text-gray-800">AI Advisor</div>
                        </div>
                        <div className="space-y-2">
                            <div className="bg-gray-50 p-2 rounded-lg text-xs text-gray-600">Can I claim my home office expenses?</div>
                            <div className="bg-blue-50 p-2 rounded-lg text-xs text-blue-800">Yes! If you work &gt;50% from home, let's calculate your deduction.</div>
                        </div>
                    </div>

                    {/* Card 2: Calculator */}
                    <div className="absolute top-10 right-10 w-64 bg-white rounded-2xl p-4 shadow-glass border border-white/50 animate-float" style={{ animationDelay: '1.5s' }}>
                        <div className="flex justify-between items-center mb-2">
                            <div className="text-xs font-semibold text-gray-500">ESTIMATED REFUND</div>
                            <div className="text-green-600 text-xs font-bold">+12%</div>
                        </div>
                        <div className="text-3xl font-bold text-gray-900 mb-1">R 4,250</div>
                        <div className="h-1 w-full bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full w-3/4 bg-green-500 rounded-full"></div>
                        </div>
                    </div>

                    {/* Card 3: Secure Vault */}
                    <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 w-80 bg-white/90 backdrop-blur-md rounded-2xl p-5 shadow-2xl border border-white/60 animate-float" style={{ animationDelay: '2.5s' }}>
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-green-100 rounded-xl text-green-600">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <div>
                                <div className="font-bold text-gray-900">Tax Return Filed</div>
                                <div className="text-sm text-gray-500">Submitted successfully to SARS</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
