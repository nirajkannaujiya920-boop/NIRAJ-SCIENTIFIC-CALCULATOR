/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Calculator as CalcIcon, 
  RefreshCw, 
  Moon, 
  Sun, 
  Delete, 
  History as HistoryIcon,
  ArrowRightLeft,
  Home as HomeIcon,
  Scale,
  Clock,
  Maximize,
  Box,
  Zap,
  Thermometer,
  Database,
  Percent,
  Tag,
  User,
  ChevronLeft,
  Mic,
  BookOpen,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Activity,
  Layers,
  Divide,
  Minus,
  Plus,
  Equal,
  X,
  Settings,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import * as math from 'mathjs';

type Page = 'home' | 'calculator' | 'converter' | 'gst' | 'discount' | 'bmi' | 'age' | 'math' | 'history' | 'currency';

interface HistoryItem {
  expression: string;
  result: string;
  date: string;
}

const UNIT_LABELS: Record<string, string> = {
  // Categories
  length: "लम्बाई (Length)",
  mass: "तौल (Mass/Weight)",
  time: "समय (Time)",
  area: "क्षेत्रफल (Area)",
  volume: "आयतन (Volume/Capacity)",
  speed: "गति (Speed)",
  data: "डेटा (Data)",
  temperature: "तापमान (Temperature)",
  energy: "ऊर्जा (Energy)",
  pressure: "दबाव (Pressure)",
  power: "शक्ति (Power)",
  angle: "कोण (Angle)",
  force: "बल (Force)",
  
  // Units - Length
  nm: "नैनोमीटर (nm)",
  um: "माइक्रोमीटर (µm)",
  mm: "मिलीमीटर (mm)",
  cm: "सेंटीमीटर (cm)",
  dm: "डेसीमीटर (dm)",
  m: "मीटर (m)",
  dam: "डेकामीटर (dam)",
  hm: "हेक्टोमीटर (hm)",
  km: "किलोमीटर (km)",
  mym: "मिरियामीटर (mym)",
  inch: "इंच (inch)",
  foot: "फुट (foot)",
  yard: "गज (yard)",
  chain: "चेन (chain)",
  furlong: "फर्लांग (furlong)",
  mile: "मील (mile)",
  nmi: "समुद्री मील (nmi)",
  au: "खगोलीय इकाई (AU)",
  ly: "प्रकाश वर्ष (ly)",
  pc: "पारसेक (pc)",
  
  // Units - Mass
  ug: "माइक्रोग्राम (µg)",
  mg: "मिलीग्राम (mg)",
  cg: "सेंटीग्राम (cg)",
  dg: "डेसीग्राम (dg)",
  g: "ग्राम (g)",
  dag: "डेकाग्राम (dag)",
  hg: "हेक्टोग्राम (hg)",
  kg: "किलोग्राम (kg)",
  myg: "मिरियाग्राम (myg)",
  quintal: "क्विंटल (quintal)",
  ton: "टन (ton)",
  oz: "औंस (oz)",
  lb: "पाउंड (lb)",
  st: "स्टोन (st)",
  ct: "कैरेट (ct)",
  
  // Units - Volume
  ml: "मिलीलीटर (ml)",
  cl: "सेंटीलीटर (cl)",
  dl: "डेसीलीटर (dl)",
  l: "लीटर (l)",
  dal: "डेकालीटर (dal)",
  hl: "हेक्टोलीटर (hl)",
  kl: "किलोलीटर (kl)",
  m3: "घन मीटर (m3)",
  in3: "घन इंच (in3)",
  ft3: "घन फुट (ft3)",
  cup: "कप (cup)",
  pt: "पिंट (pt)",
  qt: "क्वार्ट (qt)",
  gal: "गैलन (gal)",
  
  // Units - Area
  mm2: "वर्ग मिलीमीटर (mm2)",
  cm2: "वर्ग सेंटीमीटर (cm2)",
  dm2: "वर्ग डेसीमीटर (dm2)",
  m2: "वर्ग मीटर (m2)",
  are: "आर (are)",
  hectare: "हेक्टेयर (hectare)",
  km2: "वर्ग किलोमीटर (km2)",
  in2: "वर्ग इंच (in2)",
  ft2: "वर्ग फुट (ft2)",
  yd2: "वर्ग गज (yd2)",
  acre: "एकड़ (acre)",
  mile2: "वर्ग मील (mile2)",
  
  // Units - Time
  ms: "मिलीसेकंड (ms)",
  s: "सेकंड (s)",
  min: "मिनट (min)",
  hour: "घंटा (hour)",
  day: "दिन (day)",
  week: "सप्ताह (week)",
  month: "महीना (month)",
  year: "वर्ष (year)",
  
  // Units - Speed
  "m/s": "मीटर/सेकंड (m/s)",
  "km/h": "किमी/घंटा (km/h)",
  "mph": "मील/घंटा (mph)",
  knot: "नॉट (knot)",
  
  // Units - Data
  byte: "बाइट (byte)",
  KB: "किलोबाइट (KB)",
  MB: "मेगाबाइट (MB)",
  GB: "गीगाबाइट (GB)",
  TB: "टेराबाइट (TB)",
  PB: "पेटाबाइट (PB)",
  
  // Units - Temperature
  celsius: "सेल्सियस (Celsius)",
  fahrenheit: "फ़ारेनहाइट (Fahrenheit)",
  kelvin: "केल्विन (Kelvin)",

  // Units - Energy
  J: "जूल (J)",
  kJ: "किलोजूल (kJ)",
  cal: "कैलोरी (cal)",
  kcal: "किलोकैलोरी (kcal)",
  Wh: "वाट-घंटा (Wh)",
  kWh: "किलोवाट-घंटा (kWh)",
  eV: "इलेक्ट्रॉनवोल्ट (eV)",

  // Units - Pressure
  Pa: "पास्कल (Pa)",
  kPa: "किलोपास्कल (kPa)",
  bar: "बार (bar)",
  psi: "साई (psi)",
  atm: "वायुमंडल (atm)",
  torr: "टॉर (torr)",

  // Units - Power
  W: "वाट (W)",
  kW: "किलोवाट (kW)",
  hp: "अश्वशक्ति (hp)",

  // Units - Angle
  deg: "डिग्री (deg)",
  rad: "रेडियन (rad)",
  grad: "ग्रेडियन (grad)",

  // Units - Force
  N: "न्यूटन (N)",
  kN: "किलोन्यूटन (kN)",
  lbf: "पाउंड-बल (lbf)",
  dyn: "डाइन (dyn)"
};

const CONVERTER_DATA = {
  length: { 
    nm: 1e-9, um: 1e-6, mm: 0.001, cm: 0.01, dm: 0.1, m: 1, dam: 10, hm: 100, km: 1000, mym: 10000,
    inch: 0.0254, foot: 0.3048, yard: 0.9144, chain: 20.1168, furlong: 201.168, mile: 1609.34, nmi: 1852, au: 1.496e11, ly: 9.461e15, pc: 3.086e16
  },
  mass: { 
    ug: 1e-9, mg: 1e-6, cg: 1e-5, dg: 0.0001, g: 0.001, dag: 0.01, hg: 0.1, kg: 1, myg: 10, quintal: 100, ton: 1000, oz: 0.0283495, lb: 0.453592, st: 6.35029, ct: 0.0002
  },
  time: { 
    ms: 0.001, s: 1, min: 60, hour: 3600, day: 86400, week: 604800, month: 2592000, year: 31536000 
  },
  area: { 
    mm2: 1e-6, cm2: 0.0001, dm2: 0.01, m2: 1, are: 100, hectare: 10000, km2: 1e6, in2: 0.00064516, ft2: 0.092903, yd2: 0.836127, acre: 4046.86, mile2: 2.59e6
  },
  volume: { 
    ml: 0.001, cl: 0.01, dl: 0.1, l: 1, dal: 10, hl: 100, kl: 1000, m3: 1000, in3: 0.000016387, ft3: 0.0283168, cup: 0.000236588, pt: 0.000473176, qt: 0.000946353, gal: 0.00378541
  },
  speed: { "m/s": 1, "km/h": 0.277778, "mph": 0.44704, knot: 0.514444 },
  data: { byte: 1, KB: 1024, MB: 1048576, GB: 1073741824, TB: 1099511627776, PB: 1125899906842624 },
  temperature: { celsius: "t", fahrenheit: "t", kelvin: "t" },
  energy: { J: 1, kJ: 1000, cal: 4.184, kcal: 4184, Wh: 3600, kWh: 3600000, eV: 1.60218e-19 },
  pressure: { Pa: 1, kPa: 1000, bar: 100000, psi: 6894.76, atm: 101325, torr: 133.322 },
  power: { W: 1, kW: 1000, hp: 745.7 },
  angle: { deg: 1, rad: 57.2958, grad: 0.9 },
  force: { N: 1, kN: 1000, lbf: 4.44822, dyn: 1e-5 }
};

function AdBanner() {
  useEffect(() => {
    const container = document.getElementById('ad-banner-container');
    if (container && !container.hasChildNodes()) {
      const atScript = document.createElement('script');
      atScript.type = 'text/javascript';
      atScript.innerHTML = `
        atOptions = {
          'key' : '09f1d8809bf48bc17265db3f96916867',
          'format' : 'iframe',
          'height' : 50,
          'width' : 320,
          'params' : {}
        };
      `;
      container.appendChild(atScript);

      const invokeScript = document.createElement('script');
      invokeScript.type = 'text/javascript';
      invokeScript.src = "//www.highperformanceformat.com/09f1d8809bf48bc17265db3f96916867/invoke.js";
      container.appendChild(invokeScript);
    }
  }, []);

  return <div id="ad-banner-container" className="flex justify-center items-center w-full h-full" />;
}

export default function App() {
  const [page, setPage] = useState<Page>('home');
  const [isDark, setIsDark] = useState(false);
  const [convCategory, setConvCategory] = useState<keyof typeof CONVERTER_DATA>('length');
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    const saved = localStorage.getItem('calc_history');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('calc_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const openConverter = (cat: keyof typeof CONVERTER_DATA) => {
    setConvCategory(cat);
    setPage('converter');
  };

  return (
    <div className={`min-h-screen ${isDark ? 'dark' : ''} bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 font-sans transition-colors duration-300 pb-20`}>
      {/* Ad Placeholder */}
      <div className="bg-slate-100 dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-800 h-14 flex flex-col justify-center items-center overflow-hidden">
        <div className="text-[8px] text-slate-400 uppercase tracking-[0.2em] mb-1">Sponsored Advertisement</div>
        <AdBanner />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 bg-orange-500 text-white p-4 flex justify-between items-center shadow-md">
        <div className="flex items-center gap-3">
          {page !== 'home' && (
            <button onClick={() => setPage('home')} className="p-1 hover:bg-white/20 rounded-lg transition-colors">
              <ChevronLeft size={24} />
            </button>
          )}
          <h1 className="text-xl font-bold flex items-center gap-2">
            <CalcIcon size={24} className="bg-white/20 p-1 rounded-lg" />
            NIRAJ SCIENTIFIC CALCULATOR
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setPage('history')}
            className={`p-2 hover:bg-white/10 rounded-full transition-colors ${page === 'history' ? 'bg-white/20' : ''}`}
            aria-label="View history"
          >
            <HistoryIcon size={20} />
          </button>
          <button 
            onClick={() => setIsDark(!isDark)}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </header>

      <main className="max-w-md mx-auto p-4">
        <AnimatePresence mode="wait">
          {page === 'home' && (
            <motion.div key="home" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <HomeGrid onOpenConv={openConverter} onOpenCalc={() => setPage('calculator')} onOpenTool={(t) => setPage(t)} />
            </motion.div>
          )}
          {page === 'calculator' && (
            <motion.div key="calc" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
              <Calculator history={history} setHistory={setHistory} />
            </motion.div>
          )}
          {page === 'math' && (
            <motion.div key="math" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
              <MathSection onOpenTool={(t) => setPage(t)} />
            </motion.div>
          )}
          {page === 'history' && (
            <motion.div key="history" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
              <HistoryView history={history} setHistory={setHistory} />
            </motion.div>
          )}
          {page === 'currency' && (
            <motion.div key="currency" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
              <CurrencyConverter />
            </motion.div>
          )}
          {page === 'converter' && (
            <motion.div key="conv" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <Converter category={convCategory} setCategory={setConvCategory} />
            </motion.div>
          )}
          {page === 'gst' && (
            <motion.div key="gst" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
              <GSTCalculator />
            </motion.div>
          )}
          {page === 'discount' && (
            <motion.div key="discount" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
              <DiscountCalculator />
            </motion.div>
          )}
          {page === 'bmi' && (
            <motion.div key="bmi" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
              <BMICalculator />
            </motion.div>
          )}
          {page === 'age' && (
            <motion.div key="age" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
              <AgeCalculator />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Navigation Footer */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white dark:bg-zinc-900 border-t border-slate-200 dark:border-zinc-800 flex justify-around items-center h-16 shadow-lg z-40">
        <button 
          onClick={() => setPage('calculator')}
          className={`flex flex-col items-center justify-center w-full h-full gap-1 transition-colors ${page === 'calculator' ? 'text-orange-500' : 'text-slate-400'}`}
        >
          <CalcIcon size={22} />
          <span className="text-[10px] font-bold uppercase">Calc</span>
        </button>
        <button 
          onClick={() => setPage('home')}
          className={`flex flex-col items-center justify-center w-full h-full gap-1 transition-colors ${page === 'home' ? 'text-orange-500' : 'text-slate-400'}`}
        >
          <HomeIcon size={22} />
          <span className="text-[10px] font-bold uppercase">Home</span>
        </button>
        <button 
          onClick={() => setPage('math')}
          className={`flex flex-col items-center justify-center w-full h-full gap-1 transition-colors ${page === 'math' ? 'text-orange-500' : 'text-slate-400'}`}
        >
          <BookOpen size={22} />
          <span className="text-[10px] font-bold uppercase">Math</span>
        </button>
        <button 
          onClick={() => setPage('converter')}
          className={`flex flex-col items-center justify-center w-full h-full gap-1 transition-colors ${page === 'converter' ? 'text-orange-500' : 'text-slate-400'}`}
        >
          <RefreshCw size={22} />
          <span className="text-[10px] font-bold uppercase">Conv</span>
        </button>
      </footer>
    </div>
  );
}

function HomeGrid({ onOpenConv, onOpenCalc, onOpenTool }: { 
  onOpenConv: (cat: keyof typeof CONVERTER_DATA) => void, 
  onOpenCalc: () => void,
  onOpenTool: (t: Page) => void
}) {
  const items = [
    { id: 'calc', label: 'कैलकुलेटर', icon: <CalcIcon className="text-slate-600 dark:text-zinc-400" />, type: 'calc' },
    { id: 'math', label: 'गणित (Math)', icon: <BookOpen className="text-indigo-600" />, type: 'tool' },
    { id: 'currency', label: 'मुद्रा (Currency)', icon: <DollarSign className="text-green-600" />, type: 'tool' },
    { id: 'length', label: 'लम्बाई', icon: <ArrowRightLeft className="text-blue-500" />, type: 'conv' },
    { id: 'mass', label: 'तौल', icon: <Scale className="text-emerald-500" />, type: 'conv' },
    { id: 'time', label: 'समय', icon: <Clock className="text-purple-500" />, type: 'conv' },
    { id: 'area', label: 'क्षेत्रफल', icon: <Maximize className="text-orange-500" />, type: 'conv' },
    { id: 'volume', label: 'आयतन', icon: <Box className="text-cyan-500" />, type: 'conv' },
    { id: 'speed', label: 'गति', icon: <Zap className="text-yellow-500" />, type: 'conv' },
    { id: 'temperature', label: 'तापमान', icon: <Thermometer className="text-red-500" />, type: 'conv' },
    { id: 'gst', label: 'जीएसटी', icon: <Percent className="text-rose-500" />, type: 'tool' },
    { id: 'discount', label: 'छूट', icon: <Tag className="text-green-500" />, type: 'tool' },
    { id: 'bmi', label: 'बीएमआई', icon: <User className="text-teal-500" />, type: 'tool' },
    { id: 'age', label: 'आयु', icon: <Clock className="text-blue-400" />, type: 'tool' },
    { id: 'energy', label: 'ऊर्जा', icon: <Zap className="text-amber-500" />, type: 'conv' },
    { id: 'data', label: 'डेटा', icon: <Database className="text-indigo-500" />, type: 'conv' },
  ];

  return (
    <div className="grid grid-cols-3 gap-3 pb-4">
      {items.map((item) => (
        <button
          key={item.id}
          onClick={() => {
            if (item.type === 'conv') onOpenConv(item.id as any);
            else if (item.type === 'calc') onOpenCalc();
            else onOpenTool(item.id as any);
          }}
          className="bg-white dark:bg-zinc-900 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-zinc-800 flex flex-col items-center gap-3 active:scale-95 transition-all hover:border-orange-200 dark:hover:border-orange-900/50"
        >
          <div className="p-2 bg-slate-50 dark:bg-zinc-800 rounded-lg">
            {item.icon}
          </div>
          <span className="text-[10px] sm:text-xs font-bold text-slate-600 dark:text-zinc-300 text-center">{item.label}</span>
        </button>
      ))}
    </div>
  );
}

function Calculator({ history, setHistory }: { history: HistoryItem[], setHistory: React.Dispatch<React.SetStateAction<HistoryItem[]>> }) {
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState('0');
  const [isScientific, setIsScientific] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const handlePress = (val: string) => {
    setExpression(prev => prev + val);
  };

  const handleClear = () => {
    setExpression('');
    setResult('0');
  };

  const handleDelete = () => {
    setExpression(prev => prev.slice(0, -1));
  };

  const handleCalculate = () => {
    if (!expression) return;
    try {
      let sanitized = expression
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/−/g, '-')
        .replace(/sin\(/g, 'sin(')
        .replace(/cos\(/g, 'cos(')
        .replace(/tan\(/g, 'tan(')
        .replace(/log\(/g, 'log10(')
        .replace(/ln\(/g, 'log(')
        .replace(/√\(/g, 'sqrt(')
        .replace(/\^/g, '^')
        .replace(/π/g, 'PI')
        .replace(/e/g, 'E');

      const r = math.evaluate(sanitized);
      const formattedResult = String(typeof r === 'number' ? Number(r.toFixed(8)) : r);
      setResult(formattedResult);
      
      const newItem: HistoryItem = { 
        expression, 
        result: formattedResult,
        date: new Date().toLocaleString()
      };
      setHistory(prev => [newItem, ...prev].slice(0, 50));
    } catch (err) {
      console.error(err);
      setResult('Error');
    }
  };

  const startVoice = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice recognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'hi-IN'; // Default to Hindi
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      let processed = transcript
        .toLowerCase()
        .replace(/प्लस|जोड़|plus/g, '+')
        .replace(/माइनस|घटाव|minus/g, '-')
        .replace(/गुणा|इनटू|गुना|times|multiplied by/g, '×')
        .replace(/भाग|डिवाइड|divided by/g, '÷')
        .replace(/पॉइंट|बिंदु|point/g, '.')
        .replace(/बराबर|इक्वल|equal/g, '=')
        .replace(/एक|one/g, '1')
        .replace(/दो|two/g, '2')
        .replace(/तीन|three/g, '3')
        .replace(/चार|four/g, '4')
        .replace(/पांच|five/g, '5')
        .replace(/छह|six/g, '6')
        .replace(/सात|seven/g, '7')
        .replace(/आठ|eight/g, '8')
        .replace(/नौ|nine/g, '9')
        .replace(/शून्य|जीरो|zero/g, '0')
        .replace(/[^0-9+\-×÷.()]/g, '');
      
      if (processed.includes('=')) {
        handleCalculate();
      } else {
        setExpression(prev => prev + processed);
      }
    };
    recognition.start();
  };

  const mainButtons = [
    { label: '(', type: 'op' }, { label: ')', type: 'op' }, { label: 'DEL', type: 'del' }, { label: '÷', type: 'op' },
    { label: '7', type: 'num' }, { label: '8', type: 'num' }, { label: '9', type: 'num' }, { label: '×', type: 'op' },
    { label: '4', type: 'num' }, { label: '5', type: 'num' }, { label: '6', type: 'num' }, { label: '−', type: 'op' },
    { label: '1', type: 'num' }, { label: '2', type: 'num' }, { label: '3', type: 'num' }, { label: '+', type: 'op' },
    { label: '0', type: 'num' }, { label: '.', type: 'num' }, { label: 'π', type: 'num' }, { label: 'e', type: 'num' },
  ];

  const sciButtons = [
    { label: 'sin(', type: 'sci' }, { label: 'cos(', type: 'sci' }, { label: 'tan(', type: 'sci' }, { label: '^', type: 'sci' },
    { label: 'log(', type: 'sci' }, { label: 'ln(', type: 'sci' }, { label: '√(', type: 'sci' }, { label: '!', type: 'sci' },
  ];

  return (
    <div className="space-y-4">
      <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-800 text-right min-h-[140px] flex flex-col justify-end gap-2 relative overflow-hidden">
        <div className="absolute top-2 left-2 flex gap-2">
          <button 
            onClick={() => setIsScientific(!isScientific)}
            className={`p-1.5 rounded-lg text-[10px] font-bold uppercase transition-colors ${isScientific ? 'bg-orange-500 text-white' : 'bg-slate-100 dark:bg-zinc-800 text-slate-500'}`}
          >
            Sci
          </button>
          <button 
            onClick={startVoice}
            className={`p-1.5 rounded-lg transition-colors ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-100 dark:bg-zinc-800 text-slate-500'}`}
          >
            <Mic size={14} />
          </button>
        </div>
        <div className="text-slate-400 dark:text-zinc-500 text-lg font-mono overflow-hidden whitespace-nowrap">
          {expression || ' '}
        </div>
        <div className="text-4xl font-bold text-slate-900 dark:text-zinc-100 overflow-hidden whitespace-nowrap">
          {result}
        </div>
      </div>

      {isScientific && (
        <motion.div 
          initial={{ height: 0, opacity: 0 }} 
          animate={{ height: 'auto', opacity: 1 }}
          className="grid grid-cols-4 gap-2"
        >
          {sciButtons.map(btn => (
            <button
              key={btn.label}
              onClick={() => handlePress(btn.label)}
              className="h-10 rounded-lg text-sm font-bold bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-zinc-700 active:scale-95"
            >
              {btn.label}
            </button>
          ))}
        </motion.div>
      )}

      <div className="grid grid-cols-4 gap-3">
        {mainButtons.map((btn) => (
          <button
            key={btn.label}
            onClick={() => {
              if (btn.type === 'del') handleDelete();
              else handlePress(btn.label);
            }}
            className={`h-14 sm:h-16 rounded-xl text-xl font-medium transition-all active:scale-95 flex items-center justify-center
              ${btn.type === 'op' ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400' : 
                btn.type === 'del' ? 'bg-red-50 dark:bg-red-900/20 text-red-500' : 
                'bg-white dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 shadow-sm border border-slate-100 dark:border-zinc-700'}`}
          >
            {btn.label === 'DEL' ? <Delete size={20} /> : btn.label}
          </button>
        ))}
        <button
          onClick={handleClear}
          className="h-14 sm:h-16 rounded-xl text-xl font-bold bg-slate-100 dark:bg-zinc-700 text-slate-600 dark:text-zinc-300 active:scale-95"
        >
          AC
        </button>
        <button
          onClick={handleCalculate}
          className="col-span-3 h-14 sm:h-16 rounded-xl text-2xl font-bold bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-600/20 active:scale-95"
        >
          =
        </button>
      </div>
    </div>
  );
}
function Converter({ category, setCategory }: { category: keyof typeof CONVERTER_DATA, setCategory: (c: any) => void }) {
  const [unit1, setUnit1] = useState('');
  const [unit2, setUnit2] = useState('');
  const [val1, setVal1] = useState('');
  const [val2, setVal2] = useState('');

  const units = useMemo(() => Object.keys(CONVERTER_DATA[category]), [category]);

  useEffect(() => {
    setUnit1(units[0]);
    setUnit2(units[1] || units[0]);
    setVal1('');
    setVal2('');
  }, [units, category]);

  const convert = (value: number, from: string, to: string, type: keyof typeof CONVERTER_DATA) => {
    if (type === 'temperature') {
      if (from === 'celsius' && to === 'fahrenheit') return (value * 9/5) + 32;
      if (from === 'fahrenheit' && to === 'celsius') return (value - 32) * 5/9;
      if (from === 'celsius' && to === 'kelvin') return value + 273.15;
      if (from === 'kelvin' && to === 'celsius') return value - 273.15;
      if (from === 'fahrenheit' && to === 'kelvin') return (value - 32) * 5/9 + 273.15;
      if (from === 'kelvin' && to === 'fahrenheit') return (value - 273.15) * 9/5 + 32;
      return value;
    }
    const data = CONVERTER_DATA[type] as Record<string, number>;
    const base = value * data[from];
    return base / data[to];
  };

  const handleVal1Change = (v: string) => {
    setVal1(v);
    const num = parseFloat(v);
    if (!isNaN(num)) {
      const res = convert(num, unit1, unit2, category);
      setVal2(res.toFixed(6).replace(/\.?0+$/, ''));
    } else {
      setVal2('');
    }
  };

  const handleVal2Change = (v: string) => {
    setVal2(v);
    const num = parseFloat(v);
    if (!isNaN(num)) {
      const res = convert(num, unit2, unit1, category);
      setVal1(res.toFixed(6).replace(/\.?0+$/, ''));
    } else {
      setVal1('');
    }
  };

  const swap = () => {
    const tempUnit = unit1;
    setUnit1(unit2);
    setUnit2(tempUnit);
    const tempVal = val1;
    setVal1(val2);
    setVal2(tempVal);
  };

  return (
    <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-800 space-y-6">
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Category (श्रेणी)</label>
        <select 
          value={category}
          onChange={(e) => setCategory(e.target.value as any)}
          className="w-full p-3 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all"
        >
          {Object.keys(CONVERTER_DATA).map(cat => (
            <option key={cat} value={cat}>{UNIT_LABELS[cat] || cat.toUpperCase()}</option>
          ))}
        </select>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <input 
            type="number"
            value={val1}
            onChange={(e) => handleVal1Change(e.target.value)}
            placeholder="0"
            className="w-full text-2xl font-bold p-4 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all"
          />
          <select 
            value={unit1}
            onChange={(e) => {
              setUnit1(e.target.value);
              const num = parseFloat(val1);
              if (!isNaN(num)) setVal2(convert(num, e.target.value, unit2, category).toFixed(6).replace(/\.?0+$/, ''));
            }}
            className="w-full p-2 text-sm bg-transparent text-slate-500 dark:text-zinc-400 font-medium outline-none"
          >
            {units.map(u => <option key={u} value={u}>{UNIT_LABELS[u] || u}</option>)}
          </select>
        </div>

        <div className="flex justify-center">
          <button 
            onClick={swap}
            className="p-3 bg-orange-500 text-white rounded-full shadow-lg shadow-orange-500/30 active:scale-90 transition-transform"
          >
            <ArrowRightLeft size={20} />
          </button>
        </div>

        <div className="space-y-2">
          <input 
            type="number"
            value={val2}
            onChange={(e) => handleVal2Change(e.target.value)}
            placeholder="0"
            className="w-full text-2xl font-bold p-4 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all"
          />
          <select 
            value={unit2}
            onChange={(e) => {
              setUnit2(e.target.value);
              const num = parseFloat(val1);
              if (!isNaN(num)) setVal2(convert(num, unit1, e.target.value, category).toFixed(6).replace(/\.?0+$/, ''));
            }}
            className="w-full p-2 text-sm bg-transparent text-slate-500 dark:text-zinc-400 font-medium outline-none"
          >
            {units.map(u => <option key={u} value={u}>{UNIT_LABELS[u] || u}</option>)}
          </select>
        </div>
      </div>
    </div>
  );
}

function HistoryView({ history, setHistory }: { history: HistoryItem[], setHistory: React.Dispatch<React.SetStateAction<HistoryItem[]>> }) {
  const clearHistory = () => {
    if (window.confirm("क्या आप सारा इतिहास मिटाना चाहते हैं?")) {
      setHistory([]);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-slate-800 dark:text-zinc-100 flex items-center gap-2">
          <HistoryIcon className="text-orange-500" size={20} /> गणना इतिहास (History)
        </h3>
        {history.length > 0 && (
          <button 
            onClick={clearHistory}
            className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
          >
            <Trash2 size={18} />
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="bg-white dark:bg-zinc-900 p-10 rounded-2xl border border-dashed border-slate-200 dark:border-zinc-800 text-center">
          <HistoryIcon size={48} className="mx-auto text-slate-200 dark:text-zinc-800 mb-4" />
          <p className="text-slate-400 dark:text-zinc-500 font-medium">कोई इतिहास नहीं मिला</p>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((item, i) => (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={i} 
              className="bg-white dark:bg-zinc-900 p-4 rounded-xl border border-slate-100 dark:border-zinc-800 shadow-sm"
            >
              <div className="flex justify-between items-start mb-1">
                <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-600 uppercase tracking-wider">{item.date}</span>
              </div>
              <div className="text-slate-500 dark:text-zinc-400 font-mono text-sm mb-1">{item.expression}</div>
              <div className="text-xl font-bold text-orange-500">= {item.result}</div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function CurrencyConverter() {
  const [amount, setAmount] = useState('100');
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('INR');
  const [rates, setRates] = useState<Record<string, number>>({
    "USD": 1, "INR": 83.35, "EUR": 0.92, "GBP": 0.79, "JPY": 151.6, "CAD": 1.35, "AUD": 1.53, "AED": 3.67, "SAR": 3.75, "CNY": 7.23
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('https://open.er-api.com/v6/latest/USD')
      .then(res => {
        if (!res.ok) throw new Error('Network response was not ok');
        return res.json();
      })
      .then(data => {
        if (data && data.rates) {
          setRates(data.rates);
          setError(null);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Currency fetch error:', err);
        setError("लाइव रेट लोड करने में विफल (Using fallback rates)");
        setLoading(false);
      });
  }, []);

  const result = !rates[from] || !rates[to] 
    ? '...' 
    : ((parseFloat(amount) || 0) * (rates[to] / rates[from])).toFixed(2);

  const currencies = Object.keys(rates).sort();

  const swap = () => {
    setFrom(to);
    setTo(from);
  };

  return (
    <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-800 space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-slate-800 dark:text-zinc-100 flex items-center gap-2">
          <DollarSign className="text-green-600" size={20} /> मुद्रा परिवर्तक (Currency)
        </h3>
        {loading && <div className="w-4 h-4 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div>}
      </div>
      
      {error && <div className="text-[10px] text-orange-500 bg-orange-50 dark:bg-orange-900/20 p-2 rounded-lg text-center font-bold uppercase">{error}</div>}

      <div className="space-y-4">
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-400 uppercase">राशि (Amount)</label>
          <input 
            type="number" 
            value={amount} 
            onChange={(e) => setAmount(e.target.value)} 
            placeholder="0"
            className="w-full p-4 text-2xl font-bold bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase">से (From)</label>
            <select 
              value={from} 
              onChange={(e) => setFrom(e.target.value)}
              className="w-full p-3 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl outline-none"
            >
              {currencies.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="flex justify-center">
            <button 
              onClick={swap}
              className="p-3 bg-green-600 text-white rounded-full shadow-lg shadow-green-600/30 active:scale-90 transition-transform"
            >
              <ArrowRightLeft size={20} />
            </button>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase">को (To)</label>
            <select 
              value={to} 
              onChange={(e) => setTo(e.target.value)}
              className="w-full p-3 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl outline-none"
            >
              {currencies.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div className="pt-4 text-center">
          <div className="text-sm text-slate-400 dark:text-zinc-500 font-medium uppercase tracking-widest mb-1">परिवर्तित राशि (Converted Amount)</div>
          <div className="text-4xl font-black text-green-600 dark:text-green-400">{result} {to}</div>
          <div className="text-[10px] text-slate-400 mt-2 italic">* {error ? 'Fallback rates used' : 'Rates are updated daily'}</div>
        </div>
      </div>
    </div>
  );
}

function MathSection({ onOpenTool }: { onOpenTool: (t: Page) => void }) {
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);

  const topics = [
    { id: 'work', label: 'काम, समय और दूरी', icon: <Clock className="text-blue-500" />, desc: 'Work, Time & Distance' },
    { id: 'profit', label: 'लाभ और हानि', icon: <TrendingUp className="text-green-500" />, desc: 'Profit & Loss' },
    { id: 'percent', label: 'प्रतिशत', icon: <Percent className="text-rose-500" />, desc: 'Percentage' },
    { id: 'interest', label: 'ब्याज (SI & CI)', icon: <DollarSign className="text-amber-500" />, desc: 'Simple & Compound Interest' },
    { id: 'stock', label: 'स्टॉक, शेयर और छूट', icon: <Activity className="text-purple-500" />, desc: 'Stock, Share & Discount' },
    { id: 'arithmetic', label: 'अंकगणित (Arithmetic)', icon: <Layers className="text-indigo-500" />, desc: 'LCM, HCF, Average' },
    { id: 'ratio', label: 'अनुपात (Ratio)', icon: <ArrowRightLeft className="text-orange-600" />, desc: 'Ratio & Proportion' },
    { id: 'geometry', label: 'क्षेत्रमिति (Geometry)', icon: <Maximize className="text-blue-500" />, desc: 'Area, Perimeter, Volume' },
    { id: 'numbers', label: 'संख्या पद्धति (Numbers)', icon: <Database className="text-purple-600" />, desc: 'Binary, Hex, Octal' },
    { id: 'roman', label: 'रोमन संख्या (Roman)', icon: <Zap className="text-yellow-600" />, desc: 'Roman Numerals Converter' },
    { id: 'converter', label: 'इकाई परिवर्तक (Units)', icon: <RefreshCw className="text-cyan-600" />, desc: 'Length, Mass, Time, etc.' },
  ];

  if (selectedTopic) {
    return (
      <div className="space-y-4">
        <button 
          onClick={() => setSelectedTopic(null)}
          className="flex items-center gap-2 text-slate-500 dark:text-zinc-400 font-bold text-sm mb-2 hover:text-orange-500 transition-colors"
        >
          <ChevronLeft size={18} /> वापस (Back)
        </button>
        <MathCalculator topic={selectedTopic} setTopic={setSelectedTopic} topics={topics} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-orange-500/10 p-4 rounded-2xl border border-orange-200 dark:border-orange-900/30">
        <h2 className="text-lg font-bold text-orange-600 dark:text-orange-400 flex items-center gap-2 mb-1">
          <BookOpen size={20} /> गणित अनुभाग (Math Section)
        </h2>
        <p className="text-xs text-slate-500 dark:text-zinc-500">विभिन्न गणितीय गणनाओं के लिए श्रेणी चुनें</p>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {topics.map(topic => (
          <button
            key={topic.id}
            onClick={() => {
              if (topic.id === 'converter') onOpenTool('converter');
              else setSelectedTopic(topic.id);
            }}
            className="bg-white dark:bg-zinc-900 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-800 flex items-center gap-4 active:scale-[0.98] transition-all hover:border-orange-300 dark:hover:border-orange-900"
          >
            <div className="p-3 bg-slate-50 dark:bg-zinc-800 rounded-xl">
              {topic.icon}
            </div>
            <div className="text-left">
              <div className="font-bold text-slate-800 dark:text-zinc-100">{topic.label}</div>
              <div className="text-[10px] text-slate-400 dark:text-zinc-500 uppercase font-bold tracking-wider">{topic.desc}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function MathCalculator({ topic, setTopic, topics }: { topic: string, setTopic: (t: string) => void, topics: any[] }) {
  const [inputs, setInputs] = useState<Record<string, string>>({
    val1: '',
    type1: '',
    val2: '',
    type2: '',
    // Fallbacks for multi-input tools like interest
    p: '', r: '', t: '',
    nums: '',
    val: '',
    fromBase: '10',
    toBase: '2',
    mode: 'decToRom'
  });
  const [result, setResult] = useState<string | null>(null);

  // Define variable sets for each topic
  const topicConfig: Record<string, { label: string, units: { id: string, label: string }[] }> = {
    work: {
      label: 'काम, समय और दूरी',
      units: [
        { id: 'speed', label: 'गति (Speed)' },
        { id: 'time', label: 'समय (Time)' },
        { id: 'distance', label: 'दूरी (Distance)' }
      ]
    },
    profit: {
      label: 'लाभ और हानि',
      units: [
        { id: 'cp', label: 'क्रय मूल्य (CP)' },
        { id: 'sp', label: 'विक्रय मूल्य (SP)' },
        { id: 'profit', label: 'लाभ (Profit)' },
        { id: 'loss', label: 'हानि (Loss)' }
      ]
    },
    percent: {
      label: 'प्रतिशत',
      units: [
        { id: 'total', label: 'कुल (Total)' },
        { id: 'part', label: 'हिस्सा (Part)' },
        { id: 'percent', label: 'प्रतिशत (%)' }
      ]
    },
    stock: {
      label: 'स्टॉक और छूट',
      units: [
        { id: 'price', label: 'मूल्य (Price)' },
        { id: 'discount', label: 'छूट (Discount %)' },
        { id: 'savings', label: 'बचत (Savings)' }
      ]
    },
    numbers: {
      label: 'संख्या पद्धति',
      units: [
        { id: '10', label: 'Decimal (10)' },
        { id: '2', label: 'Binary (2)' },
        { id: '8', label: 'Octal (8)' },
        { id: '16', label: 'Hexadecimal (16)' }
      ]
    },
    roman: {
      label: 'रोमन संख्या',
      units: [
        { id: 'dec', label: 'Decimal' },
        { id: 'rom', label: 'Roman' }
      ]
    }
  };

  useEffect(() => {
    const config = topicConfig[topic];
    if (config) {
      setInputs(prev => ({
        ...prev,
        type1: config.units[0].id,
        type2: config.units[1].id,
        val1: '',
        val2: ''
      }));
    }
    setResult(null);
  }, [topic]);

  const calculate = () => {
    try {
      if (topic === 'work') {
        const v1 = parseFloat(inputs.val1);
        const v2 = parseFloat(inputs.val2);
        const t1 = inputs.type1;
        const t2 = inputs.type2;

        if (!v1 || !v2 || t1 === t2) return;

        let res = '';
        const types = [t1, t2];
        
        if (types.includes('speed') && types.includes('time')) {
          res = `दूरी (Distance) = ${(v1 * v2).toFixed(2)}`;
        } else if (types.includes('distance') && types.includes('speed')) {
          const dist = t1 === 'distance' ? v1 : v2;
          const speed = t1 === 'speed' ? v1 : v2;
          res = `समय (Time) = ${(dist / speed).toFixed(2)}`;
        } else if (types.includes('distance') && types.includes('time')) {
          const dist = t1 === 'distance' ? v1 : v2;
          const time = t1 === 'time' ? v1 : v2;
          res = `गति (Speed) = ${(dist / time).toFixed(2)}`;
        }
        setResult(res);
      } else if (topic === 'profit') {
        const v1 = parseFloat(inputs.val1);
        const v2 = parseFloat(inputs.val2);
        const t1 = inputs.type1;
        const t2 = inputs.type2;

        if (!v1 || !v2 || t1 === t2) return;

        if (t1 === 'cp' && t2 === 'sp') {
          if (v2 > v1) setResult(`लाभ (Profit) = ${(v2 - v1).toFixed(2)} (${((v2 - v1) / v1 * 100).toFixed(2)}%)`);
          else setResult(`हानि (Loss) = ${(v1 - v2).toFixed(2)} (${((v1 - v2) / v1 * 100).toFixed(2)}%)`);
        } else if ((t1 === 'cp' && t2 === 'profit') || (t1 === 'profit' && t2 === 'cp')) {
          const cp = t1 === 'cp' ? v1 : v2;
          const profit = t1 === 'profit' ? v1 : v2;
          setResult(`विक्रय मूल्य (SP) = ${(cp + profit).toFixed(2)}`);
        } else if ((t1 === 'cp' && t2 === 'loss') || (t1 === 'loss' && t2 === 'cp')) {
          const cp = t1 === 'cp' ? v1 : v2;
          const loss = t1 === 'loss' ? v1 : v2;
          setResult(`विक्रय मूल्य (SP) = ${(cp - loss).toFixed(2)}`);
        }
      } else if (topic === 'percent') {
        const v1 = parseFloat(inputs.val1);
        const v2 = parseFloat(inputs.val2);
        const t1 = inputs.type1;
        const t2 = inputs.type2;

        if (!v1 || !v2 || t1 === t2) return;

        if (t1 === 'total' && t2 === 'part') {
          setResult(`प्रतिशत (%) = ${(v2 / v1 * 100).toFixed(2)}%`);
        } else if ((t1 === 'total' && t2 === 'percent') || (t1 === 'percent' && t2 === 'total')) {
          const total = t1 === 'total' ? v1 : v2;
          const percent = t1 === 'percent' ? v1 : v2;
          setResult(`हिस्सा (Part) = ${(total * percent / 100).toFixed(2)}`);
        }
      } else if (topic === 'stock') {
        const v1 = parseFloat(inputs.val1);
        const v2 = parseFloat(inputs.val2);
        const t1 = inputs.type1;
        const t2 = inputs.type2;

        if (!v1 || !v2 || t1 === t2) return;

        if (t1 === 'price' && t2 === 'discount') {
          const savings = (v1 * v2) / 100;
          setResult(`बचत (Savings) = ${savings.toFixed(2)}\nअंतिम मूल्य (Final) = ${(v1 - savings).toFixed(2)}`);
        } else if ((t1 === 'price' && t2 === 'savings') || (t1 === 'savings' && t2 === 'price')) {
          const price = t1 === 'price' ? v1 : v2;
          const savings = t1 === 'savings' ? v1 : v2;
          setResult(`छूट (Discount) = ${(savings / price * 100).toFixed(2)}%`);
        }
      } else if (topic === 'numbers') {
        const val = inputs.val1;
        const fromBase = parseInt(inputs.type1);
        const toBase = parseInt(inputs.type2);
        if (val) {
          try {
            const decimal = parseInt(val, fromBase);
            if (isNaN(decimal)) throw new Error();
            setResult(`Decimal: ${decimal}\nBinary: ${decimal.toString(2)}\nOctal: ${decimal.toString(8)}\nHex: ${decimal.toString(16).toUpperCase()}\n\nSelected Result (${toBase}): ${decimal.toString(toBase).toUpperCase()}`);
          } catch {
            setResult("Invalid input for selected base");
          }
        }
      } else if (topic === 'roman') {
        const val = inputs.val1.toUpperCase();
        const t1 = inputs.type1;
        const t2 = inputs.type2;

        if (!val) return;

        const romanToDecimal = (str: string) => {
          const map: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
          let res = 0;
          for (let i = 0; i < str.length; i++) {
            const curr = map[str[i]];
            const next = map[str[i + 1]];
            if (next > curr) {
              res += next - curr;
              i++;
            } else {
              res += curr;
            }
          }
          return res;
        };

        const decimalToRoman = (num: number) => {
          const map: [number, string][] = [
            [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
            [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
            [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']
          ];
          let res = '';
          for (const [val, char] of map) {
            while (num >= val) {
              res += char;
              num -= val;
            }
          }
          return res;
        };

        if (t1 === 'dec' && t2 === 'rom') {
          const num = parseInt(val);
          if (num > 0 && num < 4000) setResult(`Roman: ${decimalToRoman(num)}`);
          else setResult("Please enter 1-3999");
        } else if (t1 === 'rom' && t2 === 'dec') {
          if (/^[IVXLCDM]+$/.test(val)) setResult(`Decimal: ${romanToDecimal(val)}`);
          else setResult("Invalid Roman Numeral");
        } else {
          setResult(val);
        }
      } else if (topic === 'interest') {
        const p = parseFloat(inputs.p);
        const r = parseFloat(inputs.r);
        const t = parseFloat(inputs.t);
        if (p && r && t) {
          const si = (p * r * t) / 100;
          const ci = p * (Math.pow((1 + r / 100), t)) - p;
          setResult(`साधारण ब्याज (SI): ${si.toFixed(2)}\nचक्रवृद्धि ब्याज (CI): ${ci.toFixed(2)}`);
        }
      } else if (topic === 'stock') {
        const price = parseFloat(inputs.price);
        const discount = parseFloat(inputs.discount);
        if (price && discount) {
          const savings = (price * discount) / 100;
          setResult(`बचत (Savings): ${savings.toFixed(2)}\nअंतिम मूल्य (Final): ${(price - savings).toFixed(2)}`);
        }
      } else if (topic === 'arithmetic') {
        const nums = inputs.nums.split(',').map(n => parseInt(n.trim())).filter(n => !isNaN(n));
        if (nums.length > 0) {
          const avg = nums.reduce((a, b) => a + b, 0) / nums.length;
          const lcmValue = nums.length > 1 ? (math as any).lcm(nums) : nums[0];
          const hcfValue = nums.length > 1 ? (math as any).gcd(nums) : nums[0];
          setResult(`औसत (Average) = ${avg.toFixed(2)}\nलघुत्तम समापवर्त्य (LCM) = ${lcmValue}\nमहत्तम समापवर्तक (HCF) = ${hcfValue}`);
        }
      } else if (topic === 'ratio') {
        const a = parseFloat(inputs.a);
        const b = parseFloat(inputs.b);
        const c = parseFloat(inputs.c);
        const d = parseFloat(inputs.d);
        if (a && b && c) setResult(`चौथा अनुपात (d) = ${(b * c) / a}`);
        else if (a && b && d) setResult(`तीसरा अनुपात (c) = ${(a * d) / b}`);
      } else if (topic === 'geometry') {
        const shape = inputs.shape || 'square';
        const side = parseFloat(inputs.side);
        const l = parseFloat(inputs.l);
        const w = parseFloat(inputs.w);
        const r = parseFloat(inputs.r);
        const h = parseFloat(inputs.h);

        if (shape === 'square' && side) {
          setResult(`क्षेत्रफल (Area) = ${side * side}\nपरिमाप (Perimeter) = ${4 * side}`);
        } else if (shape === 'rectangle' && l && w) {
          setResult(`क्षेत्रफल (Area) = ${l * w}\nपरिमाप (Perimeter) = ${2 * (l + w)}`);
        } else if (shape === 'circle' && r) {
          setResult(`क्षेत्रफल (Area) = ${(Math.PI * r * r).toFixed(2)}\nपरिधि (Circumference) = ${(2 * Math.PI * r).toFixed(2)}`);
        } else if (shape === 'cube' && side) {
          setResult(`आयतन (Volume) = ${Math.pow(side, 3)}\nपृष्ठीय क्षेत्रफल (Surface Area) = ${6 * side * side}`);
        } else if (shape === 'cylinder' && r && h) {
          setResult(`आयतन (Volume) = ${(Math.PI * r * r * h).toFixed(2)}\nवक्र पृष्ठीय क्षेत्रफल (CSA) = ${(2 * Math.PI * r * h).toFixed(2)}`);
        }
      } else if (topic === 'numbers') {
        const val = inputs.val;
        const fromBase = parseInt(inputs.fromBase || '10');
        const toBase = parseInt(inputs.toBase || '2');
        if (val) {
          try {
            const decimal = parseInt(val, fromBase);
            if (isNaN(decimal)) throw new Error();
            setResult(`Decimal: ${decimal}\nBinary: ${decimal.toString(2)}\nOctal: ${decimal.toString(8)}\nHex: ${decimal.toString(16).toUpperCase()}\n\nSelected Result (${toBase}): ${decimal.toString(toBase).toUpperCase()}`);
          } catch {
            setResult("Invalid input for selected base");
          }
        }
      } else if (topic === 'roman') {
        const val = inputs.val?.toUpperCase();
        const mode = inputs.mode || 'decToRom';
        if (!val) return;

        const romanToDecimal = (str: string) => {
          const map: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
          let res = 0;
          for (let i = 0; i < str.length; i++) {
            const curr = map[str[i]];
            const next = map[str[i + 1]];
            if (next > curr) {
              res += next - curr;
              i++;
            } else {
              res += curr;
            }
          }
          return res;
        };

        const decimalToRoman = (num: number) => {
          const map: [number, string][] = [
            [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
            [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
            [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']
          ];
          let res = '';
          for (const [val, char] of map) {
            while (num >= val) {
              res += char;
              num -= val;
            }
          }
          return res;
        };

        if (mode === 'decToRom') {
          const num = parseInt(val);
          if (num > 0 && num < 4000) setResult(`Roman: ${decimalToRoman(num)}`);
          else setResult("Please enter 1-3999");
        } else {
          if (/^[IVXLCDM]+$/.test(val)) setResult(`Decimal: ${romanToDecimal(val)}`);
          else setResult("Invalid Roman Numeral");
        }
      }
    } catch (err) {
      setResult("Error in calculation");
    }
  };

  const clearInputs = () => {
    setInputs({
      val1: '', type1: inputs.type1, val2: '', type2: inputs.type2,
      p: '', r: '', t: '', nums: '', val: '', fromBase: '10', toBase: '2', mode: 'decToRom'
    });
    setResult(null);
  };

  const swap = () => {
    setInputs(prev => ({
      ...prev,
      type1: prev.type2,
      type2: prev.type1,
      val1: prev.val2,
      val2: prev.val1
    }));
  };

  const renderInputs = () => {
    const config = topicConfig[topic];
    if (config) {
      return (
        <div className="space-y-4">
          <div className="space-y-2">
            <input 
              type={(topic === 'roman' && inputs.type1 === 'rom') || (topic === 'numbers' && inputs.type1 !== '10') ? "text" : "number"}
              value={inputs.val1}
              onChange={(e) => setInputs({...inputs, val1: e.target.value})}
              placeholder="0"
              className="w-full text-2xl font-bold p-4 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all"
            />
            <select 
              value={inputs.type1}
              onChange={(e) => setInputs({...inputs, type1: e.target.value})}
              className="w-full p-2 text-sm bg-transparent text-slate-500 dark:text-zinc-400 font-medium outline-none"
            >
              {config.units.map(u => <option key={u.id} value={u.id}>{u.label}</option>)}
            </select>
          </div>

          <div className="flex justify-center">
            <button 
              onClick={swap}
              className="p-3 bg-orange-500 text-white rounded-full shadow-lg shadow-orange-500/30 active:scale-90 transition-transform"
            >
              <ArrowRightLeft size={20} />
            </button>
          </div>

          <div className="space-y-2">
            <input 
              type={(topic === 'roman' && inputs.type2 === 'rom') || (topic === 'numbers' && inputs.type2 !== '10') ? "text" : "number"}
              value={inputs.val2}
              onChange={(e) => setInputs({...inputs, val2: e.target.value})}
              placeholder="0"
              className="w-full text-2xl font-bold p-4 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all"
            />
            <select 
              value={inputs.type2}
              onChange={(e) => setInputs({...inputs, type2: e.target.value})}
              className="w-full p-2 text-sm bg-transparent text-slate-500 dark:text-zinc-400 font-medium outline-none"
            >
              {config.units.map(u => <option key={u.id} value={u.id}>{u.label}</option>)}
            </select>
          </div>
        </div>
      );
    }

    switch (topic) {
      case 'interest':
        return (
          <div className="space-y-4">
            <MathInput label="मूलधन (Principal)" name="p" value={inputs.p} onChange={(v) => setInputs({...inputs, p: v})} />
            <MathInput label="दर (Rate %)" name="r" value={inputs.r} onChange={(v) => setInputs({...inputs, r: v})} />
            <MathInput label="समय (Time - Years)" name="t" value={inputs.t} onChange={(v) => setInputs({...inputs, t: v})} />
          </div>
        );
      case 'stock':
        return (
          <div className="space-y-4">
            <MathInput label="मूल्य (Price)" name="price" value={inputs.price} onChange={(v) => setInputs({...inputs, price: v})} />
            <MathInput label="छूट (Discount %)" name="discount" value={inputs.discount} onChange={(v) => setInputs({...inputs, discount: v})} />
          </div>
        );
      case 'arithmetic':
        return (
          <MathInput label="संख्याएं (Numbers separated by comma)" name="nums" value={inputs.nums} onChange={(v) => setInputs({...inputs, nums: v})} placeholder="10, 20, 30" />
        );
      case 'ratio':
        return (
          <div className="space-y-4">
            <p className="text-[10px] text-slate-400 italic">Format: a : b = c : d (किसी भी 3 को भरें)</p>
            <div className="grid grid-cols-2 gap-2">
              <MathInput label="a" name="a" value={inputs.a} onChange={(v) => setInputs({...inputs, a: v})} />
              <MathInput label="b" name="b" value={inputs.b} onChange={(v) => setInputs({...inputs, b: v})} />
              <MathInput label="c" name="c" value={inputs.c} onChange={(v) => setInputs({...inputs, c: v})} />
              <MathInput label="d" name="d" value={inputs.d} onChange={(v) => setInputs({...inputs, d: v})} />
            </div>
          </div>
        );
      case 'geometry':
        return (
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase">आकार (Shape)</label>
              <select 
                value={inputs.shape || 'square'} 
                onChange={(e) => setInputs({...inputs, shape: e.target.value})}
                className="w-full p-3 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl outline-none"
              >
                <option value="square">वर्ग (Square)</option>
                <option value="rectangle">आयत (Rectangle)</option>
                <option value="circle">वृत्त (Circle)</option>
                <option value="cube">घन (Cube)</option>
                <option value="cylinder">बेलन (Cylinder)</option>
              </select>
            </div>
            {(inputs.shape === 'square' || inputs.shape === 'cube' || !inputs.shape) && (
              <MathInput label="भुजा (Side)" name="side" value={inputs.side} onChange={(v) => setInputs({...inputs, side: v})} />
            )}
            {inputs.shape === 'rectangle' && (
              <>
                <MathInput label="लंबाई (Length)" name="l" value={inputs.l} onChange={(v) => setInputs({...inputs, l: v})} />
                <MathInput label="चौड़ाई (Width)" name="w" value={inputs.w} onChange={(v) => setInputs({...inputs, w: v})} />
              </>
            )}
            {(inputs.shape === 'circle' || inputs.shape === 'cylinder') && (
              <MathInput label="त्रिज्या (Radius)" name="r" value={inputs.r} onChange={(v) => setInputs({...inputs, r: v})} />
            )}
            {inputs.shape === 'cylinder' && (
              <MathInput label="ऊंचाई (Height)" name="h" value={inputs.h} onChange={(v) => setInputs({...inputs, h: v})} />
            )}
          </div>
        );
      case 'numbers':
      case 'roman':
        return null; // Handled by config
      default:
        return null;
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-800 space-y-6">
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Topic (विषय)</label>
        <select 
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="w-full p-3 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all"
        >
          {topics.map(t => (
            <option key={t.id} value={t.id}>{t.label}</option>
          ))}
        </select>
      </div>

      <div className="space-y-4">
        {renderInputs()}
        <div className="flex gap-3">
          <button 
            onClick={calculate}
            className="flex-1 py-3 bg-orange-500 text-white font-bold rounded-xl shadow-lg shadow-orange-500/20 active:scale-95 transition-all"
          >
            गणना करें (Calculate)
          </button>
          <button 
            onClick={clearInputs}
            className="px-6 py-3 bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 font-bold rounded-xl active:scale-95 transition-all"
          >
            साफ (Clear)
          </button>
        </div>
        {result && (
          <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-xl border border-orange-100 dark:border-orange-900/30 whitespace-pre-line">
            <div className="text-xs font-bold text-orange-600 dark:text-orange-400 uppercase mb-1">परिणाम (Result)</div>
            <div className="text-lg font-bold text-slate-800 dark:text-zinc-100">{result}</div>
          </div>
        )}
      </div>
    </div>
  );
}

function MathInput({ label, name, value, onChange, placeholder }: { label: string, name: string, value: string, onChange: (v: string) => void, placeholder?: string }) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-bold text-slate-400 uppercase">{label}</label>
      <input 
        type={name === 'nums' ? 'text' : 'number'}
        value={value || ''} 
        onChange={(e) => onChange(e.target.value)} 
        placeholder={placeholder || "दर्ज करें"}
        className="w-full p-3 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl outline-none focus:ring-2 focus:ring-orange-500"
      />
    </div>
  );
}

function GSTCalculator() {
  const [price, setPrice] = useState('');
  const [rate, setRate] = useState('18');
  
  const gst = (parseFloat(price) || 0) * (parseFloat(rate) || 0) / 100;
  const total = (parseFloat(price) || 0) + gst;

  return (
    <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-800 space-y-6">
      <h3 className="text-lg font-bold text-slate-800 dark:text-zinc-100 flex items-center gap-2">
        <Percent className="text-rose-500" size={20} /> जीएसटी कैलकुलेटर (GST)
      </h3>
      <div className="space-y-4">
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-400 uppercase">मूल मूल्य (Base Price)</label>
          <input 
            type="number" 
            value={price} 
            onChange={(e) => setPrice(e.target.value)} 
            placeholder="राशि दर्ज करें"
            className="w-full p-3 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-400 uppercase">जीएसटी दर (%) (GST Rate)</label>
          <input 
            type="number" 
            value={rate} 
            onChange={(e) => setRate(e.target.value)} 
            placeholder="दर"
            className="w-full p-3 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>
        <div className="pt-4 space-y-3">
          <div className="flex justify-between items-center p-3 bg-rose-50 dark:bg-rose-900/20 rounded-lg">
            <span className="text-sm font-medium text-rose-600 dark:text-rose-400">जीएसटी राशि (GST Amount)</span>
            <span className="text-lg font-bold text-rose-700 dark:text-rose-300">+{gst.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-slate-50 dark:bg-zinc-800 rounded-lg">
            <span className="text-sm font-medium text-slate-600 dark:text-zinc-400">कुल मूल्य (Total Price)</span>
            <span className="text-xl font-bold text-slate-900 dark:text-zinc-100">{total.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function DiscountCalculator() {
  const [price, setPrice] = useState('');
  const [discount, setDiscount] = useState('');

  const savings = (parseFloat(price) || 0) * (parseFloat(discount) || 0) / 100;
  const final = (parseFloat(price) || 0) - savings;

  return (
    <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-800 space-y-6">
      <h3 className="text-lg font-bold text-slate-800 dark:text-zinc-100 flex items-center gap-2">
        <Tag className="text-green-500" size={20} /> छूट कैलकुलेटर (Discount)
      </h3>
      <div className="space-y-4">
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-400 uppercase">असली कीमत (Original Price)</label>
          <input 
            type="number" 
            value={price} 
            onChange={(e) => setPrice(e.target.value)} 
            placeholder="कीमत दर्ज करें"
            className="w-full p-3 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-400 uppercase">छूट (%) (Discount)</label>
          <input 
            type="number" 
            value={discount} 
            onChange={(e) => setDiscount(e.target.value)} 
            placeholder="छूट प्रतिशत"
            className="w-full p-3 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
        <div className="pt-4 space-y-3">
          <div className="flex justify-between items-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <span className="text-sm font-medium text-green-600 dark:text-green-400">आपकी बचत (You Save)</span>
            <span className="text-lg font-bold text-green-700 dark:text-green-300">-{savings.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-slate-50 dark:bg-zinc-800 rounded-lg">
            <span className="text-sm font-medium text-slate-600 dark:text-zinc-400">अंतिम कीमत (Final Price)</span>
            <span className="text-xl font-bold text-slate-900 dark:text-zinc-100">{final.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function BMICalculator() {
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');

  const bmi = (parseFloat(weight) || 0) / ((parseFloat(height) || 1) ** 2);
  
  const getCategory = (val: number) => {
    if (val < 18.5) return { label: 'कम वजन (Underweight)', color: 'text-blue-500' };
    if (val < 25) return { label: 'सामान्य (Normal)', color: 'text-green-500' };
    if (val < 30) return { label: 'अधिक वजन (Overweight)', color: 'text-orange-500' };
    return { label: 'मोटापा (Obese)', color: 'text-red-500' };
  };

  const category = getCategory(bmi);

  return (
    <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-800 space-y-6">
      <h3 className="text-lg font-bold text-slate-800 dark:text-zinc-100 flex items-center gap-2">
        <User className="text-teal-500" size={20} /> बीएमआई कैलकुलेटर (BMI)
      </h3>
      <div className="space-y-4">
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-400 uppercase">वजन (Weight - kg)</label>
          <input 
            type="number" 
            value={weight} 
            onChange={(e) => setWeight(e.target.value)} 
            placeholder="वजन किलोग्राम में"
            className="w-full p-3 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-400 uppercase">ऊंचाई (Height - meters)</label>
          <input 
            type="number" 
            value={height} 
            onChange={(e) => setHeight(e.target.value)} 
            placeholder="ऊंचाई मीटर में (उदा. 1.75)"
            className="w-full p-3 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
        {parseFloat(weight) > 0 && parseFloat(height) > 0 && (
          <div className="pt-4 text-center space-y-2">
            <div className="text-sm text-slate-500 dark:text-zinc-400 font-medium uppercase tracking-widest">आपका बीएमआई (Your BMI)</div>
            <div className="text-5xl font-black text-slate-900 dark:text-zinc-100">{bmi.toFixed(1)}</div>
            <div className={`text-lg font-bold ${category.color}`}>{category.label}</div>
          </div>
        )}
      </div>
    </div>
  );
}

function AgeCalculator() {
  const [dob, setDob] = useState('');
  const [today, setToday] = useState(new Date().toISOString().split('T')[0]);
  const [result, setResult] = useState<{ y: number, m: number, d: number } | null>(null);

  const calculate = () => {
    if (!dob) return;
    const d1 = new Date(dob);
    const d2 = new Date(today);
    
    let y = d2.getFullYear() - d1.getFullYear();
    let m = d2.getMonth() - d1.getMonth();
    let d = d2.getDate() - d1.getDate();

    if (d < 0) {
      m--;
      const lastMonth = new Date(d2.getFullYear(), d2.getMonth(), 0);
      d += lastMonth.getDate();
    }
    if (m < 0) {
      y--;
      m += 12;
    }
    setResult({ y, m, d });
  };

  return (
    <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-800 space-y-6">
      <h3 className="text-lg font-bold text-slate-800 dark:text-zinc-100 flex items-center gap-2">
        <Clock className="text-blue-400" size={20} /> आयु कैलकुलेटर (Age)
      </h3>
      <div className="space-y-4">
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-400 uppercase">जन्म तिथि (Date of Birth)</label>
          <input 
            type="date" 
            value={dob} 
            onChange={(e) => setDob(e.target.value)} 
            className="w-full p-3 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-400 uppercase">आज की तिथि (Today's Date)</label>
          <input 
            type="date" 
            value={today} 
            onChange={(e) => setToday(e.target.value)} 
            className="w-full p-3 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <button 
          onClick={calculate}
          className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-600/20 active:scale-95 transition-all"
        >
          आयु निकालें (Calculate)
        </button>
        {result && (
          <div className="pt-4 grid grid-cols-3 gap-2">
            <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-xl text-center">
              <div className="text-2xl font-black text-blue-600 dark:text-blue-400">{result.y}</div>
              <div className="text-[10px] font-bold text-slate-500 uppercase">वर्ष (Years)</div>
            </div>
            <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-xl text-center">
              <div className="text-2xl font-black text-blue-600 dark:text-blue-400">{result.m}</div>
              <div className="text-[10px] font-bold text-slate-500 uppercase">महीने (Months)</div>
            </div>
            <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-xl text-center">
              <div className="text-2xl font-black text-blue-600 dark:text-blue-400">{result.d}</div>
              <div className="text-[10px] font-bold text-slate-500 uppercase">दिन (Days)</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

