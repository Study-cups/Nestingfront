import React, { useState, useCallback, useEffect } from 'react'; 
import {useSocket} from './hooks/useSocket';

import { Page, Property } from './types';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './components/pages/HomePage';
import PropertiesPage from './components/pages/PropertiesPage';
import PropertyDetailPage from './components/pages/PropertyDetailPage';
import AboutPage from './components/pages/AboutPage';
import ContactPage from './components/pages/ContactPage';
import ApplyNowModal from './components/ApplyNowModal';




const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>(Page.Home);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [allProperties, setAllProperties] = useState<Property[]>([]);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false); 


  const transformProperty = (p: any) => ({
  id: p._id || p.id,
  title: p.title || "",
  location: p.location || "",
  price: p.price || 0,
  bedrooms: p.bedrooms || 0,
  bathrooms: p.bathrooms || 0,
  area: p.area || 0,
  type: p.type || "",
  status: p.status || "",
  images: p.images?.length ? p.images : ["/placeholder.jpg"],
  description: p.description || "",
  amenities: p.amenities || [],
  agent: p.agent || null,
  coordinates: p.coordinates || { lat: 25.276987, lng: 55.296249 },
});


  useEffect(() => {
    fetch("https://backend-nestinggloabl.onrender.com/api/properties")
    .then(res => res.json()) 
    .then(data => setAllProperties(data.properties.map(transformProperty)))
    .catch(err => console.log("Fetch error:", err));
  }, []);

  useSocket("propertyAdded", (newProperty) => {
  console.log("New property received:", newProperty);
  setAllProperties(prev => [transformProperty(newProperty), ...prev]);
});

useSocket("propertyUpdated", (updatedProperty) => {
  console.log("Updated property received:", updatedProperty);
  setAllProperties(prev =>
    prev.map(p => p.id === (updatedProperty._id || updatedProperty.id) ? transformProperty(updatedProperty) : p)
  );
});



  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentPage, selectedProperty]);
  
  const toggleFavorite = useCallback((propertyId: string) => {
    setFavorites(prev => 
      prev.includes(propertyId) 
        ? prev.filter(id => id !== propertyId)
        : [...prev, propertyId]
    );
  }, []);

  const navigateTo = (page: Page) => {
    setCurrentPage(page);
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
                   onNavigateBack={() => navigateTo(Page.Properties)}
                   favorites={favorites}
                   onToggleFavorite={toggleFavorite}
                   onViewSimilar={viewPropertyDetails}
                  />;
        }
        navigateTo(Page.Properties); 
        return null;
      case Page.About:
        return <AboutPage />;
      case Page.Contact:
        return <ContactPage />;
      // admin removed
      default:
        return <HomePage onViewDetails={viewPropertyDetails} properties={allProperties} />;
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
      {/* admin login disabled while debugging */}
    </div>
  );
};



export default App;
