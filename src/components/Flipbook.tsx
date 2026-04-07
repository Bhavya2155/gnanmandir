import React, { useState, useRef, useCallback, useEffect } from "react";
import HTMLPageFlip from "react-pageflip";
import { 
  ChevronLeft, 
  ChevronRight, 
  Maximize, 
  Minimize, 
  ZoomIn, 
  ZoomOut, 
  Play, 
  Pause,
  Home,
  BookOpen
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface PageProps {
  number: number;
  image: string;
  children?: React.ReactNode;
}

const PAGE_COUNT = 16;

// Content mapping based on OCR for the 16 pages
const PAGE_CONTENT = [
  {
    title: "સંસ્કાર સિંચન",
    subtitle: "Annual Summary for Year 2024-25",
    bg: "bg-gradient-to-br from-orange-400 to-yellow-500",
    textColor: "text-white"
  },
  {
    title: "Gnan Mandir",
    subtitle: "Dada Bhagwan Foundation Adalaj",
    bg: "bg-white",
    textColor: "text-gray-800"
  },
  {
    title: "પુસ્તક સમીક્ષા",
    text: "અમે ગુરુકુળ લાઈબ્રેરીમાંથી પુસ્તક પસંદ કરીને તે વાંચી. વાંચતી વખતે એ બૂક ના મુખ્ય મુદ્દા ભેગા કર્યા અને તેની સંક્ષિપ્ત રૂપરેખા બનાવી. અમે book review કેવી રીતે કરાય તે શીખ્યા, સાથે અમારી presentation skills અને confidence વધ્યા.",
    bg: "bg-white",
    textColor: "text-gray-800"
  },
  {
    title: "શ્રીમદ રાજચંદ્ર",
    text: "જોઈ જોઈને શીખાય - મહાન જ્ઞાની પુરુષ શ્રીમદ રાજચંદ્રના જીવનચરિત્રથી અમે તેમના અંતર આશયને સમજ્યા. શતાવધાનની શક્તિ થકી પ્યોર ચિતનું મહત્વ સમજ્યા.",
    bg: "bg-white",
    textColor: "text-gray-800"
  },
  {
    title: "શિસ્ત અને નિયમો",
    text: "લાલચ થાય મને ઘણી વાર એવી, તોડી નાખું બધા નિયમોની બેડી! સમજણ કેળવવાથી, રૂલ્સ ફોલો કરવા માટેની ડીસીપ્લીન આપોઆપ આવશે.",
    bg: "bg-white",
    textColor: "text-gray-800"
  },
  {
    title: "Mystic India",
    text: "અમે મિસ્ટિક ઇન્ડિયા ફિલ્મ જોઈ. જેમાં અમે 11 વર્ષના બાળ યોગી, નીલકંઠ વર્ણીની ભારત યાત્રા નિહાળી. આ ફિલ્મમાંથી અમે યોગી નીલકંઠ વર્ણીના ઘણા ગુણો નિહાળ્યા.",
    bg: "bg-white",
    textColor: "text-gray-800"
  },
  {
    title: "રાજા વિક્રમ",
    text: "રાજા વિક્રમ હતા પરાક્રમી અને ન્યાયપ્રિય, એવા ગુણો જે ધરાવે તે બને લોકપ્રિય! રાજા વિક્રમાદિત્યનું સિંહાસન કેમ આટલું પ્રસિદ્ધ છે તેની જાણકારી મેળવી.",
    bg: "bg-white",
    textColor: "text-gray-800"
  },
  {
    title: "પ્રમુખ સ્વામી મહારાજ",
    text: "બીજાના ભલામાં આપણું ભલું છે - આ મંત્ર જેમણે સાર્થક કરી બતાવ્યો એવા મહાન વિભૂતિ! સંતો તો થઈ ગયા અનેક, પણ પ્રમુખ સ્વામીજી તો ફક્ત એક!",
    bg: "bg-white",
    textColor: "text-gray-800"
  },
  {
    title: "એડોલ્ફ હિટલર",
    text: "જાત પાત, ઊંચ નીચના પક્ષથી ભેદ પડે, પક્ષપાતનું સ્વરૂપ આટલું વિફરે !? હિટલરમાં નેતૃત્વના અમુક ગુણો હતા પણ ઓવર કોન્ફીડન્સ, તાનાશાહી અને જાતીવાદના કારણે નુકશાન થયું.",
    bg: "bg-white",
    textColor: "text-gray-800"
  },
  {
    title: "Moral Dilemma",
    text: "ધર્મ સંકટ તો જીવનનો અંગ, પણ કયો નિર્ણય કરવો પસંદ !? કઠિન નિર્ણય લેવાના આવે ત્યારે કોર વેલ્યુ અને વડીલોની મદદ લેવી જોઈએ.",
    bg: "bg-white",
    textColor: "text-gray-800"
  },
  {
    title: "સંત કબીર",
    text: "સાડી સરળ શીખ દેતે જીવન કી, ચલો જાને કૌન થે, સંત કબીરજી! સંત કબીર એક એવા વ્યક્તિ છે જેમને બધા જ ધર્મોના લોકોએ સ્વીકાર્યા છે.",
    bg: "bg-white",
    textColor: "text-gray-800"
  },
  {
    title: "Avoid Clashes",
    text: "અથડામણ જીવનની હકીકત છે, તેનું રુદ્ર સ્વરૂપ ઘણું ઘાતક છે! અમે World war 1 & 2 ની ટૂંકમાં સફર જોઈ અને અથડામણ ટાળવાનું મહત્વ સમજ્યા.",
    bg: "bg-white",
    textColor: "text-gray-800"
  },
  {
    title: "Core Values",
    text: "જીવનના સંઘર્ષમાં કામ આવે આંતરિક સ્થિરતા, મુલ્યો પ્રમાણે ચાલવાથી અંતે મળે જ સફળતા! મહેન્દ્ર સિંહ ધોનીના જીવન પરથી આ સમજ્યા.",
    bg: "bg-white",
    textColor: "text-gray-800"
  },
  {
    title: "નિષ્ફળતા અને સફળતા",
    text: "નિષ્ફળતા મોટામાં મોટું શિક્ષણ છે, પાર કરવાની કેડી ઘણી તીક્ષ્ણ છે! અક્ષય કુમારના જીવન પરથી અમે શીખ્યા કે નિષ્ફળતા સામે ટકી રહેવામાં કોર વેલ્યુ કેટલી હેલ્પફુલ થાય છે.",
    bg: "bg-white",
    textColor: "text-gray-800"
  },
  {
    title: "દાદા ભગવાન",
    text: "દાદાશ્રી અમારા પ્રણેતા, જીવન જીવવાની કળા શીખવતા! માનવથી મહામાનવ બનવાની અમારી સફરમાં અમારા સુપર હીરો એટલે કે પરમ પૂજ્ય દાદા ભગવાન!",
    bg: "bg-white",
    textColor: "text-gray-800"
  },
  {
    title: "Closing",
    text: "જીવનમાં Real અને Relative ને ખૂબ આગળ વધી મોક્ષમાર્ગે ખૂબ પ્રગતિ કરે એવી પ્રાર્થના. - N. B. Amin",
    bg: "bg-blue-900",
    textColor: "text-white"
  }
];

const Page = React.forwardRef<HTMLDivElement, PageProps & { content: any }>((props, ref) => {
  return (
    <div className={cn("shadow-2xl relative overflow-hidden h-full w-full flex flex-col", props.content.bg)} ref={ref} data-density="hard">
      {/* Background Image (if available) */}
      <div className="absolute inset-0 z-0 opacity-20">
        <img 
          src={props.image} 
          alt={`Page ${props.number}`} 
          className="w-full h-full object-cover grayscale"
          referrerPolicy="no-referrer"
        />
      </div>
      
      {/* Content Overlay */}
      <div className={cn("relative z-10 flex-1 flex flex-col p-12", props.content.textColor)}>
        <div className="flex-1 flex flex-col justify-center items-center text-center space-y-6">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="text-4xl font-bold tracking-tight"
          >
            {props.content.title}
          </motion.h2>
          
          {props.content.subtitle && (
            <p className="text-xl opacity-80 font-medium">{props.content.subtitle}</p>
          )}
          
          {props.content.text && (
            <p className="text-lg leading-relaxed max-w-md opacity-90 italic">
              {props.content.text}
            </p>
          )}
          
          {/* Decorative element */}
          <div className="w-16 h-1 bg-current opacity-20 rounded-full" />
        </div>
      </div>

      <div className={cn("absolute bottom-6 right-8 z-10 text-xs font-mono opacity-40", props.content.textColor)}>
        {props.number}
      </div>
      
      {/* Realistic page texture & shadow */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-black/10 via-transparent to-black/10 shadow-inner" />
    </div>
  );
});

Page.displayName = "Page";

const PAGE_IMAGES = Array.from({ length: PAGE_COUNT }, (_, i) => 
  `https://picsum.photos/seed/flipbook-page-${i + 1}/800/1100`
);

export default function Flipbook() {
  const [currentPage, setCurrentPage] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [zoom, setZoom] = useState(0.85);
  const [isAutoplay, setIsAutoplay] = useState(false);
  const flipbookRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const onPage = useCallback((e: any) => {
    setCurrentPage(e.data);
  }, []);

  const nextButton = () => {
    flipbookRef.current?.pageFlip().flipNext();
  };

  const prevButton = () => {
    flipbookRef.current?.pageFlip().flipPrev();
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isAutoplay) {
      interval = setInterval(() => {
        if (currentPage < PAGE_COUNT - 1) {
          nextButton();
        } else {
          setIsAutoplay(false);
        }
      }, 4000);
    }
    return () => clearInterval(interval);
  }, [isAutoplay, currentPage]);

  return (
    <div 
      ref={containerRef}
      className={cn(
        "relative flex flex-col items-center justify-center min-h-screen bg-[#0f0f0f] overflow-hidden transition-all duration-500",
        isFullscreen ? "p-0" : "p-4 md:p-8"
      )}
    >
      {/* Background Decoration - More Heyzine-like */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-orange-900/20 blur-[150px] rounded-full" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-blue-900/20 blur-[150px] rounded-full" />
      </div>

      {/* Header */}
      <AnimatePresence>
        {!isFullscreen && (
          <motion.header 
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -100, opacity: 0 }}
            className="absolute top-0 left-0 right-0 p-8 flex items-center justify-between z-50"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-yellow-600 rounded-xl flex items-center justify-center shadow-2xl shadow-orange-500/20 rotate-3">
                <BookOpen className="text-white w-7 h-7" />
              </div>
              <div>
                <h1 className="text-white font-black text-2xl tracking-tight">Sanskar Sinchan</h1>
                <p className="text-orange-500/80 text-xs font-bold uppercase tracking-[0.2em]">Annual Summary 2024-25</p>
              </div>
            </div>
            
            <div className="hidden md:flex items-center gap-6">
              <button 
                onClick={() => flipbookRef.current?.pageFlip().turnToPage(0)}
                className="text-white/50 hover:text-white transition-all flex items-center gap-2 text-sm font-bold uppercase tracking-widest group"
              >
                <Home className="w-4 h-4 group-hover:scale-110 transition-transform" />
                Cover
              </button>
              <div className="h-4 w-px bg-white/10" />
              <div className="text-white/30 text-xs font-mono">
                Dada Bhagwan Foundation
              </div>
            </div>
          </motion.header>
        )}
      </AnimatePresence>

      {/* Flipbook Stage */}
      <div 
        className="relative z-10 flex items-center justify-center transition-all duration-700 ease-out"
        style={{ 
          transform: `scale(${zoom})`,
          perspective: "2000px"
        }}
      >
        <div className="relative group">
          {/* Realistic Book Shadow */}
          <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 w-[110%] h-20 bg-black/60 blur-[60px] rounded-[100%] pointer-events-none" />
          
          <div className="rounded-sm overflow-hidden border border-white/5 shadow-2xl">
            <HTMLPageFlip
              width={550}
              height={733}
              size="stretch"
              minWidth={315}
              maxWidth={1000}
              minHeight={420}
              maxHeight={1350}
              maxShadowOpacity={0.6}
              showCover={true}
              mobileScrollSupport={true}
              onFlip={onPage}
              className="flipbook-canvas"
              style={{}}
              startPage={0}
              drawShadow={true}
              flippingTime={1200}
              usePortrait={false}
              startZIndex={0}
              autoSize={true}
              clickEventForward={true}
              useMouseEvents={true}
              swipeDistance={30}
              showPageCorners={true}
              disableFlipByClick={false}
              ref={flipbookRef}
            >
              {PAGE_IMAGES.map((image, index) => (
                <Page 
                  key={index} 
                  number={index + 1} 
                  image={image} 
                  content={PAGE_CONTENT[index] || { title: `Page ${index + 1}`, bg: "bg-white", textColor: "text-gray-800" }} 
                />
              ))}
            </HTMLPageFlip>
          </div>
        </div>

        {/* Side Navigation Arrows (Desktop) */}
        {!isFullscreen && (
          <>
            <button 
              onClick={prevButton}
              disabled={currentPage === 0}
              className="absolute left-[-120px] top-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white/30 hover:text-white transition-all flex items-center justify-center disabled:opacity-0 disabled:pointer-events-none group backdrop-blur-md"
            >
              <ChevronLeft className="w-10 h-10 group-hover:-translate-x-1 transition-transform" />
            </button>
            <button 
              onClick={nextButton}
              disabled={currentPage >= PAGE_COUNT - 1}
              className="absolute right-[-120px] top-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white/30 hover:text-white transition-all flex items-center justify-center disabled:opacity-0 disabled:pointer-events-none group backdrop-blur-md"
            >
              <ChevronRight className="w-10 h-10 group-hover:translate-x-1 transition-transform" />
            </button>
          </>
        )}
      </div>

      {/* Bottom Controls - Floating Bar */}
      <motion.div 
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className={cn(
          "fixed bottom-8 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 p-3 bg-[#1a1a1a]/80 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] transition-all duration-500",
          isFullscreen ? "translate-y-24 opacity-0 hover:translate-y-0 hover:opacity-100" : ""
        )}
      >
        {/* Zoom Controls */}
        <div className="flex items-center gap-1 px-3 border-r border-white/10">
          <button 
            onClick={() => setZoom(prev => Math.max(0.4, prev - 0.1))}
            className="p-2.5 text-white/50 hover:text-white hover:bg-white/5 rounded-2xl transition-all"
          >
            <ZoomOut className="w-5 h-5" />
          </button>
          <div className="w-12 text-center">
            <span className="text-white/80 text-[10px] font-black uppercase tracking-tighter">
              {Math.round(zoom * 100)}%
            </span>
          </div>
          <button 
            onClick={() => setZoom(prev => Math.min(1.5, prev + 0.1))}
            className="p-2.5 text-white/50 hover:text-white hover:bg-white/5 rounded-2xl transition-all"
          >
            <ZoomIn className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Controls */}
        <div className="flex items-center gap-4 px-3 border-r border-white/10">
          <button 
            onClick={prevButton}
            disabled={currentPage === 0}
            className="p-2.5 text-white/50 hover:text-white hover:bg-white/5 rounded-2xl transition-all disabled:opacity-10"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          
          <div className="flex flex-col items-center min-w-[80px]">
            <span className="text-[10px] font-black text-orange-500 uppercase tracking-[0.2em] mb-0.5">Page</span>
            <div className="flex items-center gap-1.5">
              <span className="text-white font-black text-lg leading-none">{currentPage + 1}</span>
              <span className="text-white/20 text-sm">/</span>
              <span className="text-white/40 text-sm font-bold">{PAGE_COUNT}</span>
            </div>
          </div>

          <button 
            onClick={nextButton}
            disabled={currentPage >= PAGE_COUNT - 1}
            className="p-2.5 text-white/50 hover:text-white hover:bg-white/5 rounded-2xl transition-all disabled:opacity-10"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 px-3">
          <button 
            onClick={() => setIsAutoplay(!isAutoplay)}
            className={cn(
              "p-3 rounded-2xl transition-all relative overflow-hidden group",
              isAutoplay ? "bg-orange-500 text-white shadow-xl shadow-orange-500/40" : "text-white/50 hover:text-white hover:bg-white/5"
            )}
          >
            {isAutoplay ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
            {isAutoplay && (
              <motion.div 
                className="absolute bottom-0 left-0 h-1 bg-white/30"
                initial={{ width: 0 }}
                animate={{ width: "100%" }}
                transition={{ duration: 4, ease: "linear", repeat: Infinity }}
              />
            )}
          </button>
          
          <button 
            onClick={toggleFullscreen}
            className="p-3 text-white/50 hover:text-white hover:bg-white/5 rounded-2xl transition-all"
          >
            {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
          </button>
        </div>
      </motion.div>

      {/* Progress Bar - Bottom Edge */}
      <div className="fixed bottom-0 left-0 right-0 h-1.5 bg-white/5 z-[60]">
        <motion.div 
          className="h-full bg-gradient-to-r from-orange-600 to-yellow-500 shadow-[0_0_20px_rgba(249,115,22,0.6)]"
          initial={{ width: 0 }}
          animate={{ width: `${((currentPage + 1) / PAGE_COUNT) * 100}%` }}
          transition={{ type: "spring", stiffness: 50, damping: 15 }}
        />
      </div>

      {/* Page Thumbnails (Optional, but adds to the Heyzine feel) */}
      <div className="fixed bottom-24 left-0 right-0 flex justify-center gap-2 px-4 pointer-events-none opacity-0 hover:opacity-100 transition-opacity duration-500">
        {PAGE_IMAGES.map((_, i) => (
          <button
            key={i}
            onClick={() => flipbookRef.current?.pageFlip().turnToPage(i)}
            className={cn(
              "w-8 h-10 rounded-sm border border-white/10 transition-all pointer-events-auto overflow-hidden",
              currentPage === i ? "border-orange-500 scale-125 z-10 shadow-lg" : "opacity-40 hover:opacity-100"
            )}
          >
            <img src={PAGE_IMAGES[i]} className="w-full h-full object-cover grayscale" referrerPolicy="no-referrer" />
          </button>
        ))}
      </div>
    </div>
  );
}
