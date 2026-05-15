import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LearnerProfile } from '../types';
import { toSkillSet } from '../constants/skillTaxonomy';
import Lottie from 'lottie-react';
import nsqfAnimation from '../assets/nsqf.json';
const NSQFPathPage: React.FC = () => {
    const { user } = useAuth();
    const learner = user as LearnerProfile;

    if (!learner) {
        return <div>Loading...</div>;
    }

    const currentLevel = learner.nsqfLevel ?? Math.round(learner.average_nsqf);
    const nextLevel = currentLevel + 1;
    const progress = Math.min(100, Math.max(0, Math.round((learner.average_nsqf / learner.target_nsqf) * 100))); // rough proxy

    return (
        <div className="space-y-8">
            {/* Clean Header */}
            <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-primary/10 rounded-2xl mb-6">
                    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                        <path d="M4 15h16"/>
                        <path d="M4 15v-2.5A2.5 2.5 0 0 1 6.5 10h11A2.5 2.5 0 0 1 20 12.5V15"/>
                        <path d="M12 10V5"/>
                        <path d="m15 8-3-3-3 3"/>
                    </svg>
                </div>
                <h1 className="text-4xl font-bold text-black mb-4">Your NSQF Skill Pathway</h1>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">Visualize your journey and discover skills to reach the next level with personalized recommendations.</p>
            </div>

            {/* Centered Lottie Animation */}
            <div className="flex justify-center mb-12">
                <Lottie 
                    animationData={nsqfAnimation} 
                    loop 
                    autoplay 
                    style={{ width: 300, height: 300 }} 
                />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Current Level Card */}
                <div className="bg-white p-8 rounded-xl text-center hover:shadow-lg transition-shadow">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4">
                        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                        </svg>
                    </div>
                    <p className="text-gray-600 mb-4">Your Current Highest Verified NSQF Level</p>
                    <p className="text-7xl font-extrabold text-primary my-4">{currentLevel}</p>
                    <div className="inline-flex items-center px-4 py-2 bg-primary/10 rounded-full">
                        <span className="text-sm font-semibold text-primary">Level Achieved</span>
                    </div>
                </div>

                {/* Progress Card */}
                <div className="bg-white p-8 rounded-xl hover:shadow-lg transition-shadow">
                    <div className="flex items-center mb-4">
                        <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg mr-4">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                                <polyline points="22 4 12 14.01 9 11.01"/>
                            </svg>
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-black">Progress to NSQF Level {nextLevel}</h2>
                            <p className="text-gray-600">Complete more Level {nextLevel} courses to advance your profile.</p>
                        </div>
                    </div>
                    <div className="mb-4">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-sm font-medium text-gray-600">Progress</span>
                            <span className="text-2xl font-bold text-primary">{progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-4">
                            <div 
                                className="bg-primary h-4 rounded-full transition-all duration-1000 ease-out" 
                                style={{ width: `${progress}%` }}
                            ></div>
                        </div>
                    </div>
                    <div className="flex items-center justify-between text-sm text-gray-600">
                        <span>Current: Level {currentLevel}</span>
                        <span>Target: Level {nextLevel}</span>
                    </div>
                </div>
            </div>

            

            {/* Enhanced Suggestions */}
            <div className="bg-white p-8 rounded-xl">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-4">
                        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                            <path d="M9 12l2 2 4-4"/>
                            <path d="M21 12c-1 0-3-1-3-3s2-3 3-3 3 1 3 3-2 3-3 3"/>
                            <path d="M3 12c1 0 3-1 3-3s-2-3-3-3-3 1-3 3 2 3 3 3"/>
                            <path d="M12 3c0 1-1 3-3 3s-3-2-3-3 1-3 3-3 3 2 3 3"/>
                            <path d="M12 21c0-1 1-3 3-3s3 2 3 3-1 3-3 3-3-2-3-3"/>
                        </svg>
                    </div>
                    <h2 className="text-3xl font-bold text-black mb-2">Suggested Skills for Level {nextLevel} and Beyond</h2>
                    <p className="text-gray-600 text-lg">Personalized recommendations based on your current skill gaps</p>
                </div>
                
                <div className="space-y-8">
                    {learner.gaps.map((gap, index) => (
                        <div key={index} className="group p-8 rounded-2xl bg-gray-50 hover:bg-white transition-all duration-300 border border-gray-200 hover:border-primary/30 hover:shadow-lg">
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center mb-4">
                                        <h3 className="text-2xl font-bold text-black mr-6">{gap.skill}</h3>
                                        <span className="bg-primary/10 text-primary px-4 py-2 font-semibold rounded-full text-sm border border-primary/20">
                                            NSQF {gap.current_nsqf} → {gap.target_nsqf}
                                        </span>
                                    </div>
                                    <p className="text-gray-600 mb-6 leading-relaxed text-lg">{gap.suggestion}</p>
                                    <div className="flex flex-wrap gap-3">
                                        {toSkillSet(gap.skill).map((s) => (
                                            <span key={s} className="px-4 py-2 rounded-full text-sm bg-white text-gray-600 border border-gray-300 hover:border-primary/30 hover:bg-primary/5 transition-colors">
                                                {s}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <div className="ml-8">
                                    <div className="text-center p-6 bg-primary/10 rounded-2xl border border-primary/20">
                                        <div className="text-4xl font-bold text-primary mb-2">+{gap.target_nsqf - gap.current_nsqf}</div>
                                        <div className="text-sm text-gray-600 font-medium">Levels to Gain</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                    
                    {learner.gaps.length === 0 && (
                        <div className="text-center py-16">
                            <div className="inline-flex items-center justify-center w-20 h-20 bg-primary/10 rounded-3xl mb-6">
                                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                                    <polyline points="22 4 12 14.01 9 11.01"/>
                                </svg>
                            </div>
                            <h3 className="text-2xl font-bold text-black mb-4">Excellent Progress!</h3>
                            <p className="text-gray-600 text-lg max-w-md mx-auto">No skill gaps identified. You're on track to achieve your NSQF goals!</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default NSQFPathPage;
