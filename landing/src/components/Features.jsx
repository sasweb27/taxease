import React from 'react';
import { IconAI, IconRates, IconObjection, IconITR12, IconVault, IconAsset } from './Icons';

const features = [
    {
        icon: <IconAI className="w-8 h-8 text-blue-600" />,
        title: "Your 24/7 Tax Best Friend",
        description: "No more waiting on hold with SARS. Get instant, friendly answers on what you can claim, day or night.",
        badge: "AI Advisor"
    },
    {
        icon: <IconRates className="w-8 h-8 text-green-600" />,
        title: "No More Bill Shock",
        description: "Predict your electricity and water costs based on your specific city’s tariffs before the bill even arrives.",
        badge: "Rates Estimator"
    },
    {
        icon: <IconITR12 className="w-8 h-8 text-purple-600" />,
        title: "Tax Filing on Autopilot",
        description: "We handle the complex math—including Two-Pot withdrawals and medical credits—so you don't have to.",
        badge: "ITR12 Engine"
    },
    {
        icon: <IconObjection className="w-8 h-8 text-orange-600" />,
        title: "Fairness for your Home",
        description: "Municipal valuation too high? Fight it formally with a pre-built legal pack designed to win.",
        badge: "Objection Builder"
    },
    {
        icon: <IconVault className="w-8 h-8 text-indigo-600" />,
        title: "Your Digital Life, Locked",
        description: "A secure home for every slip and certificate. Encrypted, private, and always ready for an audit.",
        badge: "Secure Vault"
    },
    {
        icon: <IconAsset className="w-8 h-8 text-teal-600" />,
        title: "Know Your Worth",
        description: "Real-time tracking of your property and assets so you always see the big picture of your wealth.",
        badge: "Asset Surveillance"
    }
];

const Features = () => {
    return (
        <section id="features" className="py-20 lg:py-32 bg-white relative">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-3xl mx-auto mb-20">
                    <h2 className="text-3xl lg:text-5xl font-display font-bold text-gray-900 mb-6">
                        All the tools you need, <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">none of the headache.</span>
                    </h2>
                    <p className="text-lg text-gray-500">
                        We've built a suite of tools designed to make every interaction with SARS and your municipality feel effortless.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {features.map((feature, index) => (
                        <div
                            key={index}
                            className="group p-8 rounded-2xl bg-white border border-gray-100 hover:border-blue-100 shadow-sm hover:shadow-xl hover:shadow-blue-500/10 transition-all duration-300 hover:-translate-y-1"
                        >
                            <div className="w-14 h-14 rounded-xl bg-gray-50 group-hover:bg-blue-50 flex items-center justify-center mb-6 transition-colors">
                                {feature.icon}
                            </div>
                            <div className="mb-3">
                                <span className="inline-block py-1 px-3 rounded-full bg-gray-100 group-hover:bg-blue-100 text-gray-600 group-hover:text-blue-700 text-xs font-semibold tracking-wide uppercase transition-colors">
                                    {feature.badge}
                                </span>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">
                                {feature.title}
                            </h3>
                            <p className="text-gray-500 leading-relaxed">
                                {feature.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Features;
