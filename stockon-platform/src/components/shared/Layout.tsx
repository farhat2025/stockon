import { ReactNode } from 'react';
import Navigation from './Navigation';
import Footer from './Footer';

interface LayoutProps {
  children: ReactNode;
  language?: 'ar' | 'en';
  setLanguage?: (lang: 'ar' | 'en') => void;
  onNavigate?: (sectionId: string) => void;
}

const Layout = ({ children, language, setLanguage, onNavigate }: LayoutProps) => {
  return (
    <div className="min-h-screen flex flex-col">
      {language && setLanguage && onNavigate ? (
        <Navigation language={language} setLanguage={setLanguage} onNavigate={onNavigate} />
      ) : (
        // Fallback navigation for backward compatibility
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white text-center py-4">
          <div className="text-sm">
            <span className="font-semibold">Welcome to TOKENON</span> - Launch Your AI Agent & Get Real Platform Shares
          </div>
        </div>
      )}
      <main className="flex-grow">
        {children}
      </main>
      <Footer language={language} />
    </div>
  );
};

export default Layout;