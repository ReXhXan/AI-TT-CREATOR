import { useState } from 'react';
import { useTimetable } from '../context/TimetableContext';
import type { Timetable, ClassSession } from '../lib/ga/types';
import clsx from 'clsx';
import { User, Users } from 'lucide-react';

interface TimetableGridProps {
    schedule: Timetable;
    sessions: ClassSession[];
}

export function TimetableGrid({ schedule, sessions }: TimetableGridProps) {
    const { teachers, sections, subjects, rooms, timeSlots } = useTimetable();

    const [viewMode, setViewMode] = useState<'section' | 'teacher'>('section');
    const [selectedEntityId, setSelectedEntityId] = useState<string>('');

    // Get unique days from timeSlots (or hardcode standard week)
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    // Sort time slots by start time
    const sortedTimeSlots = [...timeSlots].sort((a, b) => a.startTime.localeCompare(b.startTime));

    // Helpers to get data
    const getSubjectName = (subId: string) => subjects.find(s => s.id === subId)?.name || 'Unknown Subject';
    const getRoomName = (roomId: string) => rooms.find(r => r.id === roomId)?.name || 'Unknown Room';
    const getTeacherName = (tId: string) => teachers.find(t => t.id === tId)?.name || 'Unknown Teacher';
    const getSectionName = (sId: string) => sections.find(s => s.id === sId)?.name || 'Unknown Section';

    // Helper to find class in a slot for the selected entity
    const getClassInSlot = (timeSlotId: string) => {
        if (!selectedEntityId) return null;

        return schedule.schedule.find(gene => {
            // 1. Must match time slot
            if (gene.timeSlotId !== timeSlotId) return false;

            // 2. Must match selected entity
            const session = sessions.find(s => s.id === gene.classId);
            if (!session) return false;

            if (viewMode === 'section') {
                return session.sectionId === selectedEntityId;
            } else {
                return session.teacherId === selectedEntityId;
            }
        });
    };

    return (
        <div className="flex flex-col h-full bg-background">
            <div className="p-4 border-b flex gap-4 items-center bg-muted/10">
                <div className="flex items-center gap-2 bg-background p-1 rounded-md border">
                    <button
                        onClick={() => { setViewMode('section'); setSelectedEntityId(''); }}
                        className={clsx(
                            "px-3 py-1.5 rounded text-sm font-medium flex items-center gap-2 transition-colors",
                            viewMode === 'section' ? "bg-primary text-primary-foreground" : "hover:bg-muted"
                        )}
                    >
                        <Users className="w-4 h-4" /> By Section
                    </button>
                    <button
                        onClick={() => { setViewMode('teacher'); setSelectedEntityId(''); }}
                        className={clsx(
                            "px-3 py-1.5 rounded text-sm font-medium flex items-center gap-2 transition-colors",
                            viewMode === 'teacher' ? "bg-primary text-primary-foreground" : "hover:bg-muted"
                        )}
                    >
                        <User className="w-4 h-4" /> By Teacher
                    </button>
                </div>

                <select
                    className="flex-1 max-w-xs px-3 py-2 border rounded-md bg-background"
                    value={selectedEntityId}
                    onChange={(e) => setSelectedEntityId(e.target.value)}
                >
                    <option value="">-- Select {viewMode === 'section' ? 'Section' : 'Teacher'} --</option>
                    {viewMode === 'section'
                        ? sections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)
                        : teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)
                    }
                </select>
            </div>

            <div className="flex-1 overflow-auto p-4">
                {selectedEntityId ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                        {days.map(day => {
                            // Get slots for this day
                            const daySlots = sortedTimeSlots.filter(s => s.day === day);
                            if (daySlots.length === 0) return null;

                            return (
                                <div key={day} className="border rounded-md bg-card shadow-sm flex flex-col min-w-[200px]">
                                    <div className="p-3 bg-muted/30 border-b font-semibold text-center uppercase tracking-wide text-xs text-muted-foreground">
                                        {day}
                                    </div>
                                    <div className="flex-1 divide-y divide-border">
                                        {daySlots.map(slot => {
                                            const gene = getClassInSlot(slot.id);
                                            const session = gene ? sessions.find(s => s.id === gene.classId) : null;

                                            return (
                                                <div key={slot.id} className="p-3 text-sm min-h-[80px] flex flex-col">
                                                    <div className="flex justify-between items-start text-xs text-muted-foreground mb-1">
                                                        <span>{slot.startTime} - {slot.endTime}</span>
                                                    </div>

                                                    {gene && session ? (
                                                        <div className="flex-1 bg-primary/10 rounded p-2 border border-primary/20">
                                                            <div className="font-semibold text-primary">{getSubjectName(session.subjectId)}</div>
                                                            <div className="text-xs mt-1 flex gap-1 items-center">
                                                                <span className="opacity-70">Room:</span>
                                                                <span className="font-medium">{getRoomName(gene.roomId)}</span>
                                                            </div>
                                                            <div className="text-xs flex gap-1 items-center">
                                                                {viewMode === 'section' ? (
                                                                    <>
                                                                        <span className="opacity-70">Teacher:</span>
                                                                        <span className="font-medium">{getTeacherName(session.teacherId)}</span>
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <span className="opacity-70">Class:</span>
                                                                        <span className="font-medium">{getSectionName(session.sectionId)}</span>
                                                                    </>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="flex-1 flex items-center justify-center text-muted-foreground/30 text-xs italic">
                                                            Free
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
                        <p>Select a {viewMode} to view their timetable.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
