import React, { useState } from 'react';
import { Search, Star, MapPin, Clock, DollarSign, Users, Briefcase, Award, CheckCircle, TrendingUp, Filter, MessageCircle } from 'lucide-react';

interface Freelancer {
  id: string;
  name: string;
  title: string;
  skills: string[];
  rating: number;
  reviews: number;
  completedProjects: number;
  hourlyRate: number;
  location: string;
  availability: 'Available' | 'Busy' | 'Offline';
  avatar: string;
  description: string;
  portfolio: {
    name: string;
    image: string;
    category: string;
  }[];
  experience: 'Entry' | 'Intermediate' | 'Expert' | 'Master';
  earnings: number;
  responseTime: string;
  languages: string[];
}

interface Project {
  id: string;
  title: string;
  description: string;
  category: string;
  budget: {
    min: number;
    max: number;
  };
  duration: string;
  skills: string[];
  proposals: number;
  postedDate: string;
  deadline: string;
  client: {
    name: string;
    rating: number;
    completedProjects: number;
  };
  status: 'Open' | 'In Progress' | 'Completed' | 'Cancelled';
  urgent: boolean;
}

const FreelancerMarketplace: React.FC = () => {
  const [activeTab, setActiveTab] = useState('marketplace');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedFreelancer, setSelectedFreelancer] = useState<Freelancer | null>(null);
  const [showPostProject, setShowPostProject] = useState(false);

  const [freelancers] = useState<Freelancer[]>([
    {
      id: '1',
      name: 'Alex Rodriguez',
      title: 'Full-Stack AI Developer',
      skills: ['React', 'Python', 'TensorFlow', 'Node.js', 'PostgreSQL', 'OpenAI API'],
      rating: 4.9,
      reviews: 127,
      completedProjects: 89,
      hourlyRate: 85,
      location: 'San Francisco, CA',
      availability: 'Available',
      avatar: '👨‍💻',
      description: 'Specialized in building AI-powered web applications with modern tech stack. Expert in integrating machine learning models into production systems.',
      portfolio: [
        { name: 'AI Chatbot Platform', image: '🤖', category: 'AI/ML' },
        { name: 'E-commerce Recommendation Engine', image: '🛒', category: 'Data Science' },
        { name: 'Real-time Analytics Dashboard', image: '📊', category: 'Web Development' }
      ],
      experience: 'Expert',
      earnings: 125000,
      responseTime: '1 hour',
      languages: ['English', 'Spanish']
    },
    {
      id: '2',
      name: 'Sarah Kim',
      title: 'AI/ML Engineer',
      skills: ['Python', 'PyTorch', 'Computer Vision', 'NLP', 'AWS', 'Docker'],
      rating: 4.8,
      reviews: 93,
      completedProjects: 67,
      hourlyRate: 95,
      location: 'Seattle, WA',
      availability: 'Available',
      avatar: '👩‍🔬',
      description: 'Deep learning specialist with 6+ years experience in computer vision and natural language processing. Published researcher with expertise in transformer architectures.',
      portfolio: [
        { name: 'Medical Image Analysis Tool', image: '🧠', category: 'Healthcare AI' },
        { name: 'Sentiment Analysis Platform', image: '💭', category: 'NLP' },
        { name: 'Object Detection System', image: '👁️', category: 'Computer Vision' }
      ],
      experience: 'Master',
      earnings: 180000,
      responseTime: '30 minutes',
      languages: ['English', 'Korean']
    },
    {
      id: '3',
      name: 'Mike Chen',
      title: 'Frontend Developer & UI/UX',
      skills: ['React', 'TypeScript', 'Figma', 'Tailwind CSS', 'Next.js', 'GraphQL'],
      rating: 4.7,
      reviews: 156,
      completedProjects: 124,
      hourlyRate: 65,
      location: 'Austin, TX',
      availability: 'Busy',
      avatar: '🎨',
      description: 'Creative frontend developer focused on building beautiful, performant user interfaces. Expert in React ecosystem and modern design systems.',
      portfolio: [
        { name: 'SaaS Dashboard Interface', image: '📱', category: 'UI/UX' },
        { name: 'Mobile Banking App', image: '🏦', category: 'Mobile' },
        { name: 'Design System Library', image: '🎨', category: 'Design' }
      ],
      experience: 'Expert',
      earnings: 98000,
      responseTime: '2 hours',
      languages: ['English', 'Mandarin']
    },
    {
      id: '4',
      name: 'Emma Wilson',
      title: 'Data Scientist & Analyst',
      skills: ['Python', 'R', 'SQL', 'Tableau', 'Machine Learning', 'Statistics'],
      rating: 4.9,
      reviews: 78,
      completedProjects: 56,
      hourlyRate: 75,
      location: 'New York, NY',
      availability: 'Available',
      avatar: '📊',
      description: 'Data scientist with expertise in predictive modeling and business intelligence. Strong background in statistical analysis and data visualization.',
      portfolio: [
        { name: 'Sales Prediction Model', image: '📈', category: 'Predictive Analytics' },
        { name: 'Customer Segmentation Analysis', image: '🎯', category: 'Analytics' },
        { name: 'Financial Risk Assessment', image: '💰', category: 'Finance' }
      ],
      experience: 'Expert',
      earnings: 89000,
      responseTime: '45 minutes',
      languages: ['English', 'French']
    },
    {
      id: '5',
      name: 'David Park',
      title: 'DevOps & Cloud Engineer',
      skills: ['AWS', 'Docker', 'Kubernetes', 'Terraform', 'CI/CD', 'Monitoring'],
      rating: 4.8,
      reviews: 112,
      completedProjects: 98,
      hourlyRate: 90,
      location: 'Los Angeles, CA',
      availability: 'Available',
      avatar: '☁️',
      description: 'Cloud infrastructure specialist with expertise in AWS and Kubernetes. Experienced in building scalable, secure deployment pipelines.',
      portfolio: [
        { name: 'Microservices Architecture', image: '🏗️', category: 'Architecture' },
        { name: 'Auto-scaling Infrastructure', image: '📈', category: 'Cloud' },
        { name: 'Security Compliance Setup', image: '🔒', category: 'Security' }
      ],
      experience: 'Expert',
      earnings: 156000,
      responseTime: '1 hour',
      languages: ['English', 'Korean']
    },
    {
      id: '6',
      name: 'Lisa Zhang',
      title: 'Product Manager & Strategy',
      skills: ['Product Strategy', 'User Research', 'Agile', 'Analytics', 'Roadmapping', 'Stakeholder Management'],
      rating: 4.6,
      reviews: 64,
      completedProjects: 45,
      hourlyRate: 80,
      location: 'Boston, MA',
      availability: 'Available',
      avatar: '🎯',
      description: 'Strategic product manager with experience launching AI-powered products. Expert in user research and data-driven product decisions.',
      portfolio: [
        { name: 'AI Writing Assistant Launch', image: '✍️', category: 'AI Product' },
        { name: 'E-commerce Analytics Platform', image: '🛍️', category: 'SaaS' },
        { name: 'Mobile App Monetization Strategy', image: '📱', category: 'Mobile' }
      ],
      experience: 'Expert',
      earnings: 112000,
      responseTime: '3 hours',
      languages: ['English', 'Mandarin']
    }
  ]);

  const [projects] = useState<Project[]>([
    {
      id: '1',
      title: 'Build AI-Powered Customer Support Chatbot',
      description: 'Create an intelligent chatbot that can handle customer inquiries, provide product recommendations, and escalate complex issues to human agents.',
      category: 'AI/ML',
      budget: { min: 5000, max: 12000 },
      duration: '4-6 weeks',
      skills: ['Python', 'NLP', 'OpenAI API', 'Flask', 'PostgreSQL'],
      proposals: 23,
      postedDate: '2025-10-28',
      deadline: '2025-12-15',
      client: {
        name: 'TechCorp Solutions',
        rating: 4.8,
        completedProjects: 45
      },
      status: 'Open',
      urgent: false
    },
    {
      id: '2',
      title: 'Develop React Dashboard for AI Analytics',
      description: 'Build a comprehensive dashboard for visualizing AI model performance, user analytics, and business metrics with real-time updates.',
      category: 'Frontend Development',
      budget: { min: 3000, max: 8000 },
      duration: '3-4 weeks',
      skills: ['React', 'TypeScript', 'D3.js', 'REST API', 'Tailwind CSS'],
      proposals: 18,
      postedDate: '2025-10-29',
      deadline: '2025-12-01',
      client: {
        name: 'DataFlow Inc.',
        rating: 4.9,
        completedProjects: 67
      },
      status: 'Open',
      urgent: true
    },
    {
      id: '3',
      title: 'Setup AWS Infrastructure for ML Platform',
      description: 'Design and deploy scalable AWS infrastructure for machine learning platform with auto-scaling, monitoring, and CI/CD pipeline.',
      category: 'DevOps',
      budget: { min: 4000, max: 10000 },
      duration: '2-3 weeks',
      skills: ['AWS', 'Terraform', 'Docker', 'Kubernetes', 'Jenkins'],
      proposals: 31,
      postedDate: '2025-10-30',
      deadline: '2025-11-25',
      client: {
        name: 'MLOps Pro',
        rating: 4.7,
        completedProjects: 34
      },
      status: 'Open',
      urgent: false
    },
    {
      id: '4',
      title: 'Create Product Strategy for AI SaaS',
      description: 'Develop comprehensive product strategy including market research, user personas, feature roadmap, and go-to-market plan for AI-powered SaaS.',
      category: 'Product Management',
      budget: { min: 2500, max: 6000 },
      duration: '2-3 weeks',
      skills: ['Product Strategy', 'Market Research', 'User Research', 'Roadmapping'],
      proposals: 14,
      postedDate: '2025-10-27',
      deadline: '2025-11-20',
      client: {
        name: 'StartupXYZ',
        rating: 4.6,
        completedProjects: 12
      },
      status: 'Open',
      urgent: false
    }
  ]);

  const categories = ['all', 'AI/ML', 'Frontend Development', 'Backend Development', 'DevOps', 'Data Science', 'Product Management', 'UI/UX Design'];

  const filteredFreelancers = freelancers.filter(freelancer => {
    const matchesSearch = freelancer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         freelancer.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         freelancer.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || 
                           freelancer.skills.some(skill => skill.toLowerCase().includes(selectedCategory.toLowerCase()));
    return matchesSearch && matchesCategory;
  });

  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || project.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleHireFreelancer = (freelancer: Freelancer) => {
    alert(`Hire request sent to ${freelancer.name}! We'll notify you when they respond.`);
  };

  const handleSubmitProposal = (project: Project) => {
    alert(`Proposal submitted for "${project.title}"! The client will review your application.`);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Freelancer Marketplace</h1>
          <p className="text-gray-600 mt-2">Connect with top AI developers, designers, and specialists</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
            <Users className="w-4 h-4 mr-1" />
            2,850+ Freelancers
          </div>
          <div className="flex items-center px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
            <Briefcase className="w-4 h-4 mr-1" />
            1,200+ Active Projects
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-lg">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            {[
              { id: 'marketplace', label: 'Freelancer Marketplace', icon: Users },
              { id: 'projects', label: 'Project Listings', icon: Briefcase },
              { id: 'post-project', label: 'Post a Project', icon: Award },
              { id: 'analytics', label: 'Platform Analytics', icon: TrendingUp }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* Freelancer Marketplace */}
          {activeTab === 'marketplace' && (
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search freelancers by name, skills, or expertise..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md"
                >
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category === 'all' ? 'All Categories' : category}
                    </option>
                  ))}
                </select>
                <button className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors flex items-center">
                  <Filter className="w-4 h-4 mr-2" />
                  Filters
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredFreelancers.map((freelancer) => (
                  <div key={freelancer.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="text-2xl">{freelancer.avatar}</div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold">{freelancer.name}</h3>
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            freelancer.availability === 'Available' ? 'bg-green-100 text-green-800' :
                            freelancer.availability === 'Busy' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {freelancer.availability}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500">{freelancer.title}</p>
                        <div className="flex items-center space-x-2 mt-1">
                          <div className="flex items-center">
                            <Star className="w-4 h-4 text-yellow-400 fill-current" />
                            <span className="text-sm font-medium ml-1">{freelancer.rating}</span>
                            <span className="text-sm text-gray-500 ml-1">({freelancer.reviews})</span>
                          </div>
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                            {freelancer.experience}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1 mb-4">
                      {freelancer.skills.slice(0, 4).map((skill) => (
                        <span key={skill} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                          {skill}
                        </span>
                      ))}
                      {freelancer.skills.length > 4 && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                          +{freelancer.skills.length - 4} more
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                      <div>
                        <div className="flex items-center text-gray-500 mb-1">
                          <DollarSign className="w-4 h-4 mr-1" />
                          Hourly Rate
                        </div>
                        <div className="font-semibold">${freelancer.hourlyRate}</div>
                      </div>
                      <div>
                        <div className="flex items-center text-gray-500 mb-1">
                          <Briefcase className="w-4 h-4 mr-1" />
                          Projects
                        </div>
                        <div className="font-semibold">{freelancer.completedProjects}</div>
                      </div>
                      <div>
                        <div className="flex items-center text-gray-500 mb-1">
                          <MapPin className="w-4 h-4 mr-1" />
                          Location
                        </div>
                        <div className="font-semibold text-xs">{freelancer.location}</div>
                      </div>
                      <div>
                        <div className="flex items-center text-gray-500 mb-1">
                          <Clock className="w-4 h-4 mr-1" />
                          Response
                        </div>
                        <div className="font-semibold text-xs">{freelancer.responseTime}</div>
                      </div>
                    </div>

                    <div className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {freelancer.description}
                    </div>

                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleHireFreelancer(freelancer)}
                        disabled={freelancer.availability === 'Busy'}
                        className={`flex-1 px-4 py-2 rounded-md transition-colors ${
                          freelancer.availability === 'Busy'
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            : 'bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                      >
                        Hire Now
                      </button>
                      <button 
                        onClick={() => setSelectedFreelancer(freelancer)}
                        className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                      >
                        View Profile
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Project Listings */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search projects by title, description, or skills..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md"
                >
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category === 'all' ? 'All Categories' : category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-4">
                {filteredProjects.map((project) => (
                  <div key={project.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="text-lg font-semibold">{project.title}</h3>
                          {project.urgent && (
                            <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full font-medium">
                              Urgent
                            </span>
                          )}
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                            {project.category}
                          </span>
                        </div>
                        <p className="text-gray-600 text-sm mb-3">{project.description}</p>
                        
                        <div className="flex flex-wrap gap-1 mb-3">
                          {project.skills.map((skill) => (
                            <span key={skill} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                              {skill}
                            </span>
                          ))}
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <div className="text-gray-500">Budget</div>
                            <div className="font-semibold">${project.budget.min.toLocaleString()} - ${project.budget.max.toLocaleString()}</div>
                          </div>
                          <div>
                            <div className="text-gray-500">Duration</div>
                            <div className="font-semibold">{project.duration}</div>
                          </div>
                          <div>
                            <div className="text-gray-500">Proposals</div>
                            <div className="font-semibold">{project.proposals}</div>
                          </div>
                          <div>
                            <div className="text-gray-500">Deadline</div>
                            <div className="font-semibold">{project.deadline}</div>
                          </div>
                        </div>

                        <div className="flex items-center space-x-4 mt-3 text-sm text-gray-500">
                          <div className="flex items-center">
                            <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                            {project.client.name}
                          </div>
                          <div className="flex items-center">
                            <Star className="w-4 h-4 text-yellow-400 fill-current mr-1" />
                            {project.client.rating} ({project.client.completedProjects} projects)
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between mt-4">
                      <div className="text-sm text-gray-500">
                        Posted {project.postedDate}
                      </div>
                      <button
                        onClick={() => handleSubmitProposal(project)}
                        disabled={project.status !== 'Open'}
                        className={`px-4 py-2 rounded-md transition-colors ${
                          project.status === 'Open'
                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        }`}
                      >
                        Submit Proposal
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Post a Project */}
          {activeTab === 'post-project' && (
            <div className="space-y-6">
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-2">Post a New Project</h2>
                <p className="text-gray-600 mb-6">Describe your project and attract top talent</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">Project Title</label>
                    <input 
                      type="text" 
                      placeholder="e.g., Build AI-Powered Recommendation Engine"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Category</label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option value="">Select Category</option>
                      <option value="ai-ml">AI/Machine Learning</option>
                      <option value="frontend">Frontend Development</option>
                      <option value="backend">Backend Development</option>
                      <option value="devops">DevOps</option>
                      <option value="data">Data Science</option>
                      <option value="product">Product Management</option>
                      <option value="design">UI/UX Design</option>
                    </select>
                  </div>
                </div>

                <div className="mt-6">
                  <label className="block text-sm font-medium mb-2">Project Description</label>
                  <textarea
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={6}
                    placeholder="Describe your project in detail. Include your goals, requirements, timeline, and any specific technologies you want to use..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">Budget Range</label>
                    <div className="flex space-x-2">
                      <input 
                        placeholder="Min ($)" 
                        type="number" 
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <input 
                        placeholder="Max ($)" 
                        type="number" 
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Project Duration</label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option value="">Select Duration</option>
                      <option value="1-2 weeks">1-2 weeks</option>
                      <option value="2-4 weeks">2-4 weeks</option>
                      <option value="1-2 months">1-2 months</option>
                      <option value="3-6 months">3-6 months</option>
                      <option value="6+ months">6+ months</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Project Deadline</label>
                    <input 
                      type="date" 
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="mt-6">
                  <label className="block text-sm font-medium mb-2">Required Skills</label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {['Python', 'React', 'TensorFlow', 'AWS', 'Node.js', 'PostgreSQL'].map((skill) => (
                      <span key={skill} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full cursor-pointer hover:bg-gray-200">
                        {skill} ×
                      </span>
                    ))}
                  </div>
                  <input 
                    placeholder="Add skills separated by commas"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center space-x-4 mt-8">
                  <button className="bg-blue-600 text-white px-8 py-2 rounded-md hover:bg-blue-700 transition-colors">
                    Post Project
                  </button>
                  <button className="px-8 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
                    Save as Draft
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Platform Analytics */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-semibold">Platform Analytics</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-medium text-gray-500">Total Freelancers</h3>
                  </div>
                  <div className="text-2xl font-bold">2,847</div>
                  <p className="text-xs text-green-600">+18% from last month</p>
                </div>
                
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-medium text-gray-500">Active Projects</h3>
                  </div>
                  <div className="text-2xl font-bold">1,203</div>
                  <p className="text-xs text-green-600">+25% from last month</p>
                </div>
                
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-medium text-gray-500">Projects Completed</h3>
                  </div>
                  <div className="text-2xl font-bold">8,456</div>
                  <p className="text-xs text-green-600">+32% from last month</p>
                </div>
                
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-medium text-gray-500">Platform Revenue</h3>
                  </div>
                  <div className="text-2xl font-bold">$2.1M</div>
                  <p className="text-xs text-green-600">+28% from last month</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold mb-4">Top Skills in Demand</h3>
                  <div className="space-y-4">
                    {[
                      { skill: 'Python', demand: 95 },
                      { skill: 'React', demand: 88 },
                      { skill: 'Machine Learning', demand: 82 },
                      { skill: 'AWS', demand: 78 },
                      { skill: 'Node.js', demand: 74 },
                      { skill: 'TensorFlow', demand: 71 }
                    ].map((item) => (
                      <div key={item.skill}>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-sm font-medium">{item.skill}</span>
                          <span className="text-sm text-gray-500">{item.demand}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full"
                            style={{ width: `${item.demand}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold mb-4">Success Stories</h3>
                  <div className="space-y-4">
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <div className="text-lg">🤖</div>
                        <div>
                          <div className="font-semibold text-sm">AI Customer Service Bot</div>
                          <div className="text-xs text-gray-500">3 weeks, $8,500</div>
                        </div>
                      </div>
                      <p className="text-xs text-gray-600">
                        Built intelligent chatbot that reduced support tickets by 60%
                      </p>
                      <div className="flex items-center mt-2">
                        <Star className="w-3 h-3 text-yellow-400 fill-current" />
                        <span className="text-xs ml-1">5.0 rating</span>
                      </div>
                    </div>
                    
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <div className="text-lg">📊</div>
                        <div>
                          <div className="font-semibold text-sm">Analytics Dashboard</div>
                          <div className="text-xs text-gray-500">2 weeks, $6,200</div>
                        </div>
                      </div>
                      <p className="text-xs text-gray-600">
                        Real-time business intelligence platform with ML insights
                      </p>
                      <div className="flex items-center mt-2">
                        <Star className="w-3 h-3 text-yellow-400 fill-current" />
                        <span className="text-xs ml-1">4.9 rating</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Freelancer Details Modal */}
      {selectedFreelancer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Freelancer Profile</h2>
              <button 
                onClick={() => setSelectedFreelancer(null)}
                className="px-3 py-1 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="text-5xl">{selectedFreelancer.avatar}</div>
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-2xl font-semibold">{selectedFreelancer.name}</h3>
                    <span className={`px-3 py-1 text-sm rounded-full ${
                      selectedFreelancer.availability === 'Available' ? 'bg-green-100 text-green-800' :
                      selectedFreelancer.availability === 'Busy' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {selectedFreelancer.availability}
                    </span>
                    <span className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full">
                      {selectedFreelancer.experience}
                    </span>
                  </div>
                  <p className="text-lg text-gray-600 mb-2">{selectedFreelancer.title}</p>
                  <div className="flex items-center space-x-4 mb-3">
                    <div className="flex items-center">
                      <Star className="w-5 h-5 text-yellow-400 fill-current" />
                      <span className="font-semibold ml-1">{selectedFreelancer.rating}</span>
                      <span className="text-gray-500 ml-1">({selectedFreelancer.reviews} reviews)</span>
                    </div>
                    <div className="flex items-center text-gray-500">
                      <MapPin className="w-4 h-4 mr-1" />
                      {selectedFreelancer.location}
                    </div>
                  </div>
                  <p className="text-gray-700">{selectedFreelancer.description}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-green-600">${selectedFreelancer.hourlyRate}</div>
                  <div className="text-sm text-gray-500">per hour</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold">{selectedFreelancer.completedProjects}</div>
                  <div className="text-sm text-gray-500">projects completed</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold">${(selectedFreelancer.earnings / 1000).toFixed(0)}K</div>
                  <div className="text-sm text-gray-500">total earnings</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold">{selectedFreelancer.responseTime}</div>
                  <div className="text-sm text-gray-500">response time</div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Skills & Expertise</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedFreelancer.skills.map((skill) => (
                    <span key={skill} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Languages</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedFreelancer.languages.map((language) => (
                    <span key={language} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full">
                      {language}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Portfolio</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {selectedFreelancer.portfolio.map((item) => (
                    <div key={item.name} className="p-4 border rounded-lg text-center">
                      <div className="text-3xl mb-2">{item.image}</div>
                      <div className="font-medium text-sm">{item.name}</div>
                      <div className="text-xs text-gray-500">{item.category}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => handleHireFreelancer(selectedFreelancer)}
                  disabled={selectedFreelancer.availability === 'Busy'}
                  className={`flex-1 px-4 py-2 rounded-md transition-colors ${
                    selectedFreelancer.availability === 'Busy'
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  Send Job Invitation
                </button>
                <button className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors flex items-center">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Send Message
                </button>
                <button 
                  onClick={() => setSelectedFreelancer(null)}
                  className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FreelancerMarketplace;