import { useState } from 'react';
import { Menu, X, Zap, Globe } from 'lucide-react';

interface NavigationProps {
  language: 'ar' | 'en';
  setLanguage: (lang: 'ar' | 'en') => void;
  onNavigate: (sectionId: string) => void;
}

const Navigation = ({ language, setLanguage, onNavigate }: NavigationProps) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleNavigation = (sectionId: string) => {
    onNavigate(sectionId);
    setIsMobileMenuOpen(false);
  };

  const content = {
    ar: {
      home: 'الرئيسية',
      about: 'حولنا',
      howItWorks: 'كيف يعمل',
      proof: 'الإثبات',
      pricing: 'الأسعار',
      faq: 'الأسئلة الشائعة',
      getStarted: 'ابدأ الآن'
    },
    en: {
      home: 'Home',
      about: 'About',
      howItWorks: 'How It Works',
      proof: 'Proof',
      pricing: 'Pricing',
      faq: 'FAQ',
      getStarted: 'Get Started'
    }
  };

  const t = content[language];

  return (
    <nav className="bg-white/95 backdrop-blur-sm shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                TOKENON
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <button 
              onClick={() => handleNavigation('hero')} 
              className="text-gray-700 hover:text-purple-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
            >
              {t.home}
            </button>
            <button 
              onClick={() => handleNavigation('how-it-works')} 
              className="text-gray-700 hover:text-purple-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
            >
              {t.howItWorks}
            </button>
            <button 
              onClick={() => handleNavigation('proof')} 
              className="text-gray-700 hover:text-purple-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
            >
              {t.proof}
            </button>
            <button 
              onClick={() => handleNavigation('pricing')} 
              className="text-gray-700 hover:text-purple-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
            >
              {t.pricing}
            </button>
            <button 
              onClick={() => handleNavigation('faq')} 
              className="text-gray-700 hover:text-purple-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
            >
              {t.faq}
            </button>

            {/* Language Switcher */}
            <div className="flex items-center space-x-2 border-l border-gray-200 pl-4">
              <Globe className="w-4 h-4 text-gray-500" />
              <button
                onClick={() => setLanguage('en')}
                className={`px-2 py-1 text-sm rounded transition-colors ${
                  language === 'en' 
                    ? 'bg-purple-100 text-purple-600 font-medium' 
                    : 'text-gray-600 hover:text-purple-600'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLanguage('ar')}
                className={`px-2 py-1 text-sm rounded transition-colors ${
                  language === 'ar' 
                    ? 'bg-purple-100 text-purple-600 font-medium' 
                    : 'text-gray-600 hover:text-purple-600'
                }`}
              >
                AR
              </button>
            </div>

            <button 
              onClick={() => handleNavigation('hero')}
              className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5"
            >
              {t.getStarted}
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-2">
            {/* Mobile Language Switcher */}
            <div className="flex items-center space-x-1">
              <Globe className="w-4 h-4 text-gray-500" />
              <button
                onClick={() => setLanguage('en')}
                className={`px-2 py-1 text-xs rounded transition-colors ${
                  language === 'en' 
                    ? 'bg-purple-100 text-purple-600 font-medium' 
                    : 'text-gray-600'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLanguage('ar')}
                className={`px-2 py-1 text-xs rounded transition-colors ${
                  language === 'ar' 
                    ? 'bg-purple-100 text-purple-600 font-medium' 
                    : 'text-gray-600'
                }`}
              >
                AR
              </button>
            </div>
            <button
              onClick={toggleMobileMenu}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:text-purple-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-purple-500"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-white shadow-lg">
            <button
              onClick={() => handleNavigation('hero')}
              className="text-gray-700 hover:text-purple-600 block px-3 py-2 rounded-md text-base font-medium w-full text-left"
            >
              {t.home}
            </button>
            <button
              onClick={() => handleNavigation('how-it-works')}
              className="text-gray-700 hover:text-purple-600 block px-3 py-2 rounded-md text-base font-medium w-full text-left"
            >
              {t.howItWorks}
            </button>
            <button
              onClick={() => handleNavigation('proof')}
              className="text-gray-700 hover:text-purple-600 block px-3 py-2 rounded-md text-base font-medium w-full text-left"
            >
              {t.proof}
            </button>
            <button
              onClick={() => handleNavigation('pricing')}
              className="text-gray-700 hover:text-purple-600 block px-3 py-2 rounded-md text-base font-medium w-full text-left"
            >
              {t.pricing}
            </button>
            <button
              onClick={() => handleNavigation('faq')}
              className="text-gray-700 hover:text-purple-600 block px-3 py-2 rounded-md text-base font-medium w-full text-left"
            >
              {t.faq}
            </button>
            <button 
              onClick={() => handleNavigation('hero')}
              className="w-full text-left bg-gradient-to-r from-purple-600 to-blue-600 text-white px-3 py-2 rounded-md text-base font-medium"
            >
              {t.getStarted}
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navigation;