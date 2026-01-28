import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Mic, Globe, ArrowDown } from 'lucide-react';
import ThreeBackground from './components/ThreeBackground';
import DataChart from './components/DataChart';
import ArticleCard from './components/ArticleCard';
import { 
  APP_TITLE, 
  APP_SUBTITLE, 
  AUTHOR_NAME, 
  INTRO_TEXT, 
  THEORY_TEXT, 
  FINDINGS_TEXT, 
  CONCLUSION_TEXT 
} from './constants';

const App: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden text-ink-black selection:bg-indigo-100">
      
      {/* 3D Background Layer */}
      <ThreeBackground />

      {/* Navigation / Header */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled ? 'bg-white/80 backdrop-blur-md py-4 shadow-sm' : 'bg-transparent py-8'}`}>
        <div className="max-w-6xl mx-auto px-6 flex justify-between items-center">
          <span className="font-serif font-bold text-lg tracking-wider text-deep-blue">SLA RESEARCH</span>
          <div className="hidden md:flex space-x-8 text-sm font-sans tracking-wide text-gray-600">
            <a href="#intro" className="hover:text-indigo-600 transition-colors">Introduction</a>
            <a href="#theory" className="hover:text-indigo-600 transition-colors">Theory</a>
            <a href="#findings" className="hover:text-indigo-600 transition-colors">Findings</a>
            <a href="#conclusion" className="hover:text-indigo-600 transition-colors">Conclusion</a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative z-10 min-h-screen flex flex-col justify-center items-center px-6 text-center">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="max-w-4xl"
        >
          <p className="font-sans text-indigo-600 tracking-widest uppercase text-xs md:text-sm mb-4 font-semibold">
            Task 3: Learner Interview
          </p>
          <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl font-bold text-deep-blue mb-6 leading-tight">
            Finding the <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">Confidence</span> to Speak
          </h1>
          <h2 className="font-serif text-xl md:text-3xl text-gray-600 italic mb-12 max-w-2xl mx-auto">
            {APP_SUBTITLE}
          </h2>
          <div className="flex flex-col items-center space-y-2">
            <div className="h-px w-20 bg-gray-300 mb-2"></div>
            <p className="font-sans text-sm font-medium text-gray-500 uppercase tracking-widest">
              By {AUTHOR_NAME}
            </p>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="absolute bottom-12 animate-bounce"
        >
          <ArrowDown className="w-6 h-6 text-gray-400" />
        </motion.div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-4xl mx-auto px-6 pb-24 space-y-32">
        
        {/* Introduction */}
        <section id="intro" className="pt-12">
          <div className="flex flex-col md:flex-row gap-12 items-start">
            <div className="flex-1">
              <span className="font-sans text-9xl float-left mr-4 -mt-4 text-indigo-200 font-bold leading-none">T</span>
              <p className="font-serif text-xl md:text-2xl leading-relaxed text-gray-800">
                {INTRO_TEXT}
              </p>
            </div>
            <div className="w-full md:w-1/3 border-t border-b border-gray-200 py-6">
              <h3 className="font-sans text-xs uppercase tracking-widest text-gray-400 mb-4">Key Themes</h3>
              <ul className="space-y-4">
                <li className="flex items-center gap-3 text-sm font-medium text-gray-700">
                  <Mic className="w-4 h-4 text-indigo-500" /> Spontaneous Speaking
                </li>
                <li className="flex items-center gap-3 text-sm font-medium text-gray-700">
                  <BookOpen className="w-4 h-4 text-indigo-500" /> Classroom Culture
                </li>
                <li className="flex items-center gap-3 text-sm font-medium text-gray-700">
                  <Globe className="w-4 h-4 text-indigo-500" /> International Posture
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Theoretical Background */}
        <section id="theory" className="relative">
          <div className="absolute -left-20 top-0 text-[10rem] text-gray-100 font-serif font-bold -z-10 select-none hidden lg:block">
            WTC
          </div>
          <h3 className="font-sans text-sm font-bold uppercase tracking-widest text-indigo-600 mb-8">Theoretical Background</h3>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="col-span-2">
               <p className="font-serif text-lg text-gray-700 mb-8 leading-relaxed max-w-2xl">
                 {THEORY_TEXT}
               </p>
            </div>
            
            <ArticleCard 
              title="Willingness to Communicate" 
              description="The probability of engaging in communication when free to choose to do so. A mix of situational context and trait-like endurance."
              delay={0.1}
            />
             <ArticleCard 
              title="International Posture" 
              description="An attitude of openness toward other cultures. In Japan, this often drives motivation more effectively than purely instrumental goals."
              delay={0.2}
            />
             <ArticleCard 
              title="Self-Efficacy" 
              description="Echoing Bandura (1997), this is the belief in one's own ability to act effectively. It combines perceived competence with low anxiety."
              delay={0.3}
            />
             <ArticleCard 
              title="Integrative Motivation" 
              description="The desire to interact with and become like members of the target language community, contrasting with instrumental motivation (study/work)."
              delay={0.4}
            />
          </div>
        </section>

        {/* Quote Break */}
        <section className="py-12">
          <motion.blockquote 
            whileInView={{ opacity: 1, scale: 1 }}
            initial={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.8 }}
            className="text-center font-serif text-2xl md:text-4xl italic text-deep-blue leading-tight"
          >
            "Japanese learners often see the teacher as an authority rather than a facilitator... this reticence may reduce opportunities for authentic communication."
            <footer className="text-sm font-sans mt-6 text-gray-500 not-italic uppercase tracking-widest">— Rushton (2011)</footer>
          </motion.blockquote>
        </section>

        {/* Findings & Data */}
        <section id="findings">
          <h3 className="font-sans text-sm font-bold uppercase tracking-widest text-indigo-600 mb-4">Research Findings</h3>
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-gray-900 mb-8">The Confidence Gap</h2>
          
          <div className="flex flex-col lg:flex-row gap-12 items-center">
            <div className="w-full lg:w-1/2">
               <p className="font-serif text-lg text-gray-700 mb-6 leading-relaxed">
                 {FINDINGS_TEXT}
               </p>
               <p className="font-serif text-lg text-gray-700 leading-relaxed">
                 While the interviewee showed little anxiety, the structure of the Japanese classroom creates a barrier. Outside, where social interaction is natural, WTC thrives.
               </p>
            </div>
            <div className="w-full lg:w-1/2">
              <DataChart />
            </div>
          </div>
        </section>

        {/* Discussion / Conclusion */}
        <section id="conclusion" className="bg-white p-8 md:p-12 rounded-2xl shadow-xl border-t-4 border-indigo-600">
          <div className="flex flex-col md:flex-row gap-8">
            <div className="md:w-1/3">
               <h3 className="font-serif text-3xl font-bold text-gray-900 mb-4">Conclusion</h3>
               <div className="h-1 w-12 bg-indigo-600 mb-6"></div>
               <p className="font-sans text-sm text-gray-500">
                 Motivation and self-confidence are crucial predictors of language use.
               </p>
            </div>
            <div className="md:w-2/3">
              <p className="font-serif text-lg text-gray-700 leading-relaxed mb-6">
                {CONCLUSION_TEXT}
              </p>
              <div className="mt-8 p-4 bg-gray-50 rounded-lg">
                 <h4 className="font-sans font-bold text-sm text-gray-900 mb-2">Key Takeaway</h4>
                 <p className="font-sans text-sm text-gray-600 italic">
                   "Encouraging a more supportive and participatory classroom environment may help Japanese learners transfer their confidence."
                 </p>
              </div>
            </div>
          </div>
        </section>

        {/* References Footer */}
        <footer className="pt-12 border-t border-gray-200">
          <h4 className="font-sans text-sm font-bold uppercase text-gray-400 mb-6">References</h4>
          <ul className="space-y-3 font-sans text-xs text-gray-500">
            <li>Bandura, A. (1997). <em>Self-efficacy: The exercise of control.</em> W. H. Freeman.</li>
            <li>MacIntyre, P. D., et al. (1998). <em>Conceptualizing willingness to communicate in a L2...</em> The Modern Language Journal.</li>
            <li>Rushton, M. (2011). <em>Matching communicative language teaching to a Japanese EFL context...</em> The Language Teacher.</li>
            <li>Yashima, T. (2002). <em>Willingness to communicate in a second language: The Japanese EFL context.</em> The Modern Language Journal.</li>
          </ul>
        </footer>

      </main>
    </div>
  );
};

export default App;