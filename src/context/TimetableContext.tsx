import { createContext, useContext, useState, type ReactNode } from 'react';
import type { Teacher, Subject, Room, Section, TimeSlot, Timetable, ClassSession } from '../lib/ga/types';

export interface Allocation {
    id: string;
    sectionId: string;
    subjectId: string;
    teacherId: string;
}

interface TimetableContextType {
    teachers: Teacher[];
    subjects: Subject[];
    rooms: Room[];
    sections: Section[];
    timeSlots: TimeSlot[];
    allocations: Allocation[];
    generatedSchedule: Timetable | null;
    generatedClassSessions: ClassSession[] | null;

    addTeacher: (teacher: Teacher) => void;
    addSubject: (subject: Subject) => void;
    addRoom: (room: Room) => void;
    addSection: (section: Section) => void;
    addTimeSlot: (slot: TimeSlot) => void;
    addAllocation: (allocation: Allocation) => void;
    removeAllocation: (id: string) => void;
    setGeneratedSchedule: (schedule: Timetable) => void;
    setGeneratedClassSessions: (sessions: ClassSession[]) => void;

    updateTeacher: (id: string, teacher: Teacher) => void;
    deleteTeacher: (id: string) => void;
}

const TimetableContext = createContext<TimetableContextType | undefined>(undefined);

export const TimetableProvider = ({ children }: { children: ReactNode }) => {
    const [teachers, setTeachers] = useState<Teacher[]>([]);
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [rooms, setRooms] = useState<Room[]>([]);
    const [sections, setSections] = useState<Section[]>([]);
    const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
    const [allocations, setAllocations] = useState<Allocation[]>([]);
    const [generatedSchedule, setGeneratedSchedule] = useState<Timetable | null>(null);
    const [generatedClassSessions, setGeneratedClassSessions] = useState<ClassSession[] | null>(null);

    const addTeacher = (teacher: Teacher) => setTeachers(prev => [...prev, teacher]);
    const updateTeacher = (id: string, teacher: Teacher) => setTeachers(prev => prev.map(t => t.id === id ? teacher : t));
    const deleteTeacher = (id: string) => setTeachers(prev => prev.filter(t => t.id !== id));

    const addSubject = (subject: Subject) => setSubjects(prev => [...prev, subject]);
    const addRoom = (room: Room) => setRooms(prev => [...prev, room]);
    const addSection = (section: Section) => setSections(prev => [...prev, section]);
    const addTimeSlot = (slot: TimeSlot) => setTimeSlots(prev => [...prev, slot]);

    const addAllocation = (allocation: Allocation) => setAllocations(prev => [...prev, allocation]);
    const removeAllocation = (id: string) => setAllocations(prev => prev.filter(a => a.id !== id));

    return (
        <TimetableContext.Provider value={{
            teachers, subjects, rooms, sections, timeSlots, allocations, generatedSchedule, generatedClassSessions,
            addTeacher, addSubject, addRoom, addSection, addTimeSlot, addAllocation, removeAllocation, setGeneratedSchedule, setGeneratedClassSessions,
            updateTeacher, deleteTeacher
        }}>
            {children}
        </TimetableContext.Provider>
    );
};

export const useTimetable = () => {
    const context = useContext(TimetableContext);
    if (!context) {
        throw new Error('useTimetable must be used within a TimetableProvider');
    }
    return context;
};
