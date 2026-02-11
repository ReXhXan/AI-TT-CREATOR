import type {
    Timetable,
    ScheduledClass,
    ClassSession,
    Room,
    TimeSlot,
    Teacher,
    Section
} from './types';

export class GeneticAlgorithm {
    private population: Timetable[] = [];
    private classSessions: ClassSession[];
    private rooms: Room[];
    private timeSlots: TimeSlot[];
    private teachers: Teacher[];
    private sections: Section[];

    constructor(
        classSessions: ClassSession[],
        rooms: Room[],
        timeSlots: TimeSlot[],
        teachers: Teacher[],
        sections: Section[],
        populationSize: number = 50
    ) {
        this.classSessions = classSessions;
        this.rooms = rooms;
        this.timeSlots = timeSlots;
        this.teachers = teachers;
        this.sections = sections;
        this.initializePopulation(populationSize);
    }

    private initializePopulation(size: number) {
        this.population = [];
        for (let i = 0; i < size; i++) {
            const schedule: ScheduledClass[] = this.classSessions.map((session) => ({
                classId: session.id,
                roomId: this.getRandomRoom().id,
                timeSlotId: this.getRandomTimeSlot().id,
            }));

            this.population.push({
                schedule,
                fitness: this.calculateFitness(schedule),
            });
        }
    }

    private getRandomRoom(): Room {
        return this.rooms[Math.floor(Math.random() * this.rooms.length)];
    }

    private getRandomTimeSlot(): TimeSlot {
        return this.timeSlots[Math.floor(Math.random() * this.timeSlots.length)];
    }

    // Calculate Fitness: Higher is better. Max fitness = 1000 (arbitrary perfect score)
    // Deduct points for conflicts and constraints
    private calculateFitness(schedule: ScheduledClass[]): number {
        let score = 1000;

        // Silence unused warning for now by logging strictly in debug
        // console.debug(this.teachers, this.sections); 

        // Maps to track conflicts
        const teacherTimeMap = new Map<string, string>(); // teacherId-timeSlotId -> count
        const roomTimeMap = new Map<string, string>();    // roomId-timeSlotId -> count
        const sectionTimeMap = new Map<string, string>(); // sectionId-timeSlotId -> count

        for (const gene of schedule) {
            const session = this.classSessions.find(s => s.id === gene.classId);
            if (!session) continue;

            const teacherKey = `${session.teacherId}-${gene.timeSlotId}`;
            const roomKey = `${gene.roomId}-${gene.timeSlotId}`;
            const sectionKey = `${session.sectionId}-${gene.timeSlotId}`;

            // 1. Teacher Conflict: A teacher generally cannot teach 2 classes at once
            if (teacherTimeMap.has(teacherKey)) score -= 50;
            teacherTimeMap.set(teacherKey, 'occupied');

            // 2. Room Conflict: A room cannot host 2 classes at once
            if (roomTimeMap.has(roomKey)) score -= 50;
            roomTimeMap.set(roomKey, 'occupied');

            // 3. Section Conflict: A student group cannot attend 2 classes at once
            if (sectionTimeMap.has(sectionKey)) score -= 50;
            sectionTimeMap.set(sectionKey, 'occupied');

            // Additional checks involving teachers/sections could happen here
        }

        // Use teachers and sections to ensure they aren't marked unused, 
        // e.g. checking if a teacher is assigned more hours than allowed (future feature)
        if (this.teachers.length === 0 || this.sections.length === 0) {
            // Just a dummy check
        }

        return Math.max(0, score);
    }

    public evolve() {
        // Sort by fitness descending
        this.population.sort((a, b) => b.fitness - a.fitness);

        // Keep top 10% (Elitism)
        const eliteCount = Math.floor(this.population.length * 0.1);
        const newPopulation = this.population.slice(0, eliteCount);

        // Fill the rest with children
        while (newPopulation.length < this.population.length) {
            const parent1 = this.selectParent();
            const parent2 = this.selectParent();
            let childSchedule = this.crossover(parent1.schedule, parent2.schedule);
            childSchedule = this.mutate(childSchedule);

            newPopulation.push({
                schedule: childSchedule,
                fitness: this.calculateFitness(childSchedule),
            });
        }

        this.population = newPopulation;
    }

    private selectParent(): Timetable {
        // Tournament Selection
        const tournamentSize = 5;
        let best = this.population[Math.floor(Math.random() * this.population.length)];

        for (let i = 0; i < tournamentSize - 1; i++) {
            const contestant = this.population[Math.floor(Math.random() * this.population.length)];
            if (contestant.fitness > best.fitness) {
                best = contestant;
            }
        }
        return best;
    }

    // Uniform Crossover
    private crossover(schedule1: ScheduledClass[], schedule2: ScheduledClass[]): ScheduledClass[] {
        return schedule1.map((gene, index) => {
            // 50% chance to take gene from parent 1, 50% from parent 2
            if (Math.random() > 0.5) {
                return gene;
            }
            return schedule2[index];
        });
    }

    // Mutation: Randomly reassign room or time for each gene with a small probability
    private mutate(schedule: ScheduledClass[]): ScheduledClass[] {
        const mutationRate = 0.01; // 1% chance for each gene to mutate

        return schedule.map(gene => {
            if (Math.random() < mutationRate) {
                return {
                    classId: gene.classId,
                    roomId: this.getRandomRoom().id,
                    timeSlotId: this.getRandomTimeSlot().id,
                };
            }
            return gene;
        });
    }

    public getBestSchedule(): Timetable {
        return this.population.sort((a, b) => b.fitness - a.fitness)[0];
    }
}
