import { useState } from 'react';
import { InputSection } from './InputSection';
import { AllocationSection } from './AllocationSection';
import { GeneratorSection } from './GeneratorSection';
import { Settings, BookOpen, Calendar } from 'lucide-react';
import clsx from 'clsx';

export function Dashboard() {
    const [activeTab, setActiveTab] = useState<'setup' | 'allocation' | 'generate'>('setup');

    const tabs = [
        { id: 'setup', label: 'Setup Data', icon: Settings },
        { id: 'allocation', label: 'Course Allocation', icon: BookOpen },
        { id: 'generate', label: 'Generate Timetable', icon: Calendar },
    ] as const;

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="flex flex-col md:flex-row gap-8">
                {/* Sidebar Navigation */}
                <div className="w-full md:w-64 flex flex-col gap-2">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={clsx(
                                    "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all text-left",
                                    activeTab === tab.id
                                        ? "bg-primary text-primary-foreground shadow-sm"
                                        : "hover:bg-muted text-muted-foreground"
                                )}
                            >
                                <Icon className="w-5 h-5" />
                                {tab.label}
                            </button>
                        );
                    })}

                    <div className="mt-8 p-4 bg-muted/20 rounded-lg text-xs text-muted-foreground">
                        <h4 className="font-medium text-foreground mb-2">Instructions</h4>
                        <ol className="list-decimal list-inside space-y-1">
                            <li>Add Teachers, Subjects, Rooms, Sections, and Time Slots in <strong>Setup</strong>.</li>
                            <li>Assign Subjects to Sections and Teachers in <strong>Allocation</strong>.</li>
                            <li>Go to <strong>Generate</strong> to create the schedule.</li>
                        </ol>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 min-h-[600px]">
                    {activeTab === 'setup' && <InputSection />}
                    {activeTab === 'allocation' && <AllocationSection />}
                    {activeTab === 'generate' && <GeneratorSection />}
                </div>
            </div>
        </div>
    );
}
