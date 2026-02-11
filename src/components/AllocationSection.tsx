import { useState } from 'react';
import { useTimetable } from '../context/TimetableContext';
import { Plus, Trash2, Link } from 'lucide-react';

export function AllocationSection() {
    const {
        sections, subjects, teachers, allocations,
        addAllocation, removeAllocation
    } = useTimetable();

    const [selectedSectionId, setSelectedSectionId] = useState<string>('');
    const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
    const [selectedTeacherId, setSelectedTeacherId] = useState<string>('');

    const currentSectionAllocations = allocations.filter(a => a.sectionId === selectedSectionId);

    const handleAddAllocation = () => {
        if (!selectedSectionId || !selectedSubjectId || !selectedTeacherId) return;

        // Check if duplicate
        const exists = currentSectionAllocations.some(
            a => a.subjectId === selectedSubjectId
        );
        if (exists) {
            alert('This subject is already allocated for this section.');
            return;
        }

        addAllocation({
            id: crypto.randomUUID(),
            sectionId: selectedSectionId,
            subjectId: selectedSubjectId,
            teacherId: selectedTeacherId
        });

        // Reset selections
        setSelectedSubjectId('');
        setSelectedTeacherId('');
    };

    return (
        <div className="bg-card border border-border rounded-lg shadow-sm flex flex-col h-[600px]">
            <div className="p-4 border-b border-border bg-muted/10">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                    <Link className="w-5 h-5" /> Course Allocation
                </h2>
                <p className="text-sm text-muted-foreground">Assign subjects and teachers to sections.</p>
            </div>

            <div className="p-6 flex-1 overflow-auto space-y-6">
                {/* Section Selector */}
                <div>
                    <label className="block text-sm font-medium mb-1">Select Section</label>
                    <select
                        className="w-full px-3 py-2 border rounded-md bg-background"
                        value={selectedSectionId}
                        onChange={(e) => setSelectedSectionId(e.target.value)}
                    >
                        <option value="">-- Choose Section --</option>
                        {sections.map(s => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                    </select>
                </div>

                {selectedSectionId && (
                    <div className="space-y-4">
                        <div className="flex gap-2 items-end">
                            <div className="flex-1">
                                <label className="block text-sm font-medium mb-1">Subject</label>
                                <select
                                    className="w-full px-3 py-2 border rounded-md bg-background"
                                    value={selectedSubjectId}
                                    onChange={(e) => setSelectedSubjectId(e.target.value)}
                                >
                                    <option value="">-- Choose Subject --</option>
                                    {subjects.map(s => (
                                        <option key={s.id} value={s.id}>{s.name} ({s.weeklyHours}h)</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex-1">
                                <label className="block text-sm font-medium mb-1">Teacher</label>
                                <select
                                    className="w-full px-3 py-2 border rounded-md bg-background"
                                    value={selectedTeacherId}
                                    onChange={(e) => setSelectedTeacherId(e.target.value)}
                                >
                                    <option value="">-- Choose Teacher --</option>
                                    {teachers.map(t => (
                                        <option key={t.id} value={t.id}>{t.name}</option>
                                    ))}
                                </select>
                            </div>
                            <button
                                onClick={handleAddAllocation}
                                className="bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 flex items-center gap-2 mb-0.5"
                            >
                                <Plus className="w-4 h-4" /> Assign
                            </button>
                        </div>

                        <div className="space-y-2 mt-4">
                            <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">Assigned Courses</h3>
                            {currentSectionAllocations.length === 0 && (
                                <p className="text-sm text-muted-foreground italic">No courses assigned yet.</p>
                            )}
                            {currentSectionAllocations.map(a => {
                                const subject = subjects.find(s => s.id === a.subjectId);
                                const teacher = teachers.find(t => t.id === a.teacherId);
                                return (
                                    <div key={a.id} className="flex justify-between items-center p-3 border rounded-md bg-muted/20">
                                        <div>
                                            <span className="font-medium block">{subject?.name}</span>
                                            <span className="text-xs text-muted-foreground">Taught by: {teacher?.name}</span>
                                        </div>
                                        <button onClick={() => removeAllocation(a.id)} className="text-destructive hover:bg-destructive/10 p-2 rounded">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {!selectedSectionId && (
                    <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
                        <Link className="w-8 h-8 mb-2 opacity-50" />
                        <p>Please select a section to manage allocations.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
