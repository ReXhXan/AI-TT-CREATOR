import { useState, useEffect } from 'react';
import { useTimetable } from '../context/TimetableContext';
import { User, BookOpen, MapPin, Users, Clock, Plus, Trash2, Sparkles } from 'lucide-react';
import clsx from 'clsx';

type Tab = 'faculty' | 'rooms' | 'sections' | 'timeslots';

export function InputSection() {
    const [activeTab, setActiveTab] = useState<Tab>('faculty');
    const {
        teachers, addTeacher, deleteTeacher,
        subjects, addSubject,
        rooms, addRoom,
        sections, addSection,
        timeSlots, addTimeSlot
    } = useTimetable();

    // Unified Input State
    const [teacherName, setTeacherName] = useState('');
    const [subjectName, setSubjectName] = useState('');
    const [subjectHours, setSubjectHours] = useState(3);

    const [roomName, setRoomName] = useState('');
    const [roomCapacity, setRoomCapacity] = useState(30);
    const [sectionName, setSectionName] = useState('');

    // Auto-generate slots on mount if empty
    useEffect(() => {
        if (timeSlots.length === 0) {
            generateFixedSlots();
        }
    }, []);

    const generateFixedSlots = () => {
        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const slots = [
            { start: '09:30', end: '10:30' },
            { start: '10:30', end: '11:30' },
            { start: '11:30', end: '12:30' },
            // Break 12:30 - 01:30
            { start: '13:30', end: '14:30' },
            { start: '14:30', end: '15:30' },
            { start: '15:30', end: '16:30' },
            { start: '16:30', end: '17:30' },
        ];

        days.forEach(day => {
            slots.forEach(time => {
                // Simple check to avoid duplicates based on content
                const exists = timeSlots.some(t => t.day === day && t.startTime === time.start && t.endTime === time.end);
                if (!exists) {
                    addTimeSlot({
                        id: crypto.randomUUID(),
                        day,
                        startTime: time.start,
                        endTime: time.end
                    });
                }
            });
        });
    };

    const handleAddFaculty = () => {
        if (!teacherName || !subjectName) return;

        // 1. Create Subject
        const newSubjectId = crypto.randomUUID();
        addSubject({
            id: newSubjectId,
            name: subjectName,
            weeklyHours: Number(subjectHours)
        });

        // 2. Create Teacher and link subject
        addTeacher({
            id: crypto.randomUUID(),
            name: teacherName,
            subjectIds: [newSubjectId]
        });

        setTeacherName('');
        setSubjectName('');
        // Keep hours as is or reset? Resetting to default seems safer.
        setSubjectHours(3);
    };

    const handleAddRoom = () => {
        if (!roomName) return;
        addRoom({ id: crypto.randomUUID(), name: roomName, capacity: Number(roomCapacity) });
        setRoomName('');
        setRoomCapacity(30);
    };

    const handleAddSection = () => {
        if (!sectionName) return;
        addSection({ id: crypto.randomUUID(), name: sectionName, subjectIds: [] });
        setSectionName('');
    };

    const tabs = [
        { id: 'faculty', label: 'Faculty & Subjects', icon: User },
        { id: 'rooms', label: 'Rooms', icon: MapPin },
        { id: 'sections', label: 'Sections', icon: Users },
        { id: 'timeslots', label: 'Time Slots', icon: Clock },
    ] as const;

    return (
        <div className="bg-card border border-border rounded-lg shadow-sm flex flex-col h-[600px]">
            <div className="flex border-b border-border bg-muted/5">
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={clsx(
                                "flex items-center gap-2 px-6 py-4 text-sm font-medium transition-colors hover:bg-accent/50 focus:outline-none",
                                activeTab === tab.id
                                    ? "border-b-2 border-primary text-primary bg-accent/10"
                                    : "text-muted-foreground"
                            )}
                        >
                            <Icon className="w-4 h-4" />
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            <div className="p-6 flex-1 overflow-auto">
                {/* Faculty & Subjects Panel */}
                {activeTab === 'faculty' && (
                    <div className="space-y-6">
                        <div className="bg-muted/10 p-4 rounded-lg border border-border/50">
                            <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
                                <Sparkles className="w-4 h-4 text-primary" />
                                Quick Add
                            </h3>
                            <div className="flex gap-2 items-end">
                                <div className="flex-1">
                                    <label className="text-xs text-muted-foreground ml-1 mb-1 block">Teacher Name</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. John Doe"
                                        className="w-full px-3 py-2 border rounded-md bg-background focus:ring-1 focus:ring-primary"
                                        value={teacherName}
                                        onChange={(e) => setTeacherName(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleAddFaculty()}
                                    />
                                </div>
                                <div className="flex-1">
                                    <label className="text-xs text-muted-foreground ml-1 mb-1 block">Subject</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Mathematics"
                                        className="w-full px-3 py-2 border rounded-md bg-background focus:ring-1 focus:ring-primary"
                                        value={subjectName}
                                        onChange={(e) => setSubjectName(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleAddFaculty()}
                                    />
                                </div>
                                <div className="w-24">
                                    <label className="text-xs text-muted-foreground ml-1 mb-1 block">Hours/Week</label>
                                    <input
                                        type="number"
                                        className="w-full px-3 py-2 border rounded-md bg-background focus:ring-1 focus:ring-primary"
                                        value={subjectHours}
                                        onChange={(e) => setSubjectHours(Number(e.target.value))}
                                        onKeyDown={(e) => e.key === 'Enter' && handleAddFaculty()}
                                    />
                                </div>
                                <button
                                    onClick={handleAddFaculty}
                                    className="bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 flex items-center gap-2 mb-[1px]"
                                >
                                    <Plus className="w-4 h-4" /> Add
                                </button>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Faculty List</h3>
                            <div className="grid grid-cols-1 gap-2">
                                {teachers.map(t => {
                                    // Find primary subject (simplified view)
                                    const subjectName = t.subjectIds.length > 0
                                        ? subjects.find(s => s.id === t.subjectIds[0])?.name
                                        : 'No Subject';

                                    return (
                                        <div key={t.id} className="flex justify-between items-center p-3 border rounded-md bg-card hover:bg-muted/5 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                                                    {t.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <span className="font-medium block">{t.name}</span>
                                                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                                                        <BookOpen className="w-3 h-3" /> {subjectName}
                                                    </span>
                                                </div>
                                            </div>
                                            <button onClick={() => deleteTeacher(t.id)} className="text-destructive hover:bg-destructive/10 p-2 rounded transition-colors">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    );
                                })}
                                {teachers.length === 0 && <p className="text-center text-muted-foreground py-8 italic">No faculty added yet. Start typing above!</p>}
                            </div>
                        </div>
                    </div>
                )}

                {/* Rooms Panel */}
                {activeTab === 'rooms' && (
                    <div className="space-y-6">
                        <div className="flex gap-2 items-end">
                            <div className="flex-1">
                                <label className="text-xs text-muted-foreground ml-1 mb-1 block">Room Name</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Lab 1"
                                    className="w-full px-3 py-2 border rounded-md bg-background focus:ring-1 focus:ring-primary"
                                    value={roomName}
                                    onChange={(e) => setRoomName(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleAddRoom()}
                                />
                            </div>
                            <div className="w-32">
                                <label className="text-xs text-muted-foreground ml-1 mb-1 block">Capacity</label>
                                <input
                                    type="number"
                                    placeholder="30"
                                    className="w-full px-3 py-2 border rounded-md bg-background focus:ring-1 focus:ring-primary"
                                    value={roomCapacity}
                                    onChange={(e) => setRoomCapacity(Number(e.target.value))}
                                    onKeyDown={(e) => e.key === 'Enter' && handleAddRoom()}
                                />
                            </div>
                            <button
                                onClick={handleAddRoom}
                                className="bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 flex items-center gap-2 mb-[1px]"
                            >
                                <Plus className="w-4 h-4" /> Add
                            </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {rooms.map(r => (
                                <div key={r.id} className="flex justify-between items-center p-3 border rounded-md bg-card">
                                    <div>
                                        <span className="font-medium block">{r.name}</span>
                                        <span className="text-xs text-muted-foreground">Capacity: {r.capacity}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Sections Panel */}
                {activeTab === 'sections' && (
                    <div className="space-y-6">
                        <div className="flex gap-2 items-end">
                            <div className="flex-1">
                                <label className="text-xs text-muted-foreground ml-1 mb-1 block">Section / Class Name</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Class 10-A"
                                    className="w-full px-3 py-2 border rounded-md bg-background focus:ring-1 focus:ring-primary"
                                    value={sectionName}
                                    onChange={(e) => setSectionName(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleAddSection()}
                                />
                            </div>
                            <button
                                onClick={handleAddSection}
                                className="bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 flex items-center gap-2 mb-[1px]"
                            >
                                <Plus className="w-4 h-4" /> Add
                            </button>
                        </div>
                        <div className="grid grid-cols-1 gap-2">
                            {sections.map(s => (
                                <div key={s.id} className="flex justify-between items-center p-3 border rounded-md bg-card">
                                    <span className="font-medium">{s.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* TimeSlots Panel (Read Only / Config) */}
                {activeTab === 'timeslots' && (
                    <div className="space-y-6">
                        <div className="bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-900/50 p-4 rounded-lg">
                            <h3 className="font-semibold text-yellow-800 dark:text-yellow-500 mb-1">Fixed Schedule Mode</h3>
                            <p className="text-sm text-yellow-700 dark:text-yellow-600">
                                Time slots are automatically configured to <strong>9:30 AM - 5:30 PM</strong> (Mon-Sat)
                                with a break from 12:30 PM to 1:30 PM.
                            </p>
                        </div>

                        <div className="flex items-center justify-between">
                            <h3 className="font-medium text-sm">Active Time Slots ({timeSlots.length})</h3>
                            <button
                                onClick={generateFixedSlots}
                                className="text-xs text-primary hover:underline"
                            >
                                Reset to Defaults
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[400px] overflow-auto">
                            {timeSlots.map((s, i) => (
                                <div key={i} className="flex justify-between items-center p-2 px-3 border rounded-md bg-muted/20 text-sm">
                                    <span className="font-medium text-muted-foreground w-20">{s.day.substring(0, 3)}</span>
                                    <span>{s.startTime} - {s.endTime}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
