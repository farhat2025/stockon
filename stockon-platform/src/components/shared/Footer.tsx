import { Zap, Globe, Users } from 'lucide-react';

interface FooterProps {
  language?: 'ar' | 'en';
}

const Footer = ({ language }: FooterProps) => {
  const content = {
    ar: {
      description: 'منصة DAO للذكاء الاصطناعي - مستقبل الأعمال اللامركزية',
      links: {
        product: 'المنتج',
        features: 'المميزات',
        pricing: 'الأسعار',
        support: 'الدعم',
        company: 'الشركة',
        about: 'حولنا',
        blog: 'المدونة',
        careers: 'الوظائف',
        legal: 'القانونية',
        terms: 'الشروط',
        privacy: 'الخصوصية'
      },
      copyright: '© 2025 TOKENON. جميع الحقوق محفوظة.'
    },
    en: {
      description: 'AI DAO Platform - The Future of Decentralized Business',
      links: {
        product: 'Product',
        features: 'Features',
        pricing: 'Pricing',
        support: 'Support',
        company: 'Company',
        about: 'About Us',
        blog: 'Blog',
        careers: 'Careers',
        legal: 'Legal',
        terms: 'Terms',
        privacy: 'Privacy'
      },
      copyright: '© 2025 TOKENON. All rights reserved.'
    }
  };

  const t = content[language || 'en'];

  return (
    <footer className="bg-gray-900 text-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Logo and Description */}
          <div className="md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <span className="text-2xl font-bold">TOKENON</span>
            </div>
            <p className="text-gray-400 mb-6 max-w-md">
              {t.description}
            </p>
            <div className="flex space-x-4">
              <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-gray-700 cursor-pointer transition-colors">
                <Globe className="w-5 h-5" />
              </div>
              <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-gray-700 cursor-pointer transition-colors">
                <Users className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Links Columns */}
          <div>
            <h3 className="text-lg font-semibold mb-4">{t.links.product}</h3>
            <ul className="space-y-2">
              <li><a href="#" className="text-gray-400 hover:text-white transition-colors">{t.links.features}</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white transition-colors">{t.links.pricing}</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white transition-colors">{t.links.support}</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">{t.links.company}</h3>
            <ul className="space-y-2">
              <li><a href="#" className="text-gray-400 hover:text-white transition-colors">{t.links.about}</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white transition-colors">{t.links.blog}</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white transition-colors">{t.links.careers}</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-400 text-sm">
            {t.copyright}
          </p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="text-gray-400 hover:text-white transition-colors text-sm">{t.links.terms}</a>
            <a href="#" className="text-gray-400 hover:text-white transition-colors text-sm">{t.links.privacy}</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;