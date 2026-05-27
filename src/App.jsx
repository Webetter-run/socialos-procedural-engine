import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { 
  Download, 
  BadgeCheck, 
  Users, 
  Sparkles, 
  Image as ImageIcon, 
  Layers, 
  Settings, 
  Trash2, 
  FileText, 
  Type, 
  ChevronRight,
  RefreshCw,
  Layout,
  Dices,
  Info,
  GripVertical
} from 'lucide-react';
import * as htmlToImage from 'html-to-image';
import { jsPDF } from 'jspdf';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import * as Y from 'yjs';
import { WebrtcProvider } from 'y-webrtc';
import { DndContext, DragOverlay, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import './index.css';

const DEFAULT_SCRIPT = `[hero] A matemática do financiamento vs. aluguel 👇
---
"Financiar é pagar dois imóveis para o banco." 🙄

Essa frase é o motivo de muita gente continuar enriquecendo o proprietário do aluguel.

Vou te mostrar a conta que o "guru" do YouTube não faz. 👇
---
[vs] Aluguel: Reajuste pelo IPCA (Sobe pra sempre) | Financiamento: Parcela decrescente (Derrete com o tempo)
---
[quote] Albert Einstein | A matemática do juros compostos é a maior força do universo. Quem entende, ganha. Quem não entende, paga.
---
[stat] 10x | Mais patrimônio a longo prazo comprando com estratégia.
---
[checklist] Menos risco de despejo | Casa própria com seu estilo | Patrimônio real herdável
---
[timeline] Planejar a entrada | Simular opções | Fechar a compra
---
[cta] Mande "MCMV" no direct e eu te mostro como sair do aluguel com estratégia — seja pra morar ou pra investir.`;

const DESIGN_DNA = {
  minimal: {
    maxSpacing: '40px',
    density: 'low',
    maxRotation: 0,
    shadowStyle: 'none',
    borderStyle: '1px solid #eff3f4',
    bg: '#fafafa',
    text: '#0f1419',
    accentColor: '#3b82f6'
  },
  luxury: {
    maxSpacing: '48px',
    density: 'low',
    maxRotation: 0,
    shadowStyle: '0 8px 30px rgba(0,0,0,0.4)',
    borderStyle: '1px solid rgba(212, 175, 55, 0.15)',
    bg: '#070a13',
    text: '#ebdcb9',
    accentColor: '#d4af37'
  },
  viral: {
    maxSpacing: '20px',
    density: 'high',
    maxRotation: 2.0,
    shadowStyle: '6px 6px 0px #000000',
    borderStyle: '2.5px solid #000000',
    bg: '#facc15',
    text: '#000000',
    accentColor: '#ef4444'
  },
  cinematic: {
    maxSpacing: '44px',
    density: 'low',
    maxRotation: 0,
    shadowStyle: '0 12px 40px rgba(0,0,0,0.5)',
    borderStyle: 'none',
    bg: '#111827',
    text: '#f9fafb',
    accentColor: '#60a5fa'
  },
  business: {
    maxSpacing: '32px',
    density: 'medium',
    maxRotation: 0,
    shadowStyle: '0 4px 6px rgba(0,0,0,0.05)',
    borderStyle: '1px solid #e2e8f0',
    bg: '#ffffff',
    text: '#1e293b',
    accentColor: '#0284c7'
  },
  neon: {
    maxSpacing: '30px',
    density: 'medium',
    maxRotation: 1.5,
    shadowStyle: '0 0 10px rgba(255, 0, 127, 0.15)',
    borderStyle: '1px solid #ff007f',
    bg: '#07040b',
    text: '#39ff14',
    accentColor: '#ff007f'
  },
  brutalist: {
    maxSpacing: '16px',
    density: 'high',
    maxRotation: 3.0,
    shadowStyle: '8px 8px 0px #000000',
    borderStyle: '3px solid #000000',
    bg: '#ff6b6b',
    text: '#000000',
    accentColor: '#06d6a0'
  }
};

const DESIGN_MODES = [
  { id: 'minimal', name: 'Minimalist Apple', desc: 'Visual clean, muito espaço e tipografia elegante' },
  { id: 'luxury', name: 'Dark Luxury', desc: 'Preto, dourado, fontes serifadas e glow sutil' },
  { id: 'viral', name: 'Viral Agressivo', desc: 'Alto contraste, amarelo/preto, sombras sólidas' },
  { id: 'cinematic', name: 'Cinemático', desc: 'Dark dramático, texto gigante e blur sutil' },
  { id: 'business', name: 'Business LinkedIn', desc: 'Corporativo claro, azul, limpo e profissional' },
  { id: 'neon', name: 'AI Neon', desc: 'Cyberpunk escuro, ciano/roxo, fonte monoespaçada' },
  { id: 'brutalist', name: 'Brutalist', desc: 'Design neobrutalista, bordas grossas e sombras duras' }
];

const LAYOUT_ARCHETYPES = [
  { id: 'hero-center', name: 'Hero Cover (Capa)' },
  { id: 'split', name: 'Split Layout (Comparação)' },
  { id: 'magazine', name: 'Magazine (Colunas)' },
  { id: 'brutalist', name: 'Brutalist Card' },
  { id: 'timeline', name: 'Timeline Flow' },
  { id: 'bento', name: 'Bento Grid' },
  { id: 'full-quote', name: 'Full Quote (Citação)' },
  { id: 'giant-statistic', name: 'Giant Statistic' },
  { id: 'storytelling', name: 'Storytelling' },
  { id: 'cinematic', name: 'Cinematic Statement' },
  { id: 'thread-stack', name: 'Thread Stack' },
  { id: 'floating-cards', name: 'Floating Cards' },
  { id: 'chaos-viral', name: 'Chaos Viral' },
  { id: 'luxury-editorial', name: 'Luxury Editorial' },
  // New Archetypes - Component 4
  { id: 'diagonal', name: 'Diagonal Flow' },
  { id: 'poster', name: 'Poster Style' },
  { id: 'swiss-grid', name: 'Swiss Grid' },
  { id: 'newspaper', name: 'Newspaper' },
  { id: 'pitch-deck', name: 'Pitch Deck' },
  { id: 'glassmorphism', name: 'AI Glassmorphism' }
];

const ASPECT_RATIOS = [
  { id: '4:5', name: 'Instagram Feed (4:5)', width: 400, height: 500, label: '4:5' },
  { id: '1:1', name: 'Square Post (1:1)', width: 400, height: 400, label: '1:1' },
  { id: '9:16', name: 'Stories / TikTok (9:16)', width: 310, height: 550, label: '9:16' }
];

// Component 5 — Mutation Engine Constants
const MUTATIONS = [
  'left-heavy',        // shift content left, right margin grows
  'oversized-word',    // increase first word size dramatically
  'compressed-brand',  // minimize branding, maximize content
  'asymmetric',        // offset content from center
  'high-contrast',     // push font weight extremes
  'airy',              // extra padding, breathing room
  'dense',             // tight spacing, more content
];

// Rhythm Narrative Positions
const RHYTHM_POSITIONS = [
  { id: 'hook', minIntensity: 0.8, maxIntensity: 1.0, recommendArchetypes: ['cinematic', 'hero-center', 'poster'] },
  { id: 'context', minIntensity: 0.3, maxIntensity: 0.5, recommendArchetypes: ['storytelling', 'magazine', 'newspaper'] },
  { id: 'proof', minIntensity: 0.5, maxIntensity: 0.8, recommendArchetypes: ['giant-statistic', 'split', 'swiss-grid', 'pitch-deck'] },
  { id: 'escalation', minIntensity: 0.7, maxIntensity: 0.9, recommendArchetypes: ['cinematic', 'diagonal', 'brutalist', 'chaos-viral'] },
  { id: 'cta', minIntensity: 0.3, maxIntensity: 0.5, recommendArchetypes: ['storytelling', 'pitch-deck', 'glassmorphism'] },
];

// Deterministic seed generation based on text
const getSeed = (str) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
};

// Enhanced procedural seed with content + archetype + styleDNA
const getProceduralSeed = (content, archetype, styleDNA) => {
  return getSeed(content + archetype + styleDNA);
};

// Component 5 — getMutationStyles
const getMutationStyles = (seed, slotCount = 2) => {
  const selectedMutations = [];
  const usedIndices = new Set();
  const actualCount = Math.min(slotCount, MUTATIONS.length);
  
  for (let i = 0; i < actualCount; i++) {
    const idx = (seed + i * 137) % MUTATIONS.length;
    if (!usedIndices.has(idx)) {
      usedIndices.add(idx);
      selectedMutations.push(MUTATIONS[idx]);
    }
  }
  
  return selectedMutations;
};

// Diversity Protection Cache
const combinationCache = new Set();

const checkCombinationUnique = (archetype, variant, mutations) => {
  const key = `${archetype}-v${variant}-${mutations.sort().join('-')}`;
  if (combinationCache.has(key)) return false;
  combinationCache.add(key);
  // Keep cache bounded
  if (combinationCache.size > 200) {
    const entries = [...combinationCache];
    for (let i = 0; i < 50; i++) combinationCache.delete(entries[i]);
  }
  return true;
};

// Slide DNA Builder
const buildSlideDNA = (idx, archetype, variant, mutations, totalSlides) => {
  // Determine rhythm position
  const rhythmProgress = idx / Math.max(totalSlides - 1, 1);
  let rhythmPosition;
  if (idx === 0) {
    rhythmPosition = RHYTHM_POSITIONS[0]; // hook
  } else if (idx === totalSlides - 1) {
    rhythmPosition = RHYTHM_POSITIONS[4]; // cta
  } else if (rhythmProgress < 0.3) {
    rhythmPosition = RHYTHM_POSITIONS[1]; // context
  } else if (rhythmProgress < 0.6) {
    rhythmPosition = RHYTHM_POSITIONS[2]; // proof
  } else {
    rhythmPosition = RHYTHM_POSITIONS[3]; // escalation
  }

  return {
    archetype,
    variant,
    mutations,
    density: rhythmPosition.maxIntensity > 0.7 ? 'high' : rhythmPosition.minIntensity < 0.4 ? 'low' : 'medium',
    emotionalIntensity: rhythmPosition.minIntensity + (rhythmPosition.maxIntensity - rhythmPosition.minIntensity) * 0.5,
    spacingProfile: idx % 2 === 0 ? 'balanced' : 'dynamic',
    contrastProfile: idx % 3 === 0 ? 'high' : 'normal',
    rhythmPosition: rhythmPosition.id,
    rhythmProgress
  };
};

// Sortable Slide Component — defined OUTSIDE App to prevent recreation on re-renders
const SortableSlide = React.memo(({ id, children }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: isDragging ? transition : 'transform 0.2s ease',
    opacity: isDragging ? 0.5 : 1,
    position: 'relative',
    zIndex: isDragging ? 100 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className={`slide-card-wrapper ${isDragging ? 'slide-dragging' : ''}`}>
      {children}
      <div className="drag-handle" {...attributes} {...listeners}>
        <GripVertical size={14} />
      </div>
    </div>
  );
});

function App() {
  const [activeTab, setActiveTab] = useState('content');
  const [script, setScript] = useState(DEFAULT_SCRIPT);
  const [name, setName] = useState('Lucas Gomide');
  const [bio, setBio] = useState('Consultor - Lançamentos SP');
  const [avatarUrl, setAvatarUrl] = useState(() => {
    const savedAvatar = localStorage.getItem('social_content_avatar');
    return savedAvatar || '/LogoGif.webp';
  });
  const [verified, setVerified] = useState(true);
  const [designMode, setDesignMode] = useState('minimal');
  const [aspectRatio, setAspectRatio] = useState('4:5');
  const [customAccent, setCustomAccent] = useState('#3b82f6');

  // Procedural Engine overrides per slide
  const [slideLayoutOverrides, setSlideLayoutOverrides] = useState({});
  const [slideVariantOverrides, setSlideVariantOverrides] = useState({});
  const [slideSeedOffsets, setSlideSeedOffsets] = useState({});
  
  // Drag state
  const [activeDragId, setActiveDragId] = useState(null);
  
  const [isExporting, setIsExporting] = useState(false);
  const [room, setRoom] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [dragging, setDragging] = useState(false);

  const slidesRef = useRef([]);
  const ydocRef = useRef(null);
  const providerRef = useRef(null);
  const isLocalUpdate = useRef(false);
  const fileInputRef = useRef(null);

  // Drag & Drop handlers
  const onDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(true);
  };

  const onDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
  };

  const onDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleImageFile(file);
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  // DnD Kit sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Sync customAccent to designated theme initial value
  useEffect(() => {
    const dna = DESIGN_DNA[designMode];
    if (dna) {
      setCustomAccent(dna.accentColor);
    }
  }, [designMode]);

  // Yjs WebRTC Collaboration
  useEffect(() => {
    if (!room) {
      if (providerRef.current) {
        providerRef.current.destroy();
        providerRef.current = null;
      }
      setIsConnected(false);
      return;
    }

    const ydoc = new Y.Doc();
    ydocRef.current = ydoc;

    const provider = new WebrtcProvider(`instapost-${room}`, ydoc, { 
      signaling: ['wss://signaling.yjs.dev', 'wss://y-webrtc-signaling-eu.herokuapp.com'] 
    });
    providerRef.current = provider;

    provider.on('synced', synced => {
      setIsConnected(synced.state);
    });

    const ytext = ydoc.getText('script');

    if (ytext.toString() === '') {
       ytext.insert(0, script);
    } else {
       setScript(ytext.toString());
    }

    ytext.observe(() => {
      if (!isLocalUpdate.current) {
         setScript(ytext.toString());
      }
    });

    return () => {
      provider.destroy();
      ydoc.destroy();
      setIsConnected(false);
    };
  }, [room]);

  const handleScriptChange = (e) => {
    const newVal = e.target.value;
    setScript(newVal);

    if (ydocRef.current && providerRef.current) {
      const ytext = ydocRef.current.getText('script');
      isLocalUpdate.current = true;
      ytext.delete(0, ytext.length);
      ytext.insert(0, newVal);
      setTimeout(() => { isLocalUpdate.current = false; }, 10);
    }
  };

  // Content parsing functions
  const parseParagraph = useCallback((p) => {
    const trimmed = p.trim();
    if (trimmed.startsWith('[hero]')) {
      const content = trimmed.replace('[hero]', '').trim();
      return { type: 'hero', raw: trimmed, content };
    }
    if (trimmed.startsWith('[quote]')) {
      const rawContent = trimmed.replace('[quote]', '').trim();
      const parts = rawContent.split('|').map(x => x.trim());
      return {
        type: 'quote',
        raw: trimmed,
        author: parts[0] || 'Autor',
        text: parts[1] || 'Sua citação aqui'
      };
    }
    if (trimmed.startsWith('[stat]')) {
      const rawContent = trimmed.replace('[stat]', '').trim();
      const parts = rawContent.split('|').map(x => x.trim());
      return {
        type: 'stat',
        raw: trimmed,
        value: parts[0] || '00%',
        label: parts[1] || 'Descrição da estatística'
      };
    }
    if (trimmed.startsWith('[vs]')) {
      const rawContent = trimmed.replace('[vs]', '').trim();
      const parts = rawContent.split('|').map(x => x.trim());
      return {
        type: 'vs',
        raw: trimmed,
        left: parts[0] || 'Opção A',
        right: parts[1] || 'Opção B'
      };
    }
    if (trimmed.startsWith('[checklist]')) {
      const rawContent = trimmed.replace('[checklist]', '').trim();
      const items = rawContent.split('|').map(x => x.trim()).filter(Boolean);
      return {
        type: 'checklist',
        raw: trimmed,
        items: items.length > 0 ? items : ['Item A', 'Item B']
      };
    }
    if (trimmed.startsWith('[timeline]')) {
      const rawContent = trimmed.replace('[timeline]', '').trim();
      const steps = rawContent.split('|').map(x => x.trim()).filter(Boolean);
      return {
        type: 'timeline',
        raw: trimmed,
        steps: steps.length > 0 ? steps : ['Etapa 1', 'Etapa 2']
      };
    }
    if (trimmed.startsWith('[cta]')) {
      const rawContent = trimmed.replace('[cta]', '').trim();
      return {
        type: 'cta',
        raw: trimmed,
        content: rawContent || 'Me mande um direct!'
      };
    }
    
    let style = 'normal';
    let cleanText = trimmed;
    if (trimmed.startsWith('[verde]')) {
      style = 'green';
      cleanText = trimmed.replace('[verde]', '').trim();
    } else if (trimmed.startsWith('[azul]')) {
      style = 'blue';
      cleanText = trimmed.replace('[azul]', '').trim();
    } else if (trimmed.startsWith('[vermelho]')) {
      style = 'red';
      cleanText = trimmed.replace('[vermelho]', '').trim();
    } else if (trimmed.startsWith('[amarelo]')) {
      style = 'yellow';
      cleanText = trimmed.replace('[amarelo]', '').trim();
    }
    
    return {
      type: 'paragraph',
      raw: trimmed,
      style,
      text: cleanText
    };
  }, []);

  const parseSlide = useCallback((slideText) => {
    return slideText.split('\n\n').map(p => p.trim()).filter(Boolean).map(parseParagraph);
  }, [parseParagraph]);

  const slides = useMemo(() => {
    return script.split('---').map(s => s.trim()).filter(Boolean);
  }, [script]);

  const parsedSlides = useMemo(() => {
    return slides.map(parseSlide);
  }, [slides, parseSlide]);

  // Composition Engine: Automatic Layout Classifier & Narrative Rhythm Controller
  const detectedLayouts = useMemo(() => {
    const result = [];
    const total = parsedSlides.length;

    for (let i = 0; i < total; i++) {
      // 1. Manual User Override check
      if (slideLayoutOverrides[i]) {
        result.push(slideLayoutOverrides[i]);
        continue;
      }

      // 2. Cover / Opening Slide (Rhythm Narrative)
      if (i === 0) {
        result.push('hero-center');
        continue;
      }

      const blocks = parsedSlides[i];

      // 3. CTA / Concluding Slide (Rhythm Narrative)
      const hasCTA = blocks.some(b => b.type === 'cta');
      if (i === total - 1 || hasCTA) {
        result.push('storytelling');
        continue;
      }

      // 4. Rhythm Position Recommendation
      const rhythmProgress = i / Math.max(total - 1, 1);
      let positionIdx;
      if (rhythmProgress < 0.3) positionIdx = 1; // context
      else if (rhythmProgress < 0.6) positionIdx = 2; // proof
      else if (rhythmProgress < 0.85) positionIdx = 3; // escalation
      else positionIdx = 4; // cta

      const recommendedArchs = RHYTHM_POSITIONS[positionIdx]?.recommendArchetypes || [];

      // 5. Semantics & Tag Classification
      const hasVS = blocks.some(b => b.type === 'vs');
      const hasStat = blocks.some(b => b.type === 'stat');
      const hasQuote = blocks.some(b => b.type === 'quote');
      const hasTimeline = blocks.some(b => b.type === 'timeline');
      const hasChecklist = blocks.some(b => b.type === 'checklist');

      let archetype = 'storytelling';

      if (hasVS) {
        archetype = 'split';
      } else if (hasStat) {
        archetype = 'giant-statistic';
      } else if (hasQuote) {
        archetype = 'full-quote';
      } else if (hasTimeline) {
        archetype = 'timeline';
      } else if (hasChecklist) {
        archetype = 'bento';
      } else {
        // Try rhythm recommendation
        const textLength = blocks.reduce((acc, b) => acc + (b.text?.length || b.content?.length || 0), 0);
        
        // Prefer rhythm-recommended archetype
        if (recommendedArchs.length > 0 && i > 0) {
          const preferred = recommendedArchs[Math.floor(Math.random() * recommendedArchs.length)];
          // Only use if it makes semantic sense
          if (['cinematic', 'hero-center', 'poster', 'storytelling', 'magazine', 'newspaper', 'swiss-grid', 'pitch-deck', 'diagonal', 'glassmorphism'].includes(preferred)) {
            archetype = preferred;
          }
        }
        
        if (textLength > 240) {
          archetype = 'magazine';
        } else if (textLength < 70 && archetype === 'storytelling') {
          archetype = 'cinematic';
        }
      }

      // 6. Rhythm Engine: Prevent consecutive duplication of heavy/high impact layouts
      if (i > 0 && result[i - 1] === archetype) {
        if (archetype === 'cinematic') {
          archetype = 'storytelling';
        } else if (archetype === 'storytelling') {
          archetype = 'magazine';
        } else if (archetype === 'magazine') {
          archetype = 'full-quote';
        } else if (archetype === 'split') {
          archetype = 'pitch-deck';
        } else {
          archetype = 'storytelling';
        }
      }

      result.push(archetype);
    }
    return result;
  }, [parsedSlides, slideLayoutOverrides]);

  // Slide DNA computation
  const slideDNAs = useMemo(() => {
    return detectedLayouts.map((arch, idx) => {
      const rawSeed = getSeed(slides[idx] || '') + (slideSeedOffsets[idx] || 0);
      const procSeed = getProceduralSeed(slides[idx] || '', arch, designMode);
      const variant = slideVariantOverrides[idx] || ((procSeed % 5) + 1);
      const mutations = getMutationStyles(procSeed + idx * 53);
      
      // Diversity Protection: ensure unique combinations
      if (!checkCombinationUnique(arch, variant, mutations)) {
        // Shift variant if duplicate
        const newVariant = (variant % 5) + 1;
        if (!checkCombinationUnique(arch, newVariant, mutations)) {
          // Shift mutations too
          const newMutations = getMutationStyles(procSeed + idx * 97 + 42);
          return buildSlideDNA(idx, arch, newVariant, newMutations, slides.length);
        }
        return buildSlideDNA(idx, arch, newVariant, mutations, slides.length);
      }
      
      return buildSlideDNA(idx, arch, variant, mutations, slides.length);
    });
  }, [detectedLayouts, slides, slideVariantOverrides, slideSeedOffsets, designMode]);

  // Procedural Spacing Engine: Controlled Chaos Calculations based on DNA and Seed
  const getSlideProceduralConfig = (idx, text, archetype, slideDNA) => {
    const rawSeed = getSeed(text) + (slideSeedOffsets[idx] || 0);
    const dna = DESIGN_DNA[designMode] || DESIGN_DNA['minimal'];
    
    // Controlled Chaos: Rotation
    let rotation = 0;
    if (dna.maxRotation > 0) {
      rotation = ((rawSeed % 100) / 100) * dna.maxRotation - (dna.maxRotation / 2);
    }

    // Controlled Chaos: Offset Spacings
    const paddingOffset = (rawSeed % 12) - 6;
    const shiftX = (rawSeed % 8) - 4;
    const shiftY = (rawSeed % 6) - 3;
    
    const variant = slideDNA?.variant || ((rawSeed % 5) + 1);

    return {
      rotation,
      paddingOffset,
      shiftX,
      shiftY,
      variant,
      dna
    };
  };

  const getSlideCharacterCount = (blocks) => {
    return blocks.reduce((acc, block) => {
      if (block.type === 'hero' || block.type === 'cta') {
        return acc + (block.content?.length || 0);
      }
      if (block.type === 'quote') {
        return acc + (block.text?.length || 0) + (block.author?.length || 0);
      }
      if (block.type === 'stat') {
        return acc + (block.value?.length || 0) + (block.label?.length || 0);
      }
      if (block.type === 'vs') {
        return acc + (block.left?.length || 0) + (block.right?.length || 0);
      }
      if (block.type === 'checklist') {
        return acc + block.items.reduce((sum, item) => sum + item.length, 0);
      }
      if (block.type === 'timeline') {
        return acc + block.steps.reduce((sum, step) => sum + step.length, 0);
      }
      if (block.type === 'paragraph') {
        return acc + (block.text?.length || 0);
      }
      return acc;
    }, 0);
  };

  const calculateFontSize = (blocks, arch) => {
    const charCount = getSlideCharacterCount(blocks);
    let base = 21;
    if (arch === 'cinematic') base = 25;
    if (arch === 'hero-center') base = 23;
    if (arch === 'magazine') base = 19;
    
    if (charCount < 80) return `${base}px`;
    if (charCount < 160) return `${base - 3}px`;
    if (charCount < 260) return `${base - 5}px`;
    if (charCount < 380) return `${base - 7}px`;
    return `${base - 9}px`;
  };

  // Block Serializer & Synchronizer
  const serializeBlock = (block) => {
    if (block.type === 'hero') {
      return `[hero] ${block.content}`;
    }
    if (block.type === 'quote') {
      return `[quote] ${block.author} | ${block.text}`;
    }
    if (block.type === 'stat') {
      return `[stat] ${block.value} | ${block.label}`;
    }
    if (block.type === 'vs') {
      return `[vs] ${block.left} | ${block.right}`;
    }
    if (block.type === 'checklist') {
      return `[checklist] ${block.items.join(' | ')}`;
    }
    if (block.type === 'timeline') {
      return `[timeline] ${block.steps.join(' | ')}`;
    }
    if (block.type === 'cta') {
      return `[cta] ${block.content}`;
    }
    if (block.type === 'paragraph') {
      if (block.style === 'green') return `[verde] ${block.text}`;
      if (block.style === 'blue') return `[azul] ${block.text}`;
      if (block.style === 'red') return `[vermelho] ${block.text}`;
      if (block.style === 'yellow') return `[amarelo] ${block.text}`;
      return block.text;
    }
    return block.raw;
  };

  const serializeSlide = (blocks) => {
    return blocks.map(serializeBlock).join('\n\n');
  };

  const updateBlockData = (slideIndex, blockIndex, updatedFields) => {
    const updatedSlides = [...parsedSlides];
    updatedSlides[slideIndex][blockIndex] = {
      ...updatedSlides[slideIndex][blockIndex],
      ...updatedFields
    };
    
    const newSlidesText = updatedSlides.map(serializeSlide);
    const newScript = newSlidesText.join('\n---\n');
    setScript(newScript);

    if (ydocRef.current && providerRef.current) {
      const ytext = ydocRef.current.getText('script');
      isLocalUpdate.current = true;
      ytext.delete(0, ytext.length);
      ytext.insert(0, newScript);
      setTimeout(() => { isLocalUpdate.current = false; }, 10);
    }
  };

  // Image handlers
  const handleImageFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 250;
        canvas.height = 250;
        const minDim = Math.min(img.width, img.height);
        const sx = (img.width - minDim) / 2;
        const sy = (img.height - minDim) / 2;
        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, 250, 250);
        const compressedDataUrl = canvas.toDataURL('image/webp', 0.9);
        setAvatarUrl(compressedDataUrl);
        localStorage.setItem('social_content_avatar', compressedDataUrl);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  };

  const removeAvatar = () => {
    setAvatarUrl('');
    localStorage.removeItem('social_content_avatar');
  };

  // Export pipeline (multi-layout cards)
  const handleExport = async (format) => {
    if (slides.length === 0) return;
    setIsExporting(true);
    try {
      const ratio = ASPECT_RATIOS.find(r => r.id === aspectRatio);
      let outputW = ratio ? ratio.width * 2.7 : 1080;
      let outputH = ratio ? ratio.height * 2.7 : 1350;

      if (format === 'pdf') {
        const doc = new jsPDF({
          orientation: outputW > outputH ? 'landscape' : 'portrait',
          unit: 'px',
          format: [outputW, outputH]
        });

        for (let i = 0; i < slidesRef.current.length; i++) {
          const node = slidesRef.current[i];
          if (!node) continue;
          
          const dataUrl = await htmlToImage.toPng(node, { 
            pixelRatio: outputW / node.offsetWidth,
            style: { transform: 'scale(1)', transformOrigin: 'top left' }
          });
          
          if (i > 0) {
            doc.addPage([outputW, outputH], outputW > outputH ? 'l' : 'p');
          }
          
          doc.addImage(dataUrl, 'PNG', 0, 0, outputW, outputH);
        }
        doc.save('social-os-procedural.pdf');
      } else {
        const zip = new JSZip();
        for (let i = 0; i < slidesRef.current.length; i++) {
          const node = slidesRef.current[i];
          if (!node) continue;
          
          const dataUrl = format === 'webp'
            ? await htmlToImage.toJpeg(node, { quality: 0.95, pixelRatio: outputW / node.offsetWidth })
            : await htmlToImage.toPng(node, { pixelRatio: outputW / node.offsetWidth });
            
          const base64Data = dataUrl.replace(/^data:image\/(png|jpeg);base64,/, "");
          const ext = format === 'webp' ? 'webp' : 'png';
          zip.file(`slide_${i + 1}.${ext}`, base64Data, { base64: true });
        }
        const content = await zip.generateAsync({ type: 'blob' });
        saveAs(content, 'social-os-laminas.zip');
      }
    } catch (err) {
      console.error(err);
      alert('Erro ao exportar carrossel.');
    } finally {
      setIsExporting(false);
    }
  };

  const preventEnter = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.target.blur();
    }
  };

  const cycleVariant = (slideIdx, currentVal) => {
    const nextVal = (currentVal % 5) + 1;
    setSlideVariantOverrides(prev => ({ ...prev, [slideIdx]: nextVal }));
  };

  const shuffleChaosSeed = (slideIdx) => {
    const offset = Math.floor(Math.random() * 1000) + 1;
    setSlideSeedOffsets(prev => ({ ...prev, [slideIdx]: offset }));
  };

  const changeLayoutOverride = (slideIdx, layoutId) => {
    setSlideLayoutOverrides(prev => ({ ...prev, [slideIdx]: layoutId }));
  };

  const insertTag = (tag) => {
    const textarea = document.getElementById('script-editor');
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const before = text.substring(0, start);
    const after = text.substring(end, text.length);
    let sample = '';
    if (tag === 'hero') sample = '\n[hero] Seu Título Chamativo 👇\n';
    if (tag === 'quote') sample = '\n[quote] Autor | Sua citação memorável aqui.\n';
    if (tag === 'stat') sample = '\n[stat] 99% | De taxa de aprovação no teste.\n';
    if (tag === 'vs') sample = '\n[vs] Opção A: Ruim | Opção B: Melhor\n';
    if (tag === 'checklist') sample = '\n[checklist] Benefício 1 | Benefício 2 | Benefício 3\n';
    if (tag === 'timeline') sample = '\n[timeline] Começar | Planejar | Executar\n';
    if (tag === 'cta') sample = '\n[cta] Mande "MÁQUINA" no direct e receba o link.\n';
    
    setScript(before + sample + after);
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + sample.length, start + sample.length);
    }, 10);
  };

  // Drag & Drop Reorder Handler
  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveDragId(null);
    
    if (!over || active.id === over.id) return;
    
    const oldIndex = parseInt(active.id);
    const newIndex = parseInt(over.id);
    
    const newSlides = [...slides];
    const [moved] = newSlides.splice(oldIndex, 1);
    newSlides.splice(newIndex, 0, moved);
    
    const newScript = newSlides.join('\n---\n');
    setScript(newScript);
    
    // Reset layout overrides and variant overrides to force recalculation
    setSlideLayoutOverrides({});
    setSlideVariantOverrides({});
    setSlideSeedOffsets({});
  };

  const handleDragStart = (event) => {
    setActiveDragId(event.active.id);
  };


  // Render Visual Block with 5 variants supported (Component 2 - Expanded Variant System)
  const renderBlock = (block, slideIdx, blockIdx, variant, arch) => {
    switch (block.type) {
      case 'hero':
        // Hero v4 — Oversized single word
        if (variant === 4) {
          const words = (block.content || '').split(' ');
          const firstWord = words[0] || '';
          const restWords = words.slice(1).join(' ');
          return (
            <div className="variant-hero-v4">
              <div className="v4-giant-word" style={{ color: customAccent }}>
                {firstWord}
              </div>
              {restWords && (
                <h1
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => updateBlockData(slideIdx, blockIdx, { content: e.target.innerText })}
                  onKeyDown={preventEnter}
                  className="v4-hero-rest"
                >
                  {restWords}
                </h1>
              )}
              <div className="v4-minimal-brand">
                <span className="v4-name">{name}</span>
                {verified && <BadgeCheck fill="#1d9bf0" color="white" width={12} height={12} />}
              </div>
            </div>
          );
        }
        // Hero v5 — Vertical stacked minimal
        if (variant === 5) {
          return (
            <div className="variant-hero-v5">
              <div className="v5-avatar-strip">
                <img src={avatarUrl} alt="Avatar" className="v5-avatar" />
              </div>
              <h1
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => updateBlockData(slideIdx, blockIdx, { content: e.target.innerText })}
                onKeyDown={preventEnter}
                className="v5-hero-title"
              >
                {block.content}
              </h1>
            </div>
          );
        }
        if (variant === 2) {
          return (
            <div className="variant-hero-v2">
              <div className="v2-avatar-frame">
                <img src={avatarUrl} alt="Avatar" />
              </div>
              <div className="v2-content">
                <h1
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => updateBlockData(slideIdx, blockIdx, { content: e.target.innerText })}
                  onKeyDown={preventEnter}
                  className="v2-hero-title"
                >
                  {block.content}
                </h1>
                <div className="v2-author-row">
                  <span className="v2-name">{name}</span>
                  {verified && <BadgeCheck fill="#1d9bf0" color="white" width={14} height={14} />}
                </div>
              </div>
            </div>
          );
        }
        if (variant === 3) {
          return (
            <div className="variant-hero-v3">
              <h1
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => updateBlockData(slideIdx, blockIdx, { content: e.target.innerText })}
                onKeyDown={preventEnter}
                className="v3-hero-title"
              >
                {block.content}
              </h1>
              <div className="v3-bottom-card">
                <img src={avatarUrl} alt="Avatar" className="v3-avatar" />
                <div className="v3-meta">
                  <span className="v3-name">{name} {verified && "✓"}</span>
                  <span className="v3-bio">{bio}</span>
                </div>
              </div>
            </div>
          );
        }
        // Fallback to standard (v1)
        return (
          <div className="block-hero">
            <div className="hero-avatar-area">
              <img src={avatarUrl} className="hero-avatar-preview" alt="Avatar" />
            </div>
            <h1
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) => updateBlockData(slideIdx, blockIdx, { content: e.target.innerText })}
              onKeyDown={preventEnter}
              className="hero-headline"
            >
              {block.content}
            </h1>
            <div className="hero-branding">
              <span className="hero-name">{name}</span>
              {verified && <BadgeCheck fill="#1d9bf0" color="white" width={14} height={14} />}
              <span className="hero-divider">•</span>
              <span className="hero-bio">{bio}</span>
            </div>
          </div>
        );

      case 'quote':
        // Quote v4 — Full-bleed oversized text
        if (variant === 4) {
          return (
            <div className="variant-quote-v4">
              <blockquote
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => updateBlockData(slideIdx, blockIdx, { text: e.target.innerText })}
                className="v4-quote-text"
              >
                {block.text}
              </blockquote>
              <cite
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => updateBlockData(slideIdx, blockIdx, { author: e.target.innerText })}
                onKeyDown={preventEnter}
                className="v4-quote-author"
              >
                {block.author}
              </cite>
            </div>
          );
        }
        // Quote v5 — Author top, quote bottom
        if (variant === 5) {
          return (
            <div className="variant-quote-v5">
              <div className="v5-author-label" style={{ color: customAccent }}>
                <span
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => updateBlockData(slideIdx, blockIdx, { author: e.target.innerText })}
                  onKeyDown={preventEnter}
                >
                  {block.author}
                </span>
              </div>
              <span className="v5-quote-mark">“</span>
              <blockquote
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => updateBlockData(slideIdx, blockIdx, { text: e.target.innerText })}
                className="v5-quote-text"
              >
                {block.text}
              </blockquote>
            </div>
          );
        }
        if (variant === 2) {
          return (
            <div className="variant-quote-v2" style={{ borderLeft: `4px solid ${customAccent}` }}>
              <p
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => updateBlockData(slideIdx, blockIdx, { text: e.target.innerText })}
                className="quote-v2-text"
              >
                {block.text}
              </p>
              <span
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => updateBlockData(slideIdx, blockIdx, { author: e.target.innerText })}
                onKeyDown={preventEnter}
                className="quote-v2-author"
              >
                — {block.author}
              </span>
            </div>
          );
        }
        if (variant === 3) {
          return (
            <div className="variant-quote-v3">
              <span className="v3-quotes-giant">“</span>
              <p
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => updateBlockData(slideIdx, blockIdx, { text: e.target.innerText })}
                className="quote-v3-text"
              >
                {block.text}
              </p>
              <div className="v3-author-line">
                <span className="v3-author-divider" style={{ backgroundColor: customAccent }}></span>
                <span
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => updateBlockData(slideIdx, blockIdx, { author: e.target.innerText })}
                  onKeyDown={preventEnter}
                  className="quote-v3-author"
                >
                  {block.author}
                </span>
              </div>
            </div>
          );
        }
        return (
          <div className="block-quote">
            <span className="quote-mark">“</span>
            <div className="quote-body">
              <blockquote
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => updateBlockData(slideIdx, blockIdx, { text: e.target.innerText })}
                className="quote-text"
              >
                {block.text}
              </blockquote>
              <cite
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => updateBlockData(slideIdx, blockIdx, { author: e.target.innerText })}
                onKeyDown={preventEnter}
                className="quote-author"
              >
                {block.author}
              </cite>
            </div>
          </div>
        );

      case 'stat':
        // Stat v4 — Number fills entire card
        if (variant === 4) {
          return (
            <div className="variant-stat-v4">
              <div
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => updateBlockData(slideIdx, blockIdx, { value: e.target.innerText })}
                onKeyDown={preventEnter}
                className="v4-stat-value"
                style={{ color: customAccent }}
              >
                {block.value}
              </div>
              <div
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => updateBlockData(slideIdx, blockIdx, { label: e.target.innerText })}
                className="v4-stat-label"
              >
                {block.label}
              </div>
            </div>
          );
        }
        // Stat v5 — Number split across lines
        if (variant === 5) {
          const valStr = String(block.value || '');
          const chars = valStr.split('');
          return (
            <div className="variant-stat-v5">
              <div className="v5-stat-chars">
                {chars.map((char, ci) => (
                  <span key={ci} className="v5-stat-char" style={{ color: ci % 2 === 0 ? customAccent : undefined }}>
                    {char}
                  </span>
                ))}
              </div>
              <div
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => updateBlockData(slideIdx, blockIdx, { label: e.target.innerText })}
                className="v5-stat-label"
              >
                {block.label}
              </div>
            </div>
          );
        }
        if (variant === 2) {
          return (
            <div className="variant-stat-v2" style={{ borderLeft: `3px solid ${customAccent}` }}>
              <div
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => updateBlockData(slideIdx, blockIdx, { value: e.target.innerText })}
                onKeyDown={preventEnter}
                className="stat-v2-value"
                style={{ color: customAccent }}
              >
                {block.value}
              </div>
              <div
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => updateBlockData(slideIdx, blockIdx, { label: e.target.innerText })}
                className="stat-v2-label"
              >
                {block.label}
              </div>
            </div>
          );
        }
        if (variant === 3) {
          return (
            <div className="variant-stat-v3">
              <div className="v3-stat-badge" style={{ backgroundColor: `${customAccent}20`, borderColor: customAccent }}>
                <span
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => updateBlockData(slideIdx, blockIdx, { value: e.target.innerText })}
                  onKeyDown={preventEnter}
                  className="v3-badge-val"
                  style={{ color: customAccent }}
                >
                  {block.value}
                </span>
              </div>
              <div
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => updateBlockData(slideIdx, blockIdx, { label: e.target.innerText })}
                className="v3-badge-label"
              >
                {block.label}
              </div>
            </div>
          );
        }
        return (
          <div className="block-stat">
            <div
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) => updateBlockData(slideIdx, blockIdx, { value: e.target.innerText })}
              onKeyDown={preventEnter}
              className="stat-value"
              style={{ color: customAccent }}
            >
              {block.value}
            </div>
            <div
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) => updateBlockData(slideIdx, blockIdx, { label: e.target.innerText })}
              className="stat-label"
            >
              {block.label}
            </div>
          </div>
        );

      case 'vs':
        // VS v4 — One large vs one small
        if (variant === 4) {
          return (
            <div className="variant-vs-v4">
              <div className="vs-v4-large" style={{ backgroundColor: `${customAccent}15` }}>
                <span
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => updateBlockData(slideIdx, blockIdx, { left: e.target.innerText })}
                  className="vs-v4-text"
                >
                  {block.left}
                </span>
              </div>
              <div className="vs-v4-divider" style={{ color: customAccent }}>VS</div>
              <div className="vs-v4-small">
                <span
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => updateBlockData(slideIdx, blockIdx, { right: e.target.innerText })}
                  className="vs-v4-text"
                >
                  {block.right}
                </span>
              </div>
            </div>
          );
        }
        // VS v5 — Cards with icons
        if (variant === 5) {
          return (
            <div className="variant-vs-v5">
              <div className="vs-v5-card vs-v5-left">
                <div className="v5-card-icon" style={{ backgroundColor: customAccent }}>👍</div>
                <span
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => updateBlockData(slideIdx, blockIdx, { left: e.target.innerText })}
                  className="v5-card-text"
                >
                  {block.left}
                </span>
              </div>
              <div className="vs-v5-card vs-v5-right">
                <div className="v5-card-icon" style={{ backgroundColor: '#ef4444' }}>👎</div>
                <span
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => updateBlockData(slideIdx, blockIdx, { right: e.target.innerText })}
                  className="v5-card-text"
                >
                  {block.right}
                </span>
              </div>
            </div>
          );
        }
        if (variant === 2) {
          return (
            <div className="variant-vs-v2">
              <div className="vs-v2-row left-row">
                <span className="v2-bullet" style={{ backgroundColor: customAccent }}></span>
                <span
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => updateBlockData(slideIdx, blockIdx, { left: e.target.innerText })}
                >
                  {block.left}
                </span>
              </div>
              <div className="vs-v2-divider-line" style={{ color: customAccent }}>CONTRA</div>
              <div className="vs-v2-row right-row">
                <span className="v2-bullet red-bullet"></span>
                <span
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => updateBlockData(slideIdx, blockIdx, { right: e.target.innerText })}
                >
                  {block.right}
                </span>
              </div>
            </div>
          );
        }
        return (
          <div className="block-vs">
            <div className="vs-pane vs-pane-left">
              <div
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => updateBlockData(slideIdx, blockIdx, { left: e.target.innerText })}
                className="vs-pane-text"
              >
                {block.left}
              </div>
            </div>
            <div className="vs-center-badge" style={{ backgroundColor: customAccent }}>VS</div>
            <div className="vs-pane vs-pane-right">
              <div
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => updateBlockData(slideIdx, blockIdx, { right: e.target.innerText })}
                className="vs-pane-text"
              >
                {block.right}
              </div>
            </div>
          </div>
        );

      case 'checklist':
        // Checklist v4 — Numbered large blocks
        if (variant === 4) {
          return (
            <div className="variant-checklist-v4">
              {block.items.map((item, itemIdx) => (
                <div key={itemIdx} className="v4-checklist-block" style={{ borderLeft: `4px solid ${customAccent}` }}>
                  <span className="v4-block-num" style={{ color: customAccent }}>0{itemIdx + 1}</span>
                  <span
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={(e) => {
                      const newItems = [...block.items];
                      newItems[itemIdx] = e.target.innerText;
                      updateBlockData(slideIdx, blockIdx, { items: newItems });
                    }}
                    onKeyDown={preventEnter}
                    className="v4-block-text"
                  >
                    {item}
                  </span>
                </div>
              ))}
            </div>
          );
        }
        // Checklist v5 — Timeline-like vertical
        if (variant === 5) {
          return (
            <div className="variant-checklist-v5">
              {block.items.map((item, itemIdx) => (
                <div key={itemIdx} className="v5-timeline-check">
                  <div className="v5-check-dot" style={{ backgroundColor: customAccent }}></div>
                  <span
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={(e) => {
                      const newItems = [...block.items];
                      newItems[itemIdx] = e.target.innerText;
                      updateBlockData(slideIdx, blockIdx, { items: newItems });
                    }}
                    onKeyDown={preventEnter}
                    className="v5-check-text"
                  >
                    {item}
                  </span>
                </div>
              ))}
            </div>
          );
        }
        if (variant === 2) {
          return (
            <div className="variant-bento-v2">
              {block.items.map((item, itemIdx) => (
                <div 
                  key={itemIdx} 
                  className={`bento-card card-size-${(itemIdx % 3) + 1}`}
                  style={{ borderLeft: `3px solid ${customAccent}` }}
                >
                  <span className="bento-num" style={{ color: customAccent }}>0{itemIdx + 1}</span>
                  <span
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={(e) => {
                      const newItems = [...block.items];
                      newItems[itemIdx] = e.target.innerText;
                      updateBlockData(slideIdx, blockIdx, { items: newItems });
                    }}
                    onKeyDown={preventEnter}
                    className="bento-text"
                  >
                    {item}
                  </span>
                </div>
              ))}
            </div>
          );
        }
        if (variant === 3) {
          return (
            <div className="variant-bento-v3">
              {block.items.map((item, itemIdx) => (
                <div key={itemIdx} className="bento-v3-row">
                  <div className="bento-v3-tag" style={{ backgroundColor: customAccent }}>•</div>
                  <span
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={(e) => {
                      const newItems = [...block.items];
                      newItems[itemIdx] = e.target.innerText;
                      updateBlockData(slideIdx, blockIdx, { items: newItems });
                    }}
                    onKeyDown={preventEnter}
                    className="bento-v3-text"
                  >
                    {item}
                  </span>
                </div>
              ))}
            </div>
          );
        }
        return (
          <div className="block-checklist">
            {block.items.map((item, itemIdx) => (
              <div key={itemIdx} className="checklist-row">
                <span className="checklist-check-icon" style={{ color: customAccent }}>✓</span>
                <span
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => {
                    const newItems = [...block.items];
                    newItems[itemIdx] = e.target.innerText;
                    updateBlockData(slideIdx, blockIdx, { items: newItems });
                  }}
                  onKeyDown={preventEnter}
                  className="checklist-content"
                >
                  {item}
                </span>
              </div>
            ))}
          </div>
        );

      case 'timeline':
        // Timeline v3 — Already exists, add v4 Giant step numbers
        if (variant === 4) {
          return (
            <div className="variant-timeline-v4">
              {block.steps.map((step, stepIdx) => (
                <div key={stepIdx} className="v4-step-giant">
                  <span className="v4-giant-num" style={{ color: customAccent }}>{stepIdx + 1}</span>
                  <span
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={(e) => {
                      const newSteps = [...block.steps];
                      newSteps[stepIdx] = e.target.innerText;
                      updateBlockData(slideIdx, blockIdx, { steps: newSteps });
                    }}
                    onKeyDown={preventEnter}
                    className="v4-step-text"
                  >
                    {step}
                  </span>
                </div>
              ))}
            </div>
          );
        }
        // Timeline v5 — Minimal dashes
        if (variant === 5) {
          return (
            <div className="variant-timeline-v5">
              {block.steps.map((step, stepIdx) => (
                <div key={stepIdx} className="v5-dash-step">
                  <span className="v5-dash-line" style={{ backgroundColor: customAccent }}></span>
                  <span
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={(e) => {
                      const newSteps = [...block.steps];
                      newSteps[stepIdx] = e.target.innerText;
                      updateBlockData(slideIdx, blockIdx, { steps: newSteps });
                    }}
                    onKeyDown={preventEnter}
                    className="v5-dash-text"
                  >
                    {step}
                  </span>
                </div>
              ))}
            </div>
          );
        }
        if (variant === 2) {
          return (
            <div className="variant-timeline-v2">
              <div className="timeline-horizontal-track" style={{ backgroundColor: `${customAccent}30` }}></div>
              <div className="v2-steps-container">
                {block.steps.map((step, stepIdx) => (
                  <div key={stepIdx} className="v2-step-card">
                    <div className="v2-step-dot" style={{ backgroundColor: customAccent }}>
                      {stepIdx + 1}
                    </div>
                    <span
                      contentEditable
                      suppressContentEditableWarning
                      onBlur={(e) => {
                        const newSteps = [...block.steps];
                        newSteps[stepIdx] = e.target.innerText;
                        updateBlockData(slideIdx, blockIdx, { steps: newSteps });
                      }}
                      onKeyDown={preventEnter}
                      className="v2-step-desc"
                    >
                      {step}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        }
        return (
          <div className="block-timeline">
            {block.steps.map((step, stepIdx) => (
              <div key={stepIdx} className="timeline-node">
                <div className="timeline-node-number" style={{ backgroundColor: customAccent }}>{stepIdx + 1}</div>
                <span
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => {
                    const newSteps = [...block.steps];
                    newSteps[stepIdx] = e.target.innerText;
                    updateBlockData(slideIdx, blockIdx, { steps: newSteps });
                  }}
                  onKeyDown={preventEnter}
                  className="timeline-node-text"
                >
                  {step}
                </span>
                {stepIdx < block.steps.length - 1 && <div className="timeline-node-line"></div>}
              </div>
            ))}
          </div>
        );

      case 'cta':
        // CTA v4 — Oversized handle text
        if (variant === 4) {
          return (
            <div className="variant-cta-v4">
              <p
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => updateBlockData(slideIdx, blockIdx, { content: e.target.innerText })}
                className="v4-cta-giant"
              >
                {block.content}
              </p>
              <div className="v4-cta-handle" style={{ backgroundColor: customAccent }}>
                @{name.toLowerCase().replace(/\s+/g, '') || 'socialos'}
              </div>
            </div>
          );
        }
        // CTA v5 — Split: text left, button right
        if (variant === 5) {
          return (
            <div className="variant-cta-v5">
              <p
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => updateBlockData(slideIdx, blockIdx, { content: e.target.innerText })}
                className="v5-cta-text"
              >
                {block.content}
              </p>
              <div className="v5-cta-button" style={{ backgroundColor: customAccent }}>
                @{name.toLowerCase().replace(/\s+/g, '') || 'socialos'}
              </div>
            </div>
          );
        }
        return (
          <div className="block-cta">
            <p
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) => updateBlockData(slideIdx, blockIdx, { content: e.target.innerText })}
              className="cta-prompt"
            >
              {block.content}
            </p>
            <div className="cta-action-button" style={{ backgroundColor: customAccent }}>
              @{name.toLowerCase().replace(/\s+/g, '') || 'socialos'}
            </div>
          </div>
        );

      case 'paragraph':
      default:
        // Magazine drop cap variants
        if (arch === 'magazine' && blockIdx === 0 && block.text) {
          const firstChar = block.text.charAt(0);
          const restText = block.text.slice(1);
          return (
            <p className="block-paragraph magazine-drop-cap">
              <span className="drop-cap-letter" style={{ color: customAccent }}>{firstChar}</span>
              <span
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => {
                  const rawContent = e.target.innerText;
                  updateBlockData(slideIdx, blockIdx, { text: rawContent });
                }}
              >
                {restText}
              </span>
            </p>
          );
        }
        return (
          <p
            contentEditable
            suppressContentEditableWarning
            onBlur={(e) => updateBlockData(slideIdx, blockIdx, { text: e.target.innerText })}
            className={`block-paragraph highlight-${block.style}`}
          >
            {block.text}
          </p>
        );
    }
  };

  const getAspectRatioDimensions = () => {
    const ratio = ASPECT_RATIOS.find(r => r.id === aspectRatio);
    return ratio ? { width: ratio.width, height: ratio.height } : { width: 400, height: 500 };
  };

  const dimensions = getAspectRatioDimensions();

  return (
    <div className="app-container">
      {/* Coluna Esquerda: Painel Compacto de Controle */}
      <div className="left-panel">
        <div className="brand-header">
          <div className="brand-logo">
            <Sparkles size={20} className="logo-spark" />
            <span>SocialOS</span>
          </div>
          <span className="brand-tagline">DIREÇÃO DE ARTE</span>
        </div>

        {/* Abas - 2 colunas agora (removida Branding) */}
        <div className="tabs-nav" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <button 
            className={`tab-btn ${activeTab === 'content' ? 'active' : ''}`}
            onClick={() => setActiveTab('content')}
          >
            <FileText size={16} />
            <span>Conteúdo</span>
          </button>
          <button 
            className={`tab-btn ${activeTab === 'visual' ? 'active' : ''}`}
            onClick={() => setActiveTab('visual')}
          >
            <Layers size={16} />
            <span>Temas DNA</span>
          </button>
        </div>

        {/* Conteúdo das Abas */}
        <div className="tab-pane-content">
          {activeTab === 'content' && (
            <div className="tab-pane active animate-fade-in">
              {/* Component 1 — Author Identity Panel (Inline Branding) */}
              <div className="author-identity-panel">
                <div 
                  className="author-avatar-area"
                  onDragOver={onDragOver}
                  onDragLeave={onDragLeave}
                  onDrop={onDrop}
                  onClick={triggerFileInput}
                >
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={e => e.target.files && handleImageFile(e.target.files[0])} 
                    accept="image/*"
                    style={{ display: 'none' }}
                  />
                  {avatarUrl ? (
                    <div className="author-avatar-img-wrapper">
                      <img src={avatarUrl} className="author-avatar-img" alt="Avatar" />
                      <div className="author-avatar-overlay">
                        <button className="avatar-overlay-btn" onClick={(e) => { e.stopPropagation(); triggerFileInput(); }}>Trocar</button>
                        <button className="avatar-overlay-btn remove" onClick={(e) => { e.stopPropagation(); removeAvatar(); }}>×</button>
                      </div>
                    </div>
                  ) : (
                    <div className="author-avatar-placeholder">
                      <ImageIcon size={18} />
                    </div>
                  )}
                </div>
                <div className="author-fields">
                  <input 
                    type="text" 
                    value={name} 
                    onChange={e => setName(e.target.value)} 
                    placeholder="Seu Nome"
                    className="author-name-input"
                  />
                  <input 
                    type="text" 
                    value={bio} 
                    onChange={e => setBio(e.target.value)} 
                    placeholder="Sua Bio"
                    className="author-bio-input"
                  />
                  <label className="author-verified-toggle">
                    <input 
                      type="checkbox" 
                      checked={verified} 
                      onChange={e => setVerified(e.target.checked)} 
                    />
                    <span className="checkmark-label">Verificado</span>
                  </label>
                </div>
              </div>

              <div className="panel-section">
                <div className="section-title">
                  <Users size={14} />
                  <span>Sala Realtime</span>
                </div>
                <div className="room-setup">
                  <input 
                    type="text" 
                    placeholder="Nome da Sala (ex: lancamento-maio)" 
                    value={room} 
                    onChange={e => setRoom(e.target.value)} 
                    className="input-field room-input"
                  />
                  {room && (
                    <div className={`connection-badge ${isConnected ? 'connected' : 'connecting'}`}>
                      <div className="badge-dot"></div>
                      <span>{isConnected ? 'Conectado à sala' : 'Conectando...'}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="panel-section flex-expand">
                <div className="section-title">
                  <Type size={14} />
                  <span>Roteiro com Tags</span>
                </div>
                <div className="block-helper-bar">
                  <span className="helper-label">Tags:</span>
                  <div className="helper-tags">
                    <button onClick={() => insertTag('hero')} title="Capa do post">Hero</button>
                    <button onClick={() => insertTag('quote')} title="Citação">Quote</button>
                    <button onClick={() => insertTag('stat')} title="Estatística">Stat</button>
                    <button onClick={() => insertTag('vs')} title="Comparação">VS</button>
                    <button onClick={() => insertTag('checklist')} title="Checklist">Checklist</button>
                    <button onClick={() => insertTag('timeline')} title="Cronograma">Timeline</button>
                    <button onClick={() => insertTag('cta')} title="CTA Final">CTA</button>
                  </div>
                </div>
                <textarea 
                  id="script-editor"
                  value={script} 
                  onChange={handleScriptChange} 
                  placeholder="Escreva seu roteiro aqui. Use '---' para separar as lâminas."
                  className="editor-textarea"
                />
              </div>
            </div>
          )}

          {activeTab === 'visual' && (
            <div className="tab-pane active animate-fade-in">
              <div className="panel-section">
                <div className="section-title">
                  <Layers size={14} />
                  <span>Estilos Globais (Style Engine)</span>
                </div>
                <div className="design-modes-grid">
                  {DESIGN_MODES.map(mode => (
                    <button 
                      key={mode.id}
                      className={`design-mode-card ${designMode === mode.id ? 'active' : ''}`}
                      onClick={() => setDesignMode(mode.id)}
                    >
                      <div className="mode-card-header">
                        <span className="mode-name">{mode.name}</span>
                        {designMode === mode.id && <div className="active-dot" style={{ backgroundColor: customAccent }} />}
                      </div>
                      <span className="mode-desc">{mode.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="panel-section">
                <div className="section-title">
                  <Settings size={14} />
                  <span>Configurações Estéticas</span>
                </div>
                <div className="control-row">
                  <label>Proporção</label>
                  <div className="aspect-ratio-selector">
                    {ASPECT_RATIOS.map(ratio => (
                      <button
                        key={ratio.id}
                        className={`ratio-btn ${aspectRatio === ratio.id ? 'active' : ''}`}
                        onClick={() => setAspectRatio(ratio.id)}
                      >
                        {ratio.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="control-row">
                  <label>Cor de Destaque</label>
                  <div className="color-picker-wrapper">
                    <input 
                      type="color" 
                      value={customAccent} 
                      onChange={e => setCustomAccent(e.target.value)} 
                      className="color-picker-input"
                    />
                    <input 
                      type="text" 
                      value={customAccent} 
                      onChange={e => setCustomAccent(e.target.value)} 
                      className="input-field color-text-input"
                    />
                  </div>
                </div>
              </div>

              {/* Informative DNA box */}
              <div className="dna-info-box">
                <div className="dna-title">
                  <Info size={14} />
                  <span>Design DNA Ativo</span>
                </div>
                <div className="dna-metrics">
                  <div className="dna-metric-row">
                    <span>Espaçamento Máx:</span>
                    <span>{DESIGN_DNA[designMode]?.maxSpacing}</span>
                  </div>
                  <div className="dna-metric-row">
                    <span>Densidade de Texto:</span>
                    <span>{DESIGN_DNA[designMode]?.density}</span>
                  </div>
                  <div className="dna-metric-row">
                    <span>Rotação Máxima:</span>
                    <span>{DESIGN_DNA[designMode]?.maxRotation}°</span>
                  </div>
                  <div className="dna-metric-row">
                    <span>Bordas:</span>
                    <span className="text-truncate">{DESIGN_DNA[designMode]?.borderStyle}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Coluna Central: Canvas Visual */}
      <div className="center-canvas">
        <div className="canvas-header">
          <div className="canvas-title-info">
            <Layout size={14} className="icon-pulse" />
            <span>Procedural Composition Engine Ativo</span>
          </div>
          <div className="canvas-status">
            <span>{parsedSlides.length} slides</span>
          </div>
        </div>

        <div className="canvas-viewport">
          <DndContext 
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <SortableContext 
              items={slides.map((_, i) => String(i))}
              strategy={verticalListSortingStrategy}
            >
              <div className="slides-grid-wrapper">
                {parsedSlides.map((blocks, i) => {
                  const currentLayout = detectedLayouts[i] || 'storytelling';
                  const slideDNA = slideDNAs[i] || buildSlideDNA(i, currentLayout, 1, [], slides.length);
                  const pConfig = getSlideProceduralConfig(i, slides[i] || '', currentLayout, slideDNA);

                  // Mutation classes (Component 5)
                  const mutationClasses = (slideDNA.mutations || []).map(m => `mutation-${m}`).join(' ');

                  // Inject procedural styles into the card
                  const cardStyles = {
                    width: `${dimensions.width}px`, 
                    height: `${dimensions.height}px`,
                    '--slide-rotation': `${pConfig.rotation.toFixed(2)}deg`,
                    '--slide-padding-offset': `${pConfig.paddingOffset}px`,
                    '--slide-shift-x': `${pConfig.shiftX}px`,
                    '--slide-shift-y': `${pConfig.shiftY}px`,
                    '--theme-accent': customAccent,
                    borderColor: pConfig.dna.borderStyle.includes('rgba') ? pConfig.dna.borderStyle : undefined,
                    boxShadow: pConfig.dna.shadowStyle !== 'none' ? pConfig.dna.shadowStyle : undefined,
                    '--slide-density': slideDNA.density === 'high' ? '1.2' : slideDNA.density === 'low' ? '0.8' : '1.0',
                    '--slide-intensity': slideDNA.emotionalIntensity.toFixed(2),
                  };

                  return (
                    <SortableSlide key={String(i)} id={String(i)}>
                      <div className="slide-card-container animate-slide-up" style={{ animationDelay: `${i * 40}ms` }}>
                        <div className="slide-card-top-label">
                          <span>Lâmina {i + 1}</span>
                          <span className="badge-layout-auto">Auto-Layout: {currentLayout} · v{slideDNA.variant} · {slideDNA.rhythmPosition}</span>
                        </div>
                        
                        <div 
                          className={`post-card theme-${designMode} layout-${currentLayout} variant-v${slideDNA.variant} ${mutationClasses}`}
                          data-mutation={slideDNA.mutations?.join(' ')}
                          data-slide-dna={JSON.stringify({
                            archetype: currentLayout,
                            variant: slideDNA.variant,
                            mutations: slideDNA.mutations,
                            density: slideDNA.density,
                            rhythmPosition: slideDNA.rhythmPosition,
                            emotionalIntensity: slideDNA.emotionalIntensity
                          })}
                          ref={el => (slidesRef.current[i] = el)}
                          style={cardStyles}
                        >
                          <div className="card-design-grid"></div>

                          {/* Header do Post */}
                          {currentLayout !== 'hero-center' && (
                            <div className="post-header-branding">
                              <div className="post-author-block">
                                <img src={avatarUrl} className="post-avatar-img" alt="Avatar" />
                                <div className="post-author-meta">
                                  <div className="post-author-name">
                                    <span>{name}</span>
                                    {verified && <BadgeCheck fill="#1d9bf0" color="white" width={14} height={14} />}
                                  </div>
                                  {/* Auto-hide bio if empty */}
                                  {bio && <span className="post-author-bio">{bio}</span>}
                                </div>
                              </div>
                              <div className="post-slide-counter">{i + 1}/{parsedSlides.length}</div>
                            </div>
                          )}

                          {/* Conteúdo Dinâmico */}
                          <div 
                            className="post-card-content" 
                            style={{ fontSize: calculateFontSize(blocks, currentLayout) }}
                          >
                            {blocks.map((block, blockIdx) => (
                              <div key={blockIdx} className="block-renderer-wrapper">
                                {renderBlock(block, i, blockIdx, slideDNA.variant, currentLayout)}
                              </div>
                            ))}
                          </div>

                          {/* Linha de Progresso */}
                          <div className="card-visual-footer">
                            <div className="progress-bar-track">
                              <div 
                                className="progress-bar-fill" 
                                style={{ 
                                  width: `${((i + 1) / parsedSlides.length) * 100}%`,
                                  backgroundColor: customAccent 
                                }}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Painel Flutuante do Card: Controle de Direção de Arte e Variantes */}
                        <div className="slide-procedural-toolbar">
                          <div className="toolbar-section">
                            <Layout size={12} className="tool-icon" />
                            <select 
                              value={currentLayout} 
                              onChange={(e) => changeLayoutOverride(i, e.target.value)}
                              className="toolbar-select"
                              title="Sobrescrever estrutura deste slide"
                            >
                              {LAYOUT_ARCHETYPES.map(arch => (
                                <option key={arch.id} value={arch.id}>{arch.name}</option>
                              ))}
                            </select>
                          </div>

                          <div className="toolbar-divider"></div>

                          <button 
                            onClick={() => cycleVariant(i, slideDNA.variant)} 
                            className="toolbar-btn"
                            title="Ciclar micro-variação (v1 - v5)"
                          >
                            <RefreshCw size={12} />
                            <span>Variante v{slideDNA.variant}</span>
                          </button>

                          <button 
                            onClick={() => shuffleChaosSeed(i)} 
                            className="toolbar-btn btn-chaos"
                            title="Mutar Controlled Chaos (offsets aleatórios determinísticos)"
                          >
                            <Dices size={12} />
                            <span>Caos</span>
                          </button>
                        </div>
                      </div>
                    </SortableSlide>
                  );
                })}
              </div>
            </SortableContext>
            <DragOverlay>
              {activeDragId ? (
                <div className="slide-drag-overlay">
                  <span>Movendo slide {parseInt(activeDragId) + 1}...</span>
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        </div>
      </div>

      {/* Coluna Direita: Exportação */}
      <div className="right-panel">
        <div className="panel-header">
          <div className="header-icon-box">
            <Download size={16} />
          </div>
          <span>Direção de Arte Otimizada</span>
        </div>

        <div className="export-actions-list">
          <div className="export-info-card">
            <span className="export-meta-title">Engine: Procedural Art Direction</span>
            <span className="export-meta-desc">{LAYOUT_ARCHETYPES.length} arquetipos × 5 variantes × {DESIGN_DNA[designMode]?.density} densidade · Mutações ativas: {slideDNAs.reduce((acc, dna) => acc + (dna.mutations?.length || 0), 0)}</span>
          </div>

          <button 
            className="export-btn btn-png" 
            onClick={() => handleExport('png')}
            disabled={isExporting || parsedSlides.length === 0}
          >
            {isExporting ? <RefreshCw className="animate-spin" size={16} /> : <FileText size={16} />}
            <span>Baixar ZIP de PNGs</span>
            <ChevronRight size={14} className="arrow-right" />
          </button>

          <button 
            className="export-btn btn-webp" 
            onClick={() => handleExport('webp')}
            disabled={isExporting || parsedSlides.length === 0}
          >
            {isExporting ? <RefreshCw className="animate-spin" size={16} /> : <ImageIcon size={16} />}
            <span>Baixar ZIP de WebPs</span>
            <ChevronRight size={14} className="arrow-right" />
          </button>

          <button 
            className="export-btn btn-pdf" 
            onClick={() => handleExport('pdf')}
            disabled={isExporting || parsedSlides.length === 0}
          >
            {isExporting ? <RefreshCw className="animate-spin" size={16} /> : <FileText size={16} />}
            <span>Exportar Carrossel (PDF)</span>
            <ChevronRight size={14} className="arrow-right" />
          </button>
        </div>

        {/* Guia de tags */}
        <div className="quick-docs-card">
          <div className="docs-title">
            <Sparkles size={14} className="spark" />
            <span>Guia de Tags do Roteiro</span>
          </div>
          <p className="docs-intro">Adicione tags no início do parágrafo para induzir layouts procedurais específicos:</p>
          <div className="docs-list">
            <div className="docs-item">
              <span className="doc-tag">[hero]</span>
              <span className="doc-desc">Lâmina de capa de impacto.</span>
            </div>
            <div className="docs-item">
              <span className="doc-tag">[quote]</span>
              <span className="doc-desc">Estrutura de citação.</span>
            </div>
            <div className="docs-item">
              <span className="doc-tag">[stat]</span>
              <span className="doc-desc">Formato estatística em destaque.</span>
            </div>
            <div className="docs-item">
              <span className="doc-tag">[vs]</span>
              <span className="doc-desc">Dividido em duas colunas.</span>
            </div>
            <div className="docs-item">
              <span className="doc-tag">[checklist]</span>
              <span className="doc-desc">Lista formatada Bento Box.</span>
            </div>
            <div className="docs-item">
              <span className="doc-tag">[timeline]</span>
              <span className="doc-desc">Etapas conectadas numeradas.</span>
            </div>
            <div className="docs-item">
              <span className="doc-tag">[cta]</span>
              <span className="doc-desc">Slide de fechamento de chamada.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;