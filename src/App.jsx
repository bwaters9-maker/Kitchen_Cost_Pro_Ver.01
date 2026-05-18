import { Toaster } from "@/components/ui/toaster"
import { Toaster as SonnerToaster } from "@/components/ui/sonner"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ProtectedRoute from '@/components/ProtectedRoute';

import AppLayout from '@/components/layout/AppLayout';
import Dashboard from '@/pages/Dashboard';
import Ingredients from '@/pages/Ingredients';
import Recipes from '@/pages/Recipes';
import RecipeDetail from '@/pages/RecipeDetail';
import Inventory from '@/pages/Inventory';
import Vendors from '@/pages/Vendors';
import Menu from '@/pages/Menu';
import RecipeBuilder from '@/pages/RecipeBuilder';
import GitHub from '@/pages/GitHub';
import PrintMenu from '@/pages/PrintMenu';
import PrintCribSheet from '@/pages/PrintCribSheet';
import PrepChecklist from '@/pages/PrepChecklist';
import Users from '@/pages/Users';
import Profile from '@/pages/Profile';
import Trends from '@/pages/Trends';
import SharedRecipe from '@/pages/SharedRecipe';
import DishOptimizer from '@/pages/DishOptimizer';
import Collections from '@/pages/Collections';
import SharedWorkspace from '@/pages/SharedWorkspace';
import EventCalendar from '@/pages/EventCalendar';
import Catering from '@/pages/Catering';
import StaffScheduler from '@/pages/StaffScheduler';
import HostessChat from '@/pages/HostessChat';
import ChefChat from '@/pages/ChefChat';
import BOHDashboard from '@/pages/BOHDashboard';
import KitchenManagement from '@/pages/KitchenManagement';
import KitchenOperations from '@/pages/KitchenOperations';
import VendorManagement from '@/pages/VendorManagement';
import TrainingDashboard from '@/pages/TrainingDashboard';
import About from '@/pages/About';
import Contact from '@/pages/Contact';
import SignIn from '@/pages/auth/SignIn';
import Register from '@/pages/auth/Register';
import ForgotPassword from '@/pages/auth/ForgotPassword';
import ResetPassword from '@/pages/auth/ResetPassword';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="font-display text-3xl font-bold text-primary mb-2">Kitchen</h1>
          <p className="text-xs text-muted-foreground tracking-widest uppercase mb-6">Cost Pro</p>
          <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto"></div>
        </div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/recipes/share/:token" element={<SharedRecipe />} />
      
      {/* Public auth routes */}
      <Route path="/sign-in" element={<SignIn />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Protected routes */}
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/sign-in" replace />} />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/ingredients" element={<Ingredients />} />
          <Route path="/recipes" element={<Recipes />} />
          <Route path="/recipes/new" element={<RecipeBuilder />} />
          <Route path="/recipes/:id" element={<RecipeDetail />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/vendors" element={<Vendors />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/github" element={<GitHub />} />
          <Route path="/print-menu" element={<PrintMenu />} />
          <Route path="/print-crib" element={<PrintCribSheet />} />
          <Route path="/prep" element={<PrepChecklist />} />
          <Route path="/users" element={<Users />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/trends" element={<Trends />} />
          <Route path="/dish-optimizer" element={<DishOptimizer />} />
          <Route path="/collections" element={<Collections />} />
          <Route path="/workspace" element={<SharedWorkspace />} />
          <Route path="/calendar" element={<EventCalendar />} />
          <Route path="/catering" element={<Catering />} />
          <Route path="/schedule" element={<StaffScheduler />} />
          <Route path="/hostess" element={<HostessChat />} />
          <Route path="/chef" element={<ChefChat />} />
          <Route path="/kitchen" element={<BOHDashboard />} />
          <Route path="/kitchen-ops" element={<KitchenOperations />} />
          <Route path="/kitchen-management" element={<KitchenManagement />} />
          <Route path="/vendor-management" element={<VendorManagement />} />
          <Route path="/training" element={<TrainingDashboard />} />
        </Route>
      </Route>

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AuthenticatedApp />
        </Router>
        <Toaster />
        <SonnerToaster position="bottom-right" richColors />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App