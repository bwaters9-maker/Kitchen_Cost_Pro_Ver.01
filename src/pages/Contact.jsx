import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Mail, Phone, MapPin, Linkedin, Twitter, Github } from 'lucide-react';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // In a real implementation, this would send to a backend function
    console.log('Form submitted:', formData);
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ name: '', email: '', subject: '', message: '' });
    }, 3000);
  };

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
          <h1 className="text-5xl font-bold font-display text-foreground">Get in Touch</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Have questions about Bacchus Kitchen Pro? We'd love to hear from you.
          </p>
        </section>

        {/* Contact Methods */}
        <section className="grid md:grid-cols-3 gap-6">
          <div className="bg-card border border-border rounded-lg p-6 space-y-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Mail className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-semibold">Email</h3>
            <a href="mailto:hello@bacchuskitchen.com" className="text-primary hover:underline">
              hello@bacchuskitchen.com
            </a>
            <p className="text-sm text-muted-foreground">We typically respond within 24 hours.</p>
          </div>

          <div className="bg-card border border-border rounded-lg p-6 space-y-3">
            <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
              <MapPin className="w-6 h-6 text-accent" />
            </div>
            <h3 className="font-semibold">Location</h3>
            <p className="text-foreground text-sm">
              56 West Chippewa Street<br />
              Buffalo, NY 14202
            </p>
            <p className="text-sm text-muted-foreground">Bacchus Wine Bar & Restaurant</p>
          </div>

          <div className="bg-card border border-border rounded-lg p-6 space-y-3">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <Phone className="w-6 h-6 text-blue-500" />
            </div>
            <h3 className="font-semibold">Phone</h3>
            <a href="tel:+17165594383" className="text-primary hover:underline">
              +1 (716) 559-4383
            </a>
            <p className="text-sm text-muted-foreground">Mon–Fri, 10am–6pm EST</p>
          </div>
        </section>

        {/* Contact Form */}
        <section className="bg-card border border-border rounded-xl p-8 space-y-6">
          <div>
            <h2 className="text-2xl font-bold font-display mb-2">Send us a Message</h2>
            <p className="text-muted-foreground">Fill out the form below and we'll get back to you shortly.</p>
          </div>

          {submitted && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-green-800">
              ✓ Thank you for your message! We'll be in touch soon.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-1">Name</label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Your name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-1">Email</label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="your@email.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
            <div>
              <label htmlFor="subject" className="block text-sm font-medium mb-1">Subject</label>
              <Input
                id="subject"
                name="subject"
                type="text"
                placeholder="What is this about?"
                value={formData.subject}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <label htmlFor="message" className="block text-sm font-medium mb-1">Message</label>
              <textarea
                id="message"
                name="message"
                placeholder="Your message here..."
                rows="6"
                value={formData.message}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-border rounded-md text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
            </div>
            <Button type="submit" size="lg">Send Message</Button>
          </form>
        </section>

        {/* Social Links */}
        <section className="text-center space-y-6 py-8">
          <div>
            <h3 className="font-semibold text-lg mb-4">Follow Us</h3>
            <div className="flex gap-4 justify-center">
              <a href="#" className="w-10 h-10 rounded-lg bg-card border border-border flex items-center justify-center hover:border-primary transition-colors">
                <Twitter className="w-5 h-5 text-foreground" />
              </a>
              <a href="#" className="w-10 h-10 rounded-lg bg-card border border-border flex items-center justify-center hover:border-primary transition-colors">
                <Linkedin className="w-5 h-5 text-foreground" />
              </a>
              <a href="#" className="w-10 h-10 rounded-lg bg-card border border-border flex items-center justify-center hover:border-primary transition-colors">
                <Github className="w-5 h-5 text-foreground" />
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-20 py-8 bg-secondary">
        <div className="max-w-6xl mx-auto px-6 text-center text-muted-foreground">
          <p>&copy; 2025 Bacchus Kitchen Pro. Built for excellence.</p>
        </div>
      </footer>
    </div>
  );
}