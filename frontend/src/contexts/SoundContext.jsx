import { createContext, useContext, useRef, useEffect, useCallback } from 'react';

const SoundContext = createContext();

export const useSound = () => {
    const context = useContext(SoundContext);
    if (!context) {
        throw new Error('useSound must be used within a SoundProvider');
    }
    return context;
};

export const SoundProvider = ({ children }) => {
    const audioContextRef = useRef(null);
    const isMuted = useRef(false);

    const initAudioContext = useCallback(() => {
        if (!audioContextRef.current) {
            console.log('Audio: Initializing AudioContext');
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            audioContextRef.current = new AudioContextClass();
        }

        if (audioContextRef.current.state === 'suspended') {
            console.log('Audio: Resuming suspended context');
            audioContextRef.current.resume();
        }
    }, []);

    // Helper to create a gain node for envelope
    const createGainNode = (ctx, startTime, duration, maxVol = 0.5) => {
        const gainNode = ctx.createGain();
        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(maxVol, startTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
        return gainNode;
    };

    const playSimpleClick = useCallback(() => {
        if (isMuted.current) return;
        initAudioContext();
        const ctx = audioContextRef.current;
        if (!ctx) return;
        const t = ctx.currentTime;
        console.log('Audio: Playing Simple Click');

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        // Short simple sine pluck for a clean UI click
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, t);
        osc.frequency.exponentialRampToValueAtTime(400, t + 0.1);

        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.5, t + 0.01); // Increased volume to 0.5
        gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(t);
        osc.stop(t + 0.1);
    }, [initAudioContext]);

    const playXPGain = useCallback(() => {
        if (isMuted.current) return;
        initAudioContext();
        const ctx = audioContextRef.current;
        if (!ctx) return;
        const t = ctx.currentTime;
        console.log('Audio: Playing XP Gain');

        // Satisfying "Coin" / "Success" sound
        // Fast rising arpeggio
        const frequencies = [880, 1108, 1318, 1760]; // A5, C#6, E6, A6
        frequencies.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const start = t + (i * 0.04);

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, start);

            gain.gain.setValueAtTime(0, start);
            gain.gain.linearRampToValueAtTime(0.3, start + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.3);

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + 0.3);
        });
    }, [initAudioContext]);

    const playLevelUp = useCallback(() => {
        if (isMuted.current) return;
        initAudioContext();
        const ctx = audioContextRef.current;
        if (!ctx) return;
        const t = ctx.currentTime;
        console.log('Audio: Playing Level Up');

        // C Major 7 Arpeggio: C4, E4, G4, B4, C5
        const notes = [261.63, 329.63, 392.00, 493.88, 523.25];
        const stagger = 0.1;

        notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const noteStart = t + (i * stagger);

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, noteStart);

            // Envelope
            gain.gain.setValueAtTime(0, noteStart);
            gain.gain.linearRampToValueAtTime(0.3, noteStart + 0.05); // Slightly lower vol for chord to avoid clipping
            gain.gain.exponentialRampToValueAtTime(0.001, noteStart + 1.5);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start(noteStart);
            osc.stop(noteStart + 2.0);
        });
    }, [initAudioContext]);

    const playScanSound = useCallback(() => {
        if (isMuted.current) return;
        initAudioContext();
        const ctx = audioContextRef.current;
        if (!ctx) return;
        const t = ctx.currentTime;
        console.log('Audio: Playing Scan Beep');

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        // High pitch "beep" like a barcode scanner
        osc.type = 'square';
        osc.frequency.setValueAtTime(1200, t);
        osc.frequency.exponentialRampToValueAtTime(800, t + 0.1);

        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.1, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(t);
        osc.stop(t + 0.15);
    }, [initAudioContext]);

    // Resume audio context on first user interaction AND play click sound for buttons
    useEffect(() => {
        const handleInteraction = (e) => {
            initAudioContext();

            // Check if the click target is a button or inside a button
            if (e.target) {
                const button = e.target.closest('button') || e.target.closest('[role="button"]');

                // Play sound if valid button found
                if (button) {
                    playSimpleClick();
                }
            }
        };

        window.addEventListener('click', handleInteraction);
        window.addEventListener('keydown', initAudioContext, { once: true });
        window.addEventListener('touchstart', initAudioContext, { once: true });

        return () => {
            window.removeEventListener('click', handleInteraction);
            window.removeEventListener('keydown', initAudioContext);
            window.removeEventListener('touchstart', initAudioContext);
        };
    }, [initAudioContext, playSimpleClick]);

    const resumeAudio = () => {
        initAudioContext();
    };

    return (
        <SoundContext.Provider value={{ playSimpleClick, playXPGain, playLevelUp, playScanSound, resumeAudio }}>
            {children}
        </SoundContext.Provider>
    );
};
