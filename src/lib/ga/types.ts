export interface TimeSlot {
    id: string;
    day: string; // e.g., "Monday"
    startTime: string; // e.g., "09:00"
    endTime: string; // e.g., "10:00"
}

export interface Room {
    id: string;
    name: string;
    capacity: number;
}

export interface Teacher {
    id: string;
    name: string;
    subjectIds: string[]; // Subjects they can teach
}

export interface Subject {
    id: string;
    name: string;
    weeklyHours: number; // How many slots needed per week
}

export interface Section {
    id: string;
    name: string; // e.g., "Class 10-A"
    subjectIds: string[]; // Subjects this section takes
}

// A specific class instance to be scheduled
export interface ClassSession {
    id: string;
    subjectId: string;
    sectionId: string;
    teacherId: string; // Assigned teacher
    duration: number; // Usually 1 slot
}

// The Gene: A single scheduled class
export interface ScheduledClass {
    classId: string;
    roomId: string; // Assigned room
    timeSlotId: string; // Assigned time slot
}

// The Chromosome: A complete timetable
export interface Timetable {
    schedule: ScheduledClass[];
    fitness: number;
}
