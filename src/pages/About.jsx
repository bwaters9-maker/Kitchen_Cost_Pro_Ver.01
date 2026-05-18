import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ChefHat, Users, Zap } from 'lucide-react';

export default function About() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary">
      {/* Header Navigation */}
      <nav className="border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-display text-2xl font-bold">
            🍷 Bacchus Kitchen
          </Link>
          <div className="flex gap-4">
            <Link to="/about" className="text-foreground font-medium hover:text-primary transition-colors">About</Link>
            <Link to="/contact" className="text-foreground font-medium hover:text-primary transition-colors">Contact</Link>
            <Link to="/sign-in" className="text-foreground font-medium hover:text-primary transition-colors">Sign In</Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-6 py-16 space-y-12">
        {/* Hero Section */}
        <section className="text-center space-y-4 py-12">
          <h1 className="text-5xl font-bold font-display text-foreground">Culinary Cognitions</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">Building a Chef’s Precisely Calibrated Mental Mise en Place Ecosystem

          </p>
        </section>

        {/* What It Does */}
        <section className="space-y-6 bg-card rounded-xl border border-border p-8">
          <div>
            <h2 className="text-3xl font-bold font-display mb-4">What We Do</h2>
            <p className="text-foreground leading-relaxed text-lg mb-4">What We DoWhat sets Culinary Cognitions apart from other design companies is that this platform was built by an Executive Chef with over twenty years of experience. It was originally designed out of pure necessity, because existing software simply does not align with how a chef actually thinks and operates. Built for those who demand meticulous control, our technology replaces uncertainty with data-driven workflows for recipe costing, classical technique training, and real-time task coordination. By bridging stringent culinary discipline with modern business intelligence, we ensure that rigorous background preparation translates directly into enlightened hospitality. Now, we proudly power the operational excellence at The Bacchus Wine Bar & Restaurant.

            </p>
            <p className="text-foreground leading-relaxed text-lg mb-4">
              Our platform provides sophisticated tools for classical technique training, food cost analysis, ingredient inventory management, vendor relationship management, and data-driven decision making. Whether you're tracking daily prep checklists, managing a complex catering event, or optimizing your menu for profitability, Bacchus Kitchen Pro delivers the operational visibility and control that distinguishes Michelin-caliber establishments from the rest.
            </p>
            <p className="text-foreground leading-relaxed text-lg">
              Built with executive chefs and restaurant operators in mind, the app bridges classical culinary discipline with modern business intelligence—ensuring that operational excellence translates directly to guest satisfaction and sustainable profitability.
            </p>
          </div>
        </section>

        {/* Who It's For */}
        <section className="space-y-6">
          <h2 className="text-3xl font-bold font-display">Who It's For</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-card border border-border rounded-lg p-6 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <ChefHat className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold text-lg">Executive Chefs</h3>
              <p className="text-muted-foreground">Full operational control over recipe development, menu costing, kitchen staffing, and BOH execution with real-time task management.</p>
            </div>
            <div className="bg-card border border-border rounded-lg p-6 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-accent" />
              </div>
              <h3 className="font-semibold text-lg">Kitchen Staff</h3>
              <p className="text-muted-foreground">Daily task assignments, station workflows, interactive training modules on classical techniques, and real-time prep coordination.</p>
            </div>
            <div className="bg-card border border-border rounded-lg p-6 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Zap className="w-6 h-6 text-blue-500" />
              </div>
              <h3 className="font-semibold text-lg">Restaurant Operators</h3>
              <p className="text-muted-foreground">Business analytics, catering event management, staff scheduling, vendor management, and data-driven menu optimization.</p>
            </div>
          </div>
        </section>

        {/* Who Builds It */}
        <section className="space-y-6 bg-card rounded-xl border border-border p-8">
          <h2 className="text-3xl font-bold font-display">Who Builds It</h2>
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <p className="text-foreground leading-relaxed text-lg">
                Bacchus Kitchen Pro is developed by a team of culinary professionals, software engineers, and restaurant operators who understand that great restaurants are built on precision, discipline, and intelligence. We partner with executive chefs like Brian Mietus (owner-chef of Bacchus Wine Bar & Restaurant in Buffalo, NY, a James Beard House featured chef and recognized Best Chef of America) to ensure our platform reflects real kitchen realities and operational excellence.
              </p>
              <p className="text-foreground leading-relaxed text-lg">
                Every feature is built in collaboration with working kitchens, tested under service pressure, and refined by the people who depend on it every single day. We're not consultants building theory—we're operators solving real problems.
              </p>
            </div>
            <img src="https://media.base44.com/images/public/69f93d21a89dece4e31e336c/94a1ba303_image.png" alt="Chef Brian Mietus" className="rounded-lg shadow-lg w-full h-auto object-cover" />
          </div>
        </section>

        {/* Gallery */}
        <section className="space-y-6">
          <h2 className="text-3xl font-bold font-display">Bacchus Wine Bar & Restaurant</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <img src="https://media.base44.com/images/public/69f93d21a89dece4e31e336c/13420126c_image.png" alt="Bacchus Wine Selection" className="rounded-lg shadow-lg w-full h-64 object-cover" />
            <div className="bg-card border border-border rounded-lg p-6 space-y-4 flex flex-col justify-center">
              <p className="text-foreground leading-relaxed text-lg">
                Located at <strong>56 West Chippewa Street</strong> in downtown Buffalo's historic Calumet Building, Bacchus is a premier fine dining establishment named for the Roman god of wine and gourmet food.
              </p>
              <p className="text-foreground leading-relaxed text-lg">
                With an extensive wine program featuring over 200 labels recognized by Wine Spectator for ten consecutive years, combined with Chef Brian Mietus's imaginative New American cuisine sourced from local farmers, Bacchus represents the pinnacle of Buffalo hospitality.
              </p>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="text-center space-y-4 py-8">
          <p className="text-lg text-muted-foreground">Ready to elevate your kitchen operations?</p>
          <div className="flex gap-4 justify-center">
            <Link to="/sign-in">
              <Button size="lg">Sign In</Button>
            </Link>
            <Link to="/contact">
              <Button size="lg" variant="outline">Get in Touch</Button>
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-20 py-8 bg-secondary">
        <div className="max-w-6xl mx-auto px-6 text-center text-muted-foreground">
          <p>&copy; 2025 Bacchus Kitchen Pro. Built for excellence.</p>
        </div>
      </footer>
    </div>);

}