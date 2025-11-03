import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Send,
  Mic,
  MicOff,
  Paperclip,
  Image,
  FileText,
  Code,
  Link,
  Settings,
  Search,
  MoreVertical,
  Copy,
  ThumbsUp,
  ThumbsDown,
  RefreshCw,
  Download,
  Share2,
  Bookmark,
  BookmarkCheck,
  Trash2,
  Edit,
  Volume2,
  VolumeX,
  Bot,
  User,
  Sparkles,
  MessageSquare,
  Clock,
  Zap,
  Brain,
  Lightbulb,
  Target,
  TrendingUp,
  BarChart3,
  GitBranch,
  Database,
  Shield,
  Globe,
  Smartphone,
  Watch,
  Monitor,
  Tablet,
  Menu,
  Plus,
  Star,
  History,
  Grid3X3,
  List,
  Filter,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Info,
  HelpCircle,
  Phone,
  Video,
  Camera,
  FileImage,
  File,
  Music,
  Play,
  Pause,
  Square,
  SkipBack,
  SkipForward,
  Volume1,
  Headphones,
  Radio,
  Wifi,
  WifiOff,
  Battery,
  Signal
} from 'lucide-react';

interface Message {
  id: string;
  type: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  status?: 'sending' | 'sent' | 'delivered' | 'read';
  metadata?: {
    confidence?: number;
    sources?: string[];
    actions?: Action[];
    files?: FileAttachment[];
    code?: CodeBlock[];
  };
}

interface Action {
  id: string;
  label: string;
  type: 'api_call' | 'web_search' | 'data_analysis' | 'calculation' | 'translation';
  status: 'pending' | 'completed' | 'failed';
  result?: any;
  timestamp: Date;
}

interface FileAttachment {
  id: string;
  name: string;
  type: 'image' | 'document' | 'audio' | 'video' | 'code';
  size: number;
  url: string;
  thumbnail?: string;
}

interface CodeBlock {
  language: string;
  code: string;
  output?: string;
  isExecutable?: boolean;
}

interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  lastActivity: Date;
  tags: string[];
  isFavorite: boolean;
  category: 'general' | 'technical' | 'creative' | 'research' | 'support';
  model: string;
  context: string[];
}

interface SuggestedAction {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  prompt: string;
  category: 'analysis' | 'creation' | 'calculation' | 'search' | 'coding';
}

interface UsageStats {
  totalMessages: number;
  totalTokens: number;
  dailyUsage: { date: string; messages: number; tokens: number }[];
  popularCategories: { category: string; count: number }[];
  averageResponseTime: number;
  satisfactionScore: number;
}

const AIAssistantInterface: React.FC = () => {
  const [activeTab, setActiveTab] = useState('chat');
  const [currentSession, setCurrentSession] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [viewMode, setViewMode] = useState<'chat' | 'sessions'>('chat');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<FileAttachment[]>([]);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const chatSessions: ChatSession[] = [
    {
      id: '1',
      title: 'DeFi Strategy Analysis',
      messages: [
        {
          id: '1',
          type: 'user',
          content: 'Can you analyze the current DeFi landscape and suggest some profitable yield farming strategies?',
          timestamp: new Date(Date.now() - 1000 * 60 * 30)
        },
        {
          id: '2',
          type: 'assistant',
          content: 'I\'ve analyzed the current DeFi landscape and identified several promising yield farming opportunities. Here\'s my comprehensive analysis:',
          timestamp: new Date(Date.now() - 1000 * 60 * 25),
          metadata: {
            confidence: 0.92,
            sources: ['CoinGecko API', 'DeFiLlama', 'Compound Finance'],
            actions: [
              {
                id: '1',
                label: 'Fetch DeFi protocols data',
                type: 'web_search',
                status: 'completed',
                result: { protocols: 15, totalTVL: '$89.2B' },
                timestamp: new Date(Date.now() - 1000 * 60 * 26)
              }
            ],
            code: [
              {
                language: 'python',
                code: `import requests

# Fetch top DeFi protocols
response = requests.get('https://api.llama.fi/protocols')
protocols = response.json()

# Calculate average APY
total_apy = sum(p['apy'] for p in protocols if p.get('apy'))
avg_apy = total_apy / len(protocols)
print(f"Average APY across protocols: {avg_apy:.2f}%")`,
                output: 'Average APY across protocols: 8.34%'
              }
            ]
          }
        },
        {
          id: '3',
          type: 'user',
          content: 'What about risk assessment for these strategies?',
          timestamp: new Date(Date.now() - 1000 * 60 * 20)
        },
        {
          id: '4',
          type: 'assistant',
          content: 'Here\'s a detailed risk assessment for each strategy...',
          timestamp: new Date(Date.now() - 1000 * 60 * 15)
        }
      ],
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
      lastActivity: new Date(Date.now() - 1000 * 60 * 15),
      tags: ['DeFi', 'Yield Farming', 'Investment'],
      isFavorite: true,
      category: 'technical',
      model: 'GPT-4',
      context: ['previous_conversations', 'user_portfolio']
    },
    {
      id: '2',
      title: 'Smart Contract Audit Questions',
      messages: [
        {
          id: '1',
          type: 'user',
          content: 'What are the common vulnerabilities I should look for when auditing Solidity smart contracts?',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2)
        },
        {
          id: '2',
          type: 'assistant',
          content: 'Let me provide you with a comprehensive checklist of common smart contract vulnerabilities...',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2 + 5000)
        }
      ],
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
      lastActivity: new Date(Date.now() - 1000 * 60 * 60 * 2),
      tags: ['Security', 'Smart Contracts', 'Audit'],
      isFavorite: false,
      category: 'technical',
      model: 'GPT-4',
      context: ['security_database', 'common_vulnerabilities']
    }
  ];

  const suggestedActions: SuggestedAction[] = [
    {
      id: '1',
      label: 'Market Analysis',
      description: 'Analyze current market trends and opportunities',
      icon: <BarChart3 className="h-4 w-4" />,
      prompt: 'Perform a comprehensive analysis of the current cryptocurrency market, including trending tokens, market sentiment, and potential opportunities.',
      category: 'analysis'
    },
    {
      id: '2',
      label: 'Code Review',
      description: 'Review and optimize smart contract code',
      icon: <Code className="h-4 w-4" />,
      prompt: 'Please review this smart contract code for security vulnerabilities, gas optimization opportunities, and best practices.',
      category: 'coding'
    },
    {
      id: '3',
      label: 'Token Economics',
      description: 'Design tokenomics for a new project',
      icon: <TrendingUp className="h-4 w-4" />,
      prompt: 'Help me design a sustainable tokenomics model for my new DeFi project, including supply distribution, vesting schedules, and utility mechanisms.',
      category: 'creation'
    },
    {
      id: '4',
      label: 'Risk Calculator',
      description: 'Calculate investment risks and returns',
      icon: <Target className="h-4 w-4" />,
      prompt: 'Calculate the risk-adjusted returns for my investment portfolio and suggest optimal allocation strategies.',
      category: 'calculation'
    },
    {
      id: '5',
      label: 'Market Research',
      description: 'Research competitors and market trends',
      icon: <Search className="h-4 w-4" />,
      prompt: 'Research the current competitive landscape in the DeFi space, identify key players, and analyze market trends.',
      category: 'search'
    },
    {
      id: '6',
      label: 'White Paper Draft',
      description: 'Generate project white paper sections',
      icon: <FileText className="h-4 w-4" />,
      prompt: 'Help me draft key sections of my project white paper, including technical architecture and tokenomics design.',
      category: 'creation'
    }
  ];

  const usageStats: UsageStats = {
    totalMessages: 1247,
    totalTokens: 890432,
    dailyUsage: [
      { date: '2025-01-29', messages: 45, tokens: 32450 },
      { date: '2025-01-30', messages: 52, tokens: 38720 },
      { date: '2025-01-31', messages: 38, tokens: 28640 },
      { date: '2025-02-01', messages: 61, tokens: 44230 },
      { date: '2025-02-02', messages: 47, tokens: 35890 },
      { date: '2025-02-03', messages: 55, tokens: 41200 },
      { date: '2025-02-04', messages: 63, tokens: 47680 }
    ],
    popularCategories: [
      { category: 'Technical Analysis', count: 345 },
      { category: 'DeFi Strategy', count: 289 },
      { category: 'Smart Contracts', count: 267 },
      { category: 'Market Research', count: 234 },
      { category: 'Tokenomics', count: 112 }
    ],
    averageResponseTime: 1.2,
    satisfactionScore: 4.8
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentSession]);

  const currentChatSession = chatSessions.find(session => session.id === currentSession);

  const handleSendMessage = () => {
    if (!messageInput.trim()) return;

    // Simulate sending message
    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: messageInput,
      timestamp: new Date(),
      status: 'sent'
    };

    // Simulate AI response
    setIsTyping(true);
    setTimeout(() => {
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: 'I understand your question. Let me analyze this and provide you with a comprehensive response. Based on the current market data and your specific requirements, I can offer several approaches...',
        timestamp: new Date(),
        metadata: {
          confidence: 0.89,
          actions: [
            {
              id: '1',
              label: 'Analyze data',
              type: 'data_analysis',
              status: 'completed',
              timestamp: new Date()
            }
          ]
        }
      };
      setIsTyping(false);
      setMessageInput('');
    }, 2000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const renderMessage = (message: Message) => {
    const isUser = message.type === 'user';
    
    return (
      <div key={message.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
        <div className={`flex items-start space-x-3 max-w-4xl ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}>
          <Avatar className="h-8 w-8">
            <AvatarFallback className={isUser ? 'bg-blue-600 text-white' : 'bg-gradient-to-br from-purple-600 to-blue-600 text-white'}>
              {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
            </AvatarFallback>
          </Avatar>
          <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
            <div className={`rounded-2xl px-4 py-3 max-w-2xl ${
              isUser 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-100 text-gray-900 border'
            }`}>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
              
              {message.metadata?.code && (
                <div className="mt-3 space-y-2">
                  {message.metadata.code.map((codeBlock, index) => (
                    <div key={index} className="bg-gray-800 text-gray-100 p-3 rounded-lg overflow-x-auto">
                      <div className="flex justify-between items-center mb-2">
                        <Badge variant="outline" className="text-xs">
                          {codeBlock.language}
                        </Badge>
                        <div className="flex space-x-2">
                          <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                            <Copy className="h-3 w-3" />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                            <Play className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <pre className="text-xs overflow-x-auto">
                        <code>{codeBlock.code}</code>
                      </pre>
                      {codeBlock.output && (
                        <div className="mt-2 p-2 bg-gray-700 rounded text-xs">
                          <div className="text-green-400 mb-1">Output:</div>
                          <code>{codeBlock.output}</code>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {message.metadata?.actions && (
                <div className="mt-3 space-y-2">
                  {message.metadata.actions.map((action) => (
                    <div key={action.id} className="flex items-center space-x-2 text-xs">
                      <div className={`w-2 h-2 rounded-full ${
                        action.status === 'completed' ? 'bg-green-500' :
                        action.status === 'failed' ? 'bg-red-500' :
                        'bg-yellow-500'
                      }`} />
                      <span>{action.label}</span>
                      {action.status === 'completed' && action.result && (
                        <Badge variant="outline" className="text-xs">
                          {typeof action.result === 'object' ? JSON.stringify(action.result) : action.result}
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {message.metadata?.confidence && (
                <div className="mt-2 flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${
                    message.metadata.confidence >= 0.8 ? 'bg-green-500' :
                    message.metadata.confidence >= 0.6 ? 'bg-yellow-500' :
                    'bg-red-500'
                  }`} />
                  <span className="text-xs opacity-75">
                    Confidence: {Math.round(message.metadata.confidence * 100)}%
                  </span>
                </div>
              )}
            </div>
            
            <div className={`flex items-center space-x-2 mt-1 text-xs text-gray-500 ${
              isUser ? 'flex-row-reverse space-x-reverse' : ''
            }`}>
              <span>{message.timestamp.toLocaleTimeString()}</span>
              {message.status && (
                <div className="flex items-center space-x-1">
                  {message.status === 'sent' && <CheckCircle2 className="h-3 w-3" />}
                  {message.status === 'delivered' && <CheckCircle2 className="h-3 w-3" />}
                  {message.status === 'read' && <CheckCircle2 className="h-3 w-3 text-blue-500" />}
                </div>
              )}
            </div>

            {!isUser && (
              <div className="flex items-center space-x-1 mt-2">
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                  <ThumbsUp className="h-3 w-3" />
                </Button>
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                  <ThumbsDown className="h-3 w-3" />
                </Button>
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                  <Copy className="h-3 w-3" />
                </Button>
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                  <Share2 className="h-3 w-3" />
                </Button>
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                  <Bookmark className="h-3 w-3" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b bg-white">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
              <Bot className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-semibold">AI Assistant</h1>
              <p className="text-sm text-gray-600">Your intelligent DeFi and crypto companion</p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-sm text-gray-600">Online</span>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsVoiceEnabled(!isVoiceEnabled)}
              className={isVoiceEnabled ? 'bg-green-100 text-green-700' : ''}
            >
              {isVoiceEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsSoundEnabled(!isSoundEnabled)}
              className={isSoundEnabled ? 'bg-blue-100 text-blue-700' : ''}
            >
              <Volume1 className="h-4 w-4" />
            </Button>
          </div>
          
          <Button variant="ghost" size="sm">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <TabsList className="grid w-full grid-cols-5 mx-4 mt-4">
          <TabsTrigger value="chat">Chat</TabsTrigger>
          <TabsTrigger value="sessions">Sessions</TabsTrigger>
          <TabsTrigger value="actions">Quick Actions</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="chat" className="flex-1 flex flex-col m-4 space-y-4">
          <div className="flex-1 flex space-x-4">
            {/* Main Chat Area */}
            <div className="flex-1 flex flex-col">
              <Card className="flex-1 flex flex-col">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">
                        {currentChatSession?.title || 'New Conversation'}
                      </CardTitle>
                      <CardDescription>
                        {currentChatSession?.model || 'GPT-4'} • Active now
                      </CardDescription>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button variant="ghost" size="sm">
                        <Share2 className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="flex-1 flex flex-col p-0">
                  {/* Messages Area */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {currentChatSession?.messages.map(renderMessage) || (
                      <div className="flex items-center justify-center h-full">
                        <div className="text-center space-y-4">
                          <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-blue-600 rounded-full flex items-center justify-center mx-auto">
                            <Sparkles className="h-8 w-8 text-white" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold">Start a new conversation</h3>
                            <p className="text-gray-600">Ask me anything about DeFi, trading, or cryptocurrency</p>
                          </div>
                          <div className="grid grid-cols-2 gap-2 max-w-md">
                            {suggestedActions.slice(0, 4).map((action) => (
                              <Button
                                key={action.id}
                                variant="outline"
                                className="h-auto p-3 text-left justify-start"
                              >
                                <div className="flex items-start space-x-2">
                                  {action.icon}
                                  <div>
                                    <div className="font-medium text-sm">{action.label}</div>
                                    <div className="text-xs text-gray-500">{action.description}</div>
                                  </div>
                                </div>
                              </Button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {isTyping && (
                      <div className="flex items-start space-x-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-gradient-to-br from-purple-600 to-blue-600 text-white">
                            <Bot className="h-4 w-4" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="bg-gray-100 rounded-2xl px-4 py-3">
                          <div className="flex space-x-1">
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                          </div>
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>
                  
                  {/* Input Area */}
                  <div className="border-t p-4">
                    <div className="flex items-end space-x-2">
                      <div className="flex-1">
                        <div className="relative">
                          <Textarea
                            placeholder="Type your message..."
                            value={messageInput}
                            onChange={(e) => setMessageInput(e.target.value)}
                            onKeyPress={handleKeyPress}
                            className="min-h-[60px] max-h-32 resize-none pr-12"
                            rows={1}
                          />
                          <div className="absolute bottom-2 right-2 flex space-x-1">
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <Paperclip className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <Image className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                          <div className="flex items-center space-x-4">
                            <span>Press Enter to send, Shift+Enter for new line</span>
                            {isVoiceEnabled && (
                              <div className="flex items-center space-x-1">
                                <Mic className="h-3 w-3" />
                                <span>Voice enabled</span>
                              </div>
                            )}
                          </div>
                          <div className="flex items-center space-x-1">
                            <Zap className="h-3 w-3" />
                            <span>GPT-4</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-col space-y-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => setIsRecording(!isRecording)}
                        >
                          {isRecording ? <MicOff className="h-4 w-4 text-red-500" /> : <Mic className="h-4 w-4" />}
                        </Button>
                        <Button
                          onClick={handleSendMessage}
                          disabled={!messageInput.trim() || isTyping}
                          className="h-8 w-8 p-0"
                        >
                          <Send className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="w-80 space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {suggestedActions.map((action) => (
                    <Button
                      key={action.id}
                      variant="ghost"
                      className="w-full justify-start h-auto p-3"
                      onClick={() => setMessageInput(action.prompt)}
                    >
                      <div className="flex items-start space-x-2">
                        {action.icon}
                        <div className="text-left">
                          <div className="font-medium text-sm">{action.label}</div>
                          <div className="text-xs text-gray-500">{action.description}</div>
                        </div>
                      </div>
                    </Button>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Recent Sessions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {chatSessions.slice(0, 3).map((session) => (
                    <div
                      key={session.id}
                      className="p-2 rounded-lg hover:bg-gray-50 cursor-pointer border"
                      onClick={() => setCurrentSession(session.id)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="font-medium text-sm truncate">{session.title}</div>
                          <div className="text-xs text-gray-500">
                            {session.messages.length} messages • {session.lastActivity.toLocaleDateString()}
                          </div>
                        </div>
                        {session.isFavorite && <BookmarkCheck className="h-4 w-4 text-yellow-500" />}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Usage Today</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">47</div>
                    <div className="text-xs text-gray-600">Messages</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-semibold">1.2s</div>
                    <div className="text-xs text-gray-600">Avg Response</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-semibold">4.8★</div>
                    <div className="text-xs text-gray-600">Satisfaction</div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="sessions" className="m-4">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold">Chat Sessions</h2>
                <p className="text-gray-600">Manage your conversation history</p>
              </div>
              <div className="flex items-center space-x-2">
                <Button variant="outline" size="sm">
                  <Filter className="h-4 w-4 mr-2" />
                  Filter
                </Button>
                <Button variant="outline" size="sm">
                  <Grid3X3 className="h-4 w-4" />
                </Button>
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  New Session
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {chatSessions.map((session) => (
                <Card key={session.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg line-clamp-2">{session.title}</CardTitle>
                      {session.isFavorite && (
                        <BookmarkCheck className="h-4 w-4 text-yellow-500 flex-shrink-0" />
                      )}
                    </div>
                    <CardDescription>
                      {session.model} • {session.category}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="text-sm text-gray-600">
                        {session.messages.length} messages
                      </div>
                      <div className="text-xs text-gray-500">
                        Last active: {session.lastActivity.toLocaleString()}
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-1">
                      {session.tags.slice(0, 3).map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                      {session.tags.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{session.tags.length - 3}
                        </Badge>
                      )}
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="sm">
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Share2 className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="h-3 w-3 text-red-500" />
                        </Button>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => setCurrentSession(session.id)}
                      >
                        Open Chat
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="actions" className="m-4">
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold">Quick Actions</h2>
              <p className="text-gray-600">Pre-built prompts for common tasks</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {suggestedActions.map((action) => (
                <Card key={action.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      {action.icon}
                      <span>{action.label}</span>
                    </CardTitle>
                    <CardDescription>{action.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="capitalize">
                        {action.category}
                      </Badge>
                      <Button
                        size="sm"
                        onClick={() => {
                          setMessageInput(action.prompt);
                          setActiveTab('chat');
                        }}
                      >
                        Use Prompt
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="m-4">
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold">Usage Analytics</h2>
              <p className="text-gray-600">Track your AI assistant usage and performance</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Messages</p>
                      <p className="text-3xl font-bold text-gray-900">{usageStats.totalMessages.toLocaleString()}</p>
                    </div>
                    <MessageSquare className="h-8 w-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Tokens</p>
                      <p className="text-3xl font-bold text-gray-900">{(usageStats.totalTokens / 1000).toFixed(0)}K</p>
                    </div>
                    <Zap className="h-8 w-8 text-yellow-600" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Avg Response Time</p>
                      <p className="text-3xl font-bold text-gray-900">{usageStats.averageResponseTime}s</p>
                    </div>
                    <Clock className="h-8 w-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Satisfaction</p>
                      <p className="text-3xl font-bold text-gray-900">{usageStats.satisfactionScore}★</p>
                    </div>
                    <Star className="h-8 w-8 text-orange-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Daily Usage</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {usageStats.dailyUsage.map((day) => (
                      <div key={day.date} className="flex items-center justify-between">
                        <div className="text-sm">{new Date(day.date).toLocaleDateString()}</div>
                        <div className="flex items-center space-x-4">
                          <div className="text-sm font-medium">{day.messages} messages</div>
                          <div className="text-xs text-gray-500">{day.tokens.toLocaleString()} tokens</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Popular Categories</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {usageStats.popularCategories.map((category) => (
                      <div key={category.category} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span>{category.category}</span>
                          <span>{category.count}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full"
                            style={{ width: `${(category.count / 345) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="settings" className="m-4">
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold">Settings</h2>
              <p className="text-gray-600">Customize your AI assistant experience</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Model Preferences</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Default Model</label>
                    <select className="w-full p-2 border rounded-lg">
                      <option>GPT-4 Turbo</option>
                      <option>GPT-4</option>
                      <option>GPT-3.5 Turbo</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Response Style</label>
                    <select className="w-full p-2 border rounded-lg">
                      <option>Balanced</option>
                      <option>Creative</option>
                      <option>Precise</option>
                      <option>Concise</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Show confidence scores</span>
                    <Button variant="outline" size="sm">
                      Enabled
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Voice & Audio</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Voice responses</span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsVoiceEnabled(!isVoiceEnabled)}
                    >
                      {isVoiceEnabled ? 'Enabled' : 'Disabled'}
                    </Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Sound notifications</span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsSoundEnabled(!isSoundEnabled)}
                    >
                      {isSoundEnabled ? 'Enabled' : 'Disabled'}
                    </Button>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Voice Speed</label>
                    <input type="range" min="0.5" max="2" step="0.1" defaultValue="1" className="w-full" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Privacy & Data</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Save conversation history</span>
                    <Button variant="outline" size="sm">Enabled</Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Use data for training</span>
                    <Button variant="outline" size="sm">Disabled</Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Share analytics</span>
                    <Button variant="outline" size="sm">Enabled</Button>
                  </div>
                  <Button variant="outline" className="w-full">
                    Export Data
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Shortcuts & Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Send message</label>
                    <div className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                      Enter
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">New line</label>
                    <div className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                      Shift + Enter
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Voice input</label>
                    <div className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                      Click microphone
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AIAssistantInterface;