import React, { useState } from 'react';

const TeamManagement: React.FC = () => {
  const [activeSection, setActiveSection] = useState('overview');

  const teamStats = {
    totalMembers: 23,
    departments: 8,
    roles: 15,
    activeProjects: 12,
    productivity: 94.2,
    retention: 96.8
  };

  const departments = [
    { name: 'AI Engineering', members: 8, lead: 'Sarah Chen', specialty: 'Machine Learning & Optimization' },
    { name: 'Frontend Development', members: 5, lead: 'Marcus Johnson', specialty: 'React & UX Design' },
    { name: 'Backend Engineering', members: 4, lead: 'Alex Rodriguez', specialty: 'API & Database Architecture' },
    { name: 'Data Science', members: 3, lead: 'Dr. Emily Zhang', specialty: 'Analytics & Predictions' },
    { name: 'Product Management', members: 2, lead: 'James Wilson', specialty: 'Roadmap & Strategy' },
    { name: 'Marketing', members: 3, lead: 'Lisa Park', specialty: 'Growth & User Acquisition' },
    { name: 'Business Development', members: 2, lead: 'Robert Kim', specialty: 'Partnerships & Sales' },
    { name: 'Operations', members: 1, lead: 'Maria Santos', specialty: 'Platform Management' }
  ];

  const keyMembers = [
    { name: 'Sarah Chen', role: 'CTO & Co-Founder', image: '👩‍💻', expertise: 'AI/ML Architecture', experience: '12 years', projects: '15+ AI systems' },
    { name: 'Marcus Johnson', role: 'VP Engineering', image: '👨‍💻', expertise: 'Full-Stack Development', experience: '10 years', projects: '20+ platforms' },
    { name: 'Dr. Emily Zhang', role: 'Head of Data Science', image: '👩‍🔬', expertise: 'Quantitative Analysis', experience: '8 years', projects: '30+ models' },
    { name: 'James Wilson', role: 'VP Product', image: '👨‍💼', expertise: 'Product Strategy', experience: '9 years', products: '8+ successful launches' },
    { name: 'Lisa Park', role: 'VP Marketing', image: '👩‍💼', expertise: 'Growth Marketing', experience: '7 years', achievements: '3 startups to $10M+' },
    { name: 'Robert Kim', role: 'VP Business Dev', image: '👨‍💼', expertise: 'Strategic Partnerships', experience: '11 years', deals: '50+ partnerships' }
  ];

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Team Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Total Team Members</p>
              <p className="text-white text-3xl font-bold">{teamStats.totalMembers}</p>
              <p className="text-blue-200 text-xs">{teamStats.departments} departments</p>
            </div>
            <div className="text-blue-200 text-2xl">👥</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">Productivity Score</p>
              <p className="text-white text-3xl font-bold">{teamStats.productivity}%</p>
              <p className="text-green-200 text-xs">{teamStats.activeProjects} active projects</p>
            </div>
            <div className="text-green-200 text-2xl">⚡</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">Team Retention</p>
              <p className="text-white text-3xl font-bold">{teamStats.retention}%</p>
              <p className="text-purple-200 text-xs">Industry leading</p>
            </div>
            <div className="text-purple-200 text-2xl">🎯</div>
          </div>
        </div>
      </div>

      {/* Key Team Members */}
      <div className="bg-white rounded-xl shadow-lg">
        <div className="p-6 border-b">
          <h3 className="text-xl font-bold text-gray-900">Leadership Team</h3>
          <p className="text-gray-600">Experienced professionals from top tech companies</p>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {keyMembers.map((member, index) => (
              <div key={index} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="text-3xl">{member.image}</div>
                  <div>
                    <h4 className="font-bold text-gray-900">{member.name}</h4>
                    <p className="text-sm text-blue-600">{member.role}</p>
                    <p className="text-xs text-gray-600">{member.expertise}</p>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-600">Experience:</span>
                    <span className="font-medium">{member.experience}</span>
                  </div>
                  <div className="flex justify-between text-xs mt-1">
                    <span className="text-gray-600">Track Record:</span>
                    <span className="font-medium">{member.projects || member.products || member.achievements || member.deals}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Departments */}
      <div className="bg-white rounded-xl shadow-lg">
        <div className="p-6 border-b">
          <h3 className="text-xl font-bold text-gray-900">Department Structure</h3>
          <p className="text-gray-600">Organized across {teamStats.departments} specialized departments</p>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {departments.map((dept, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-blue-600 font-bold">{dept.members}</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">{dept.name}</h4>
                    <p className="text-sm text-gray-600">Led by {dept.lead}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{dept.specialty}</p>
                  <p className="text-xs text-gray-500">{dept.members} members</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderCulture = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Company Culture & Values</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-bold text-blue-900">🚀 Innovation First</h4>
              <p className="text-blue-700 text-sm">We push boundaries and explore new AI technologies</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <h4 className="font-bold text-green-900">🤝 Collaboration</h4>
              <p className="text-green-700 text-sm">Cross-functional teamwork drives our success</p>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg">
              <h4 className="font-bold text-purple-900">📈 Data-Driven</h4>
              <p className="text-purple-700 text-sm">Every decision backed by analytics and insights</p>
            </div>
          </div>
          <div className="space-y-4">
            <div className="p-4 bg-orange-50 rounded-lg">
              <h4 className="font-bold text-orange-900">🎯 User Focus</h4>
              <p className="text-orange-700 text-sm">Building solutions that solve real problems</p>
            </div>
            <div className="p-4 bg-red-50 rounded-lg">
              <h4 className="font-bold text-red-900">⚡ Speed & Quality</h4>
              <p className="text-red-700 text-sm">Fast execution without compromising standards</p>
            </div>
            <div className="p-4 bg-indigo-50 rounded-lg">
              <h4 className="font-bold text-indigo-900">🌍 Global Impact</h4>
              <p className="text-indigo-700 text-sm">Building AI solutions for the world</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Growth Opportunities</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="text-center p-4">
            <div className="text-2xl mb-2">💼</div>
            <h4 className="font-bold">Senior Roles</h4>
            <p className="text-sm text-gray-600">VP+ positions</p>
            <p className="text-xs text-green-600">8 openings</p>
          </div>
          <div className="text-center p-4">
            <div className="text-2xl mb-2">🎓</div>
            <h4 className="font-bold">Training Programs</h4>
            <p className="text-sm text-gray-600">AI/ML certification</p>
            <p className="text-xs text-blue-600">4 programs</p>
          </div>
          <div className="text-center p-4">
            <div className="text-2xl mb-2">🌟</div>
            <h4 className="font-bold">Equity Participation</h4>
            <p className="text-sm text-gray-600">All levels</p>
            <p className="text-xs text-purple-600">Available</p>
          </div>
          <div className="text-center p-4">
            <div className="text-2xl mb-2">🚀</div>
            <h4 className="font-bold">Remote First</h4>
            <p className="text-sm text-gray-600">Global team</p>
            <p className="text-xs text-orange-600">15+ countries</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderRecruiting = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Active Recruiting</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-bold mb-4">Engineering Roles</h4>
            <div className="space-y-3">
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Senior ML Engineer</span>
                  <span className="text-sm text-blue-600">$180K-220K</span>
                </div>
                <p className="text-sm text-gray-600">AI/Deep Learning expertise required</p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Full-Stack Developer</span>
                  <span className="text-sm text-green-600">$120K-160K</span>
                </div>
                <p className="text-sm text-gray-600">React/Node.js/TypeScript</p>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Data Scientist</span>
                  <span className="text-sm text-purple-600">$140K-180K</span>
                </div>
                <p className="text-sm text-gray-600">Statistics/Analytics/Python</p>
              </div>
            </div>
          </div>
          <div>
            <h4 className="font-bold mb-4">Business Roles</h4>
            <div className="space-y-3">
              <div className="p-4 bg-orange-50 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-medium">VP Sales</span>
                  <span className="text-sm text-orange-600">$180K-250K+</span>
                </div>
                <p className="text-sm text-gray-600">Enterprise B2B experience</p>
              </div>
              <div className="p-4 bg-red-50 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Marketing Director</span>
                  <span className="text-sm text-red-600">$130K-170K</span>
                </div>
                <p className="text-sm text-gray-600">Growth marketing expertise</p>
              </div>
              <div className="p-4 bg-indigo-50 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Product Manager</span>
                  <span className="text-sm text-indigo-600">$150K-190K</span>
                </div>
                <p className="text-sm text-gray-600">AI/Fintech product experience</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Why Join STOCKON?</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl mb-3">💰</div>
            <h4 className="font-bold mb-2">Competitive Compensation</h4>
            <p className="text-sm text-gray-600">Top-tier salaries + equity + benefits</p>
          </div>
          <div className="text-center">
            <div className="text-3xl mb-3">🚀</div>
            <h4 className="font-bold mb-2">High Growth</h4>
            <p className="text-sm text-gray-600">Join a fast-growing AI company</p>
          </div>
          <div className="text-center">
            <div className="text-3ml mb-3">🌍</div>
            <h4 className="font-bold mb-2">Global Impact</h4>
            <p className="text-sm text-gray-600">Build AI that transforms industries</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 rounded-xl shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-white">Team Management</h2>
            <p className="text-indigo-200 mt-2">World-class team building the future of AI investments</p>
          </div>
          <div className="text-right text-indigo-200">
            <div className="text-2xl font-bold">{teamStats.totalMembers}</div>
            <div className="text-sm">Team Members</div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex space-x-2">
        {[
          { id: 'overview', name: 'Team Overview', icon: '👥' },
          { id: 'culture', name: 'Culture', icon: '🎯' },
          { id: 'recruiting', name: 'Hiring', icon: '🚀' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSection(tab.id)}
            className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all ${
              activeSection === tab.id
                ? 'bg-indigo-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.name}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      {activeSection === 'overview' && renderOverview()}
      {activeSection === 'culture' && renderCulture()}
      {activeSection === 'recruiting' && renderRecruiting()}
    </div>
  );
};

export default TeamManagement;