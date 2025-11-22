import React, { useState, useCallback, useEffect } from 'react';
import { Page, Property } from './types';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './components/pages/HomePage';
import PropertiesPage from './components/pages/PropertiesPage';
import PropertyDetailPage from './components/pages/PropertyDetailPage';
import AboutPage from './components/pages/AboutPage';
import ContactPage from './components/pages/ContactPage';
import AdminPage from './components/pages/AdminPage';
import AdminLogin from './pages/AdminLogin';
import ApplyNowModal from './components/ApplyNowModal';
import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import { PROPERTIES } from './constants';

const AppContent: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [currentPage, setCurrentPage] = useState<Page>(Page.Home);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [allProperties, setAllProperties] = useState<Property[]>(PROPERTIES);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentPage, selectedProperty]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/properties')
        if (res.ok) {
          const data = await res.json()
          setAllProperties(data)
        }
      } catch {}
    }
    load()
  }, [])
  
  const toggleFavorite = useCallback((propertyId: string) => {
    setFavorites(prev => 
      prev.includes(propertyId) 
        ? prev.filter(id => id !== propertyId)
        : [...prev, propertyId]
    );
  }, []);

  const navigateTo = (page: Page) => {
    if (page === Page.Admin) {
      if (isAuthenticated) {
        setCurrentPage(Page.Admin);
      } else {
        setShowAdminLogin(true);
      }
    } else {
      setCurrentPage(page);
    }
    setSelectedProperty(null);
  };

  const viewPropertyDetails = (property: Property) => {
    setSelectedProperty(property);
    setCurrentPage(Page.PropertyDetail);
  };

  const renderPage = () => {
    switch (currentPage) {
      case Page.Home:
        return <HomePage properties={allProperties} onViewDetails={viewPropertyDetails} />;
      case Page.Properties:
        return <PropertiesPage 
                 properties={allProperties}
                 onViewDetails={viewPropertyDetails} 
                 favorites={favorites} 
                 onToggleFavorite={toggleFavorite} />;
      case Page.PropertyDetail:
        if (selectedProperty) {
          return <PropertyDetailPage 
                   property={selectedProperty} 
                   onNavigateBack={() => setCurrentPage(Page.Properties)}
                   favorites={favorites}
                   onToggleFavorite={toggleFavorite}
                   onViewSimilar={viewPropertyDetails}
                  />;
        }
        setCurrentPage(Page.Properties); 
        return null;
      case Page.About:
        return <AboutPage />;
      case Page.Contact:
        return <ContactPage />;
      case Page.Admin:
        return isAuthenticated ? <AdminPage /> : null;
      default:
        return <HomePage onViewDetails={viewPropertyDetails} />;
    }
  };

  return (
    <div className="bg-cream min-h-screen font-body text-charcoal">
      <Header 
        currentPage={currentPage} 
        onNavigate={navigateTo} 
        onApplyNowClick={() => setIsApplyModalOpen(true)}
      />
      <main>
        {renderPage()}
      </main>
      <Footer onNavigate={navigateTo}/>
      <ApplyNowModal 
        isOpen={isApplyModalOpen} 
        onClose={() => setIsApplyModalOpen(false)} 
      />
      {showAdminLogin && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
            <AdminLogin onClose={() => setShowAdminLogin(false)} />
          </div>
        </div>
      )}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
