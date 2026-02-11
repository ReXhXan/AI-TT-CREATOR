import { useState } from 'react';
import { useTimetable } from '../context/TimetableContext';
import { GeneticAlgorithm } from '../lib/ga/GeneticAlgorithm';
import type { ClassSession } from '../lib/ga/types';
import { Play, Calendar } from 'lucide-react';
import { TimetableGrid } from './TimetableGrid';

export function GeneratorSection() {
    const {
        teachers, subjects, rooms, sections, timeSlots, allocations,
        generatedSchedule, generatedClassSessions, setGeneratedSchedule, setGeneratedClassSessions
    } = useTimetable();

    const [isGenerating, setIsGenerating] = useState(false);
    const [progress, setProgress] = useState(0);
    const [bestFitness, setBestFitness] = useState(0);

    const handleGenerate = async () => {
        setIsGenerating(true);
        setProgress(0);
        setBestFitness(0);

        // 1. Prepare Data
        const classSessions: ClassSession[] = [];

        // Convert allocations to sessions
        allocations.forEach(alloc => {
            const subject = subjects.find(s => s.id === alloc.subjectId);
            const count = subject?.weeklyHours || 1;

            for (let i = 0; i < count; i++) {
                classSessions.push({
                    id: crypto.randomUUID(),
                    sectionId: alloc.sectionId,
                    subjectId: alloc.subjectId,
                    teacherId: alloc.teacherId,
                    duration: 1
                });
            }
        });

        if (classSessions.length === 0) {
            alert("No classes to schedule! Please allocate subjects to sections first.");
            setIsGenerating(false);
            return;
        }

        if (rooms.length === 0 || timeSlots.length === 0) {
            alert("Please add Rooms and Time Slots first.");
            setIsGenerating(false);
            return;
        }

        // Save sessions so we can map IDs later
        setGeneratedClassSessions(classSessions);

        // 2. Initialize GA
        const ga = new GeneticAlgorithm(
            classSessions,
            rooms,
            timeSlots,
            teachers,
            sections,
            100 // Population size
        );

        // 3. Run Evolution Loop (Async to not freeze UI)
        let generation = 0;
        const maxGenerations = 200; // Lower for faster demo

        const runLoop = () => {
            ga.evolve();
            const best = ga.getBestSchedule();
            setBestFitness(best.fitness);
            setProgress(Math.round((generation / maxGenerations) * 100));

            generation++;

            // Stop condition: Max generations or perfect score (1000)
            if (generation < maxGenerations && best.fitness < 1000) {
                // Yield to UI every few generations
                if (generation % 5 === 0) {
                    setTimeout(runLoop, 0);
                } else {
                    runLoop();
                }
            } else {
                setIsGenerating(false);
                setGeneratedSchedule(best);
                setProgress(100);
            }
        };

        setTimeout(runLoop, 50);
    };

    return (
        <div className="bg-card border border-border rounded-lg shadow-sm h-full flex flex-col p-6">
            {!generatedSchedule && !isGenerating && (
                <div className="flex flex-col items-center justify-center flex-1">
                    <Calendar className="w-16 h-16 text-muted-foreground mb-4" />
                    <h2 className="text-2xl font-bold mb-2">Timetable Generator</h2>
                    <p className="text-muted-foreground mb-6 text-center max-w-md">
                        Ready to generate conflicts-free timetable using AI?
                        Ensure you have allocated subjects to sections.
                    </p>

                    <button
                        onClick={handleGenerate}
                        className="bg-primary text-primary-foreground px-8 py-3 rounded-lg font-medium text-lg flex items-center gap-2 hover:bg-primary/90 transition-transform active:scale-95"
                    >
                        <Play className="w-5 h-5 fill-current" /> Start Generation
                    </button>
                </div>
            )}

            {isGenerating && (
                <div className="flex flex-col items-center justify-center flex-1 space-y-4">
                    <h3 className="text-xl font-semibold animate-pulse">Generating Schedule...</h3>
                    <div className="w-full max-w-md space-y-2">
                        <div className="flex justify-between text-sm">
                            <span>Progress</span>
                            <span>{progress}%</span>
                        </div>
                        <div className="h-4 bg-secondary rounded-full overflow-hidden">
                            <div
                                className="h-full bg-primary transition-all duration-300"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                        <p className="text-sm text-center text-muted-foreground">Current Fitness: {bestFitness} / 1000</p>
                    </div>
                </div>
            )}

            {generatedSchedule && !isGenerating && generatedClassSessions && (
                <div className="flex flex-col h-full">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold text-green-600">Generation Complete (Fitness: {generatedSchedule.fitness})</h2>
                        <button
                            onClick={handleGenerate}
                            className="bg-secondary text-secondary-foreground px-4 py-2 rounded-md hover:bg-secondary/80 flex items-center gap-2 text-sm"
                        >
                            <Play className="w-3 h-3" /> Regenerate
                        </button>
                    </div>

                    <div className="flex-1 overflow-hidden border rounded-md">
                        <TimetableGrid
                            schedule={generatedSchedule}
                            sessions={generatedClassSessions}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
