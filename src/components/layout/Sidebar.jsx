import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Warehouse, ChefHat, LogOut, Menu, X, ClipboardList, Truck, UtensilsCrossed, Github, Printer, ScrollText, Users, User, TrendingUp, Sparkles, Layers, MessageSquare, CalendarDays, ConciergeBell, CalendarClock, Bot, Flame, BookOpen, Info, GraduationCap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { cn } from '@/lib/utils';

const navItems = [
{ label: 'Dashboard', path: '/', icon: LayoutDashboard },
{ label: 'Ingredients', path: '/ingredients', icon: Warehouse },
{ label: 'Recipes', path: '/recipes', icon: ChefHat },
{ label: 'Inventory', path: '/inventory', icon: ClipboardList },
{ label: 'Vendors', path: '/vendors', icon: Truck },
{ label: 'Menu', path: '/menu', icon: UtensilsCrossed },
{ label: 'Collections', path: '/collections', icon: Layers },
{ label: 'Test Kitchen', path: '/workspace', icon: MessageSquare },
{ label: 'Calendar', path: '/calendar', icon: CalendarDays },
{ label: 'Catering', path: '/catering', icon: ConciergeBell },
{ label: 'Staff Schedule', path: '/schedule', icon: CalendarClock },
{ label: 'Kitchen Station', path: '/kitchen', icon: Flame },
{ label: 'Kitchen Operations', path: '/kitchen-ops', icon: LayoutDashboard },
{ label: 'Kitchen Mgmt', path: '/kitchen-management', icon: BookOpen },
{ label: 'Training', path: '/training', icon: GraduationCap },
{ label: 'Vendor Mgmt', path: '/vendor-management', icon: Truck },
{ label: 'GitHub', path: '/github', icon: Github },
{ label: 'Print Menu', path: '/print-menu', icon: Printer },
{ label: 'Prep Checklist', path: '/prep', icon: ScrollText },
{ label: 'Users', path: '/users', icon: Users },
{ label: 'Profile', path: '/profile', icon: User },
{ label: 'Trends', path: '/trends', icon: TrendingUp },
{ label: 'Test Kitchen', path: '/dish-optimizer', icon: Sparkles },
{ label: 'Vivienne (Hostess)', path: '/hostess', icon: Bot },
{ label: 'Chefington', path: '/chef', icon: ChefHat }];


export default function Sidebar() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    base44.auth.logout();
  };

  const NavContent = () =>
  <div className="flex flex-col h-full">
      <div className="px-6 py-7 border-b border-sidebar-border text-center">
        <div className="w-12 h-12 mx-auto mb-3 flex items-center justify-center">
          <div className="text-2xl">🍷</div>
        </div>
        <p className="font-display text-xl font-bold text-sidebar-foreground tracking-widest uppercase leading-snug">Bacchus</p>
        <p className="font-display text-sm text-sidebar-foreground/80 tracking-widest uppercase">Wine Bar & Restaurant</p>
        <p className="text-[10px] text-sidebar-foreground/60 tracking-widest uppercase mt-1.5">56 W. Chippewa · Buffalo, NY</p>
        <Link
        to="/about"
        className="inline-flex items-center gap-1.5 mt-3 text-xs text-sidebar-foreground/70 hover:text-sidebar-foreground transition-colors">
        
          <Info className="w-3.5 h-3.5" />
          About Bacchus
        </Link>
      </div>
      
      <nav className="flex-1 overflow-y-auto px-3 space-y-1" aria-label="Main navigation">
        {navItems.map((item) => {
        const isActive = location.pathname === item.path ||
        item.path !== '/' && location.pathname.startsWith(item.path);
        return (
          <Link
            key={item.path}
            to={item.path}
            onClick={() => setMobileOpen(false)}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring text-[hsl(var(--sidebar-accent-foreground))]",
              isActive ?
              "bg-primary/10 text-primary" :
              "hover:text-primary hover:bg-secondary"
            )}>
            
              <item.icon className="w-5 h-5" aria-hidden="true" />
              {item.label}
            </Link>);

      })}
      </nav>

      <div className="p-3 mt-auto space-y-1">
        <button
        onClick={handleLogout}
        className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-foreground hover:text-primary hover:bg-secondary transition-all w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        
          <LogOut className="w-5 h-5" aria-hidden="true" />
          Sign Out
        </button>
      </div>
    </div>;


  return (
    <>
      {/* Mobile toggle */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 lg:hidden"
        onClick={() => setMobileOpen(!mobileOpen)}>
        
        {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </Button>

      {/* Mobile overlay */}
      {mobileOpen &&
      <div
        className="fixed inset-0 bg-black/60 z-40 lg:hidden"
        onClick={() => setMobileOpen(false)} />

      }

      {/* Sidebar */}
      <aside className={cn(
        "fixed top-0 left-0 h-full w-64 bg-sidebar border-r border-sidebar-border z-40 transition-transform duration-300",
        mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        <NavContent />
      </aside>
    </>);

}