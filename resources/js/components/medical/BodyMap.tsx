import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Sparkles } from 'lucide-react';

interface BodyMapProps {
  selectedParts: string[];
  onSelectPart?: (partId: string) => void;
  readOnly?: boolean;
}

export function BodyMap({ selectedParts, onSelectPart, readOnly }: BodyMapProps) {
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);

  const speakPart = (label: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(label);
        utterance.lang = 'es-ES';
        utterance.rate = 1.0;
        window.speechSynthesis.speak(utterance);
      } catch (e) {
        console.warn('Speech synthesis error:', e);
      }
    }
  };

  const handleSelect = (partId: string) => {
    if (readOnly || !onSelectPart) return;
    onSelectPart(partId);
    speakPart(partId);
  };

  const getPathClass = (partId: string) => {
    const isSelected = selectedParts.includes(partId);
    const isHovered = hoveredPart === partId;
    return cn(
      "transition-all duration-200 cursor-pointer outline-none",
      isSelected 
        ? "fill-blue-600/40 stroke-blue-600 stroke-[2.5] filter drop-shadow-[0_0_8px_rgba(37,99,235,0.7)]" 
        : isHovered && !readOnly
            ? "fill-blue-500/25 stroke-blue-500 stroke-[1.5]"
            : "fill-transparent stroke-transparent hover:fill-blue-500/15 hover:stroke-blue-400/40"
    );
  };

  const handleMouseEnter = (partId: string) => {
    if (!readOnly) setHoveredPart(partId);
  };
  
  const handleMouseLeave = () => setHoveredPart(null);

  return (
    <div className="relative w-full max-w-md mx-auto p-4 sm:p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs">
      {/* Header/Hint */}
      <div className="text-center mb-3 pointer-events-none">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-700">
          <Sparkles className="h-3 w-3 text-blue-600" />
          Modelo Anatómico Interactivo
        </div>
      </div>

      <div className="relative aspect-square w-full group/map select-none">
        {/* Background 3D Model image 640x640 */}
        <img 
          src="/images/medical/body-map-3d.png" 
          className="absolute inset-0 w-full h-full object-contain pointer-events-none rounded-2xl"
          alt="Modelo Anatómico 3D"
        />

        {/* Interactive anatomical SVG overlay mapped 1:1 onto 640x640 */}
        <svg 
          viewBox="0 0 640 640" 
          className="absolute inset-0 w-full h-full z-10 pointer-events-auto"
        >
          {/* LABELS */}
          <text x="170" y="24" textAnchor="middle" className="text-[12px] font-black uppercase tracking-[0.2em] fill-slate-500">Frente</text>
          <text x="475" y="24" textAnchor="middle" className="text-[12px] font-black uppercase tracking-[0.2em] fill-slate-500">Espalda</text>

          {/* ══════════════════════════════════════════
              FRENTE (Cuerpo Izquierdo, Centro X=170)
             ══════════════════════════════════════════ */}
          
          {/* Cabeza (Frontal) */}
          <path
            d="M170,48 C188,48 200,64 200,88 C200,114 188,130 170,130 C152,130 140,114 140,88 C140,64 152,48 170,48 Z"
            className={getPathClass('Cabeza (Frontal)')}
            onClick={() => handleSelect('Cabeza (Frontal)')}
            onMouseEnter={() => handleMouseEnter('Cabeza (Frontal)')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Cabeza (Frontal)</title>
          </path>

          {/* Cuello (Frontal) */}
          <path
            d="M158,130 L182,130 C186,140 188,148 194,155 L146,155 C152,148 154,140 158,130 Z"
            className={getPathClass('Cuello (Frontal)')}
            onClick={() => handleSelect('Cuello (Frontal)')}
            onMouseEnter={() => handleMouseEnter('Cuello (Frontal)')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Cuello (Frontal)</title>
          </path>

          {/* Pecho / Tórax */}
          <path
            d="M146,155 L194,155 C216,160 228,175 222,225 L118,225 C112,175 124,160 146,155 Z"
            className={getPathClass('Pecho')}
            onClick={() => handleSelect('Pecho')}
            onMouseEnter={() => handleMouseEnter('Pecho')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Pecho</title>
          </path>

          {/* Abdomen */}
          <path
            d="M118,225 L222,225 C218,255 215,278 212,298 L128,298 C125,278 122,255 118,225 Z"
            className={getPathClass('Abdomen')}
            onClick={() => handleSelect('Abdomen')}
            onMouseEnter={() => handleMouseEnter('Abdomen')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Abdomen</title>
          </path>

          {/* Pelvis (Frontal) */}
          <path
            d="M128,298 L212,298 C215,322 210,345 170,355 C130,345 125,322 128,298 Z"
            className={getPathClass('Pelvis (Frontal)')}
            onClick={() => handleSelect('Pelvis (Frontal)')}
            onMouseEnter={() => handleMouseEnter('Pelvis (Frontal)')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Pelvis (Frontal)</title>
          </path>

          {/* Brazo Derecho (Frontal) */}
          <path
            d="M122,160 L146,155 L120,225 L106,245 L90,240 C92,205 98,175 122,160 Z"
            className={getPathClass('Brazo Derecho (Frontal)')}
            onClick={() => handleSelect('Brazo Derecho (Frontal)')}
            onMouseEnter={() => handleMouseEnter('Brazo Derecho (Frontal)')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Brazo Derecho (Frontal)</title>
          </path>

          {/* Antebrazo Derecho (Frontal) */}
          <path
            d="M90,240 L106,245 L94,325 L72,320 Z"
            className={getPathClass('Antebrazo Derecho (Frontal)')}
            onClick={() => handleSelect('Antebrazo Derecho (Frontal)')}
            onMouseEnter={() => handleMouseEnter('Antebrazo Derecho (Frontal)')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Antebrazo Derecho (Frontal)</title>
          </path>

          {/* Mano Derecha (Frontal) */}
          <path
            d="M72,320 L94,325 L88,375 L45,365 Z"
            className={getPathClass('Mano Derecha (Frontal)')}
            onClick={() => handleSelect('Mano Derecha (Frontal)')}
            onMouseEnter={() => handleMouseEnter('Mano Derecha (Frontal)')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Mano Derecha (Frontal)</title>
          </path>

          {/* Brazo Izquierdo (Frontal) */}
          <path
            d="M218,160 L194,155 L220,225 L234,245 L250,240 C248,205 242,175 218,160 Z"
            className={getPathClass('Brazo Izquierdo (Frontal)')}
            onClick={() => handleSelect('Brazo Izquierdo (Frontal)')}
            onMouseEnter={() => handleMouseEnter('Brazo Izquierdo (Frontal)')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Brazo Izquierdo (Frontal)</title>
          </path>

          {/* Antebrazo Izquierdo (Frontal) */}
          <path
            d="M250,240 L234,245 L246,325 L268,320 Z"
            className={getPathClass('Antebrazo Izquierdo (Frontal)')}
            onClick={() => handleSelect('Antebrazo Izquierdo (Frontal)')}
            onMouseEnter={() => handleMouseEnter('Antebrazo Izquierdo (Frontal)')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Antebrazo Izquierdo (Frontal)</title>
          </path>

          {/* Mano Izquierda (Frontal) */}
          <path
            d="M268,320 L246,325 L252,375 L295,365 Z"
            className={getPathClass('Mano Izquierda (Frontal)')}
            onClick={() => handleSelect('Mano Izquierda (Frontal)')}
            onMouseEnter={() => handleMouseEnter('Mano Izquierda (Frontal)')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Mano Izquierda (Frontal)</title>
          </path>

          {/* Muslo Derecho (Frontal) */}
          <path
            d="M128,340 C125,370 120,410 126,470 L166,470 C168,410 170,360 170,355 C150,352 135,348 128,340 Z"
            className={getPathClass('Muslo Derecho (Frontal)')}
            onClick={() => handleSelect('Muslo Derecho (Frontal)')}
            onMouseEnter={() => handleMouseEnter('Muslo Derecho (Frontal)')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Muslo Derecho (Frontal)</title>
          </path>

          {/* Pierna Derecha (Frontal) */}
          <path
            d="M126,470 L166,470 C166,510 164,550 162,575 L124,575 C122,550 122,510 126,470 Z"
            className={getPathClass('Pierna Derecha (Frontal)')}
            onClick={() => handleSelect('Pierna Derecha (Frontal)')}
            onMouseEnter={() => handleMouseEnter('Pierna Derecha (Frontal)')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Pierna Derecha (Frontal)</title>
          </path>

          {/* Pie Derecho (Frontal) */}
          <path
            d="M124,575 L162,575 C164,595 160,612 135,615 L120,610 Z"
            className={getPathClass('Pie Derecho')}
            onClick={() => handleSelect('Pie Derecho')}
            onMouseEnter={() => handleMouseEnter('Pie Derecho')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Pie Derecho</title>
          </path>

          {/* Muslo Izquierdo (Frontal) */}
          <path
            d="M212,340 C215,370 220,410 214,470 L174,470 C172,410 170,360 170,355 C190,352 205,348 212,340 Z"
            className={getPathClass('Muslo Izquierdo (Frontal)')}
            onClick={() => handleSelect('Muslo Izquierdo (Frontal)')}
            onMouseEnter={() => handleMouseEnter('Muslo Izquierdo (Frontal)')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Muslo Izquierdo (Frontal)</title>
          </path>

          {/* Pierna Izquierda (Frontal) */}
          <path
            d="M174,470 L214,470 C218,510 218,550 216,575 L178,575 C176,550 174,510 174,470 Z"
            className={getPathClass('Pierna Izquierda (Frontal)')}
            onClick={() => handleSelect('Pierna Izquierda (Frontal)')}
            onMouseEnter={() => handleMouseEnter('Pierna Izquierda (Frontal)')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Pierna Izquierda (Frontal)</title>
          </path>

          {/* Pie Izquierdo (Frontal) */}
          <path
            d="M178,575 L216,575 C220,610 205,615 180,615 L176,610 Z"
            className={getPathClass('Pie Izquierdo')}
            onClick={() => handleSelect('Pie Izquierdo')}
            onMouseEnter={() => handleMouseEnter('Pie Izquierdo')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Pie Izquierdo</title>
          </path>

          {/* ══════════════════════════════════════════
              ESPALDA (Cuerpo Derecho, Centro X=475)
             ══════════════════════════════════════════ */}

          {/* Cabeza (Posterior) */}
          <path
            d="M475,48 C493,48 505,64 505,88 C505,114 493,130 475,130 C457,130 445,114 445,88 C445,64 457,48 475,48 Z"
            className={getPathClass('Cabeza (Posterior)')}
            onClick={() => handleSelect('Cabeza (Posterior)')}
            onMouseEnter={() => handleMouseEnter('Cabeza (Posterior)')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Cabeza (Posterior)</title>
          </path>

          {/* Nuca / Cuello Posterior */}
          <path
            d="M463,130 L487,130 C491,140 493,148 499,155 L451,155 C457,148 459,140 463,130 Z"
            className={getPathClass('Nuca (Cuello Posterior)')}
            onClick={() => handleSelect('Nuca (Cuello Posterior)')}
            onMouseEnter={() => handleMouseEnter('Nuca (Cuello Posterior)')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Nuca (Cuello Posterior)</title>
          </path>

          {/* Espalda Alta */}
          <path
            d="M451,155 L499,155 C521,160 533,175 527,228 L423,228 C417,175 429,160 451,155 Z"
            className={getPathClass('Espalda Alta')}
            onClick={() => handleSelect('Espalda Alta')}
            onMouseEnter={() => handleMouseEnter('Espalda Alta')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Espalda Alta</title>
          </path>

          {/* Espalda Baja */}
          <path
            d="M423,228 L527,228 C523,255 520,278 517,298 L433,298 C430,278 427,255 423,228 Z"
            className={getPathClass('Espalda Baja')}
            onClick={() => handleSelect('Espalda Baja')}
            onMouseEnter={() => handleMouseEnter('Espalda Baja')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Espalda Baja</title>
          </path>

          {/* Glúteos */}
          <path
            d="M433,298 L517,298 C521,325 516,350 475,360 C434,350 429,325 433,298 Z"
            className={getPathClass('Glúteos')}
            onClick={() => handleSelect('Glúteos')}
            onMouseEnter={() => handleMouseEnter('Glúteos')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Glúteos</title>
          </path>

          {/* Brazo Izquierdo (Posterior) */}
          <path
            d="M427,160 L451,155 L425,228 L411,245 L395,240 C397,205 403,175 427,160 Z"
            className={getPathClass('Brazo Izquierdo (Posterior)')}
            onClick={() => handleSelect('Brazo Izquierdo (Posterior)')}
            onMouseEnter={() => handleMouseEnter('Brazo Izquierdo (Posterior)')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Brazo Izquierdo (Posterior)</title>
          </path>

          {/* Antebrazo Izquierdo (Posterior) */}
          <path
            d="M395,240 L411,245 L399,325 L377,320 Z"
            className={getPathClass('Antebrazo Izquierdo (Posterior)')}
            onClick={() => handleSelect('Antebrazo Izquierdo (Posterior)')}
            onMouseEnter={() => handleMouseEnter('Antebrazo Izquierdo (Posterior)')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Antebrazo Izquierdo (Posterior)</title>
          </path>

          {/* Mano Izquierda (Posterior) */}
          <path
            d="M377,320 L399,325 L393,375 L350,365 Z"
            className={getPathClass('Mano Izquierda (Posterior)')}
            onClick={() => handleSelect('Mano Izquierda (Posterior)')}
            onMouseEnter={() => handleMouseEnter('Mano Izquierda (Posterior)')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Mano Izquierda (Posterior)</title>
          </path>

          {/* Brazo Derecho (Posterior) */}
          <path
            d="M523,160 L499,155 L525,228 L539,245 L555,240 C553,205 547,175 523,160 Z"
            className={getPathClass('Brazo Derecho (Posterior)')}
            onClick={() => handleSelect('Brazo Derecho (Posterior)')}
            onMouseEnter={() => handleMouseEnter('Brazo Derecho (Posterior)')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Brazo Derecho (Posterior)</title>
          </path>

          {/* Antebrazo Derecho (Posterior) */}
          <path
            d="M555,240 L539,245 L551,325 L573,320 Z"
            className={getPathClass('Antebrazo Derecho (Posterior)')}
            onClick={() => handleSelect('Antebrazo Derecho (Posterior)')}
            onMouseEnter={() => handleMouseEnter('Antebrazo Derecho (Posterior)')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Antebrazo Derecho (Posterior)</title>
          </path>

          {/* Mano Derecha (Posterior) */}
          <path
            d="M573,320 L551,325 L557,375 L600,365 Z"
            className={getPathClass('Mano Derecha (Posterior)')}
            onClick={() => handleSelect('Mano Derecha (Posterior)')}
            onMouseEnter={() => handleMouseEnter('Mano Derecha (Posterior)')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Mano Derecha (Posterior)</title>
          </path>

          {/* Muslo Izquierdo (Posterior) */}
          <path
            d="M433,340 C430,370 425,410 431,470 L471,470 C473,410 475,360 475,355 C455,352 440,348 433,340 Z"
            className={getPathClass('Muslo Izquierdo (Posterior)')}
            onClick={() => handleSelect('Muslo Izquierdo (Posterior)')}
            onMouseEnter={() => handleMouseEnter('Muslo Izquierdo (Posterior)')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Muslo Izquierdo (Posterior)</title>
          </path>

          {/* Pantorrilla Izquierda */}
          <path
            d="M431,470 L471,470 C471,510 469,550 467,575 L429,575 C427,550 427,510 431,470 Z"
            className={getPathClass('Pantorrilla Izquierda')}
            onClick={() => handleSelect('Pantorrilla Izquierda')}
            onMouseEnter={() => handleMouseEnter('Pantorrilla Izquierda')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Pantorrilla Izquierda</title>
          </path>

          {/* Talón Izquierdo */}
          <path
            d="M429,575 L467,575 C469,595 465,612 440,615 L425,610 Z"
            className={getPathClass('Talón Izquierdo')}
            onClick={() => handleSelect('Talón Izquierdo')}
            onMouseEnter={() => handleMouseEnter('Talón Izquierdo')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Talón Izquierdo</title>
          </path>

          {/* Muslo Derecho (Posterior) */}
          <path
            d="M517,340 C520,370 525,410 519,470 L479,470 C477,410 475,360 475,355 C495,352 510,348 517,340 Z"
            className={getPathClass('Muslo Derecho (Posterior)')}
            onClick={() => handleSelect('Muslo Derecho (Posterior)')}
            onMouseEnter={() => handleMouseEnter('Muslo Derecho (Posterior)')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Muslo Derecho (Posterior)</title>
          </path>

          {/* Pantorrilla Derecha */}
          <path
            d="M479,470 L519,470 C523,510 523,550 521,575 L483,575 C481,550 479,510 479,470 Z"
            className={getPathClass('Pantorrilla Derecha')}
            onClick={() => handleSelect('Pantorrilla Derecha')}
            onMouseEnter={() => handleMouseEnter('Pantorrilla Derecha')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Pantorrilla Derecha</title>
          </path>

          {/* Talón Derecho */}
          <path
            d="M483,575 L521,575 C525,610 510,615 485,615 L481,610 Z"
            className={getPathClass('Talón Derecho')}
            onClick={() => handleSelect('Talón Derecho')}
            onMouseEnter={() => handleMouseEnter('Talón Derecho')}
            onMouseLeave={handleMouseLeave}
          >
            <title>Talón Derecho</title>
          </path>
        </svg>
      </div>

      {hoveredPart && (
        <div className="mt-3 flex justify-center pointer-events-none animate-in fade-in slide-in-from-bottom-2 duration-150">
          <div className="bg-slate-900 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-md flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
            {hoveredPart}
          </div>
        </div>
      )}
    </div>
  );
}
