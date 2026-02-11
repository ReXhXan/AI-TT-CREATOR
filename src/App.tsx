import { Dashboard } from './components/Dashboard';
import { Sparkles } from 'lucide-react';

function App() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans antialiased">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary text-primary-foreground rounded-lg">
              <Sparkles className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">AI Timetable Creator</h1>
          </div>
          <div className="text-sm text-muted-foreground flex gap-4">
            <span>v1.0.0</span>
            <a href="#" className="hover:text-foreground transition-colors">Documentation</a>
          </div>
        </div>
      </header>

      {/* Main Dashboard */}
      <main className="flex-1 bg-muted/5">
        <Dashboard />
      </main>

      {/* Footer */}
      <footer className="border-t py-6 bg-card text-center text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} AI Timetable Creator. Built with Genetic Algorithms.</p>
      </footer>
    </div>
  );
}

export default App;
