
import React, { useState, useEffect, createContext, useContext } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  BookOpen, 
  Search, 
  PlusCircle, 
  MessageSquare, 
  User as UserIcon, 
  LogOut, 
  Menu, 
  X, 
  ChevronRight,
  Filter,
  Trash2,
  Mail,
  Smartphone,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { User, Book, Message, Faculty } from './types';
import { FACULTIES, APP_THEME } from './constants';

// --- Context and State Management ---
interface AppState {
  currentUser: User | null;
  books: Book[];
  messages: Message[];
  login: (email: string, pass: string) => Promise<boolean>;
  logout: () => void;
  register: (user: Partial<User>) => Promise<void>;
  verifyEmail: (userId: string) => void;
  addBook: (book: Omit<Book, 'id' | 'createdAt' | 'sellerId' | 'sellerName'>) => void;
  deleteBook: (bookId: string) => void;
  sendMessage: (msg: Omit<Message, 'id' | 'timestamp'>) => void;
}

const AppContext = createContext<AppState | undefined>(undefined);

const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
};

// --- Mock Initial Data ---
const MOCK_BOOKS: Book[] = [
  {
    id: '1',
    sellerId: 's1',
    sellerName: 'Ahmad Daniel',
    title: 'Introduction to Military Engineering',
    author: 'Maj. Gen. Dr. Steven',
    subjectCode: 'ME1013',
    price: 45.00,
    condition: 'Good condition, some highlights on chapter 2.',
    faculty: Faculty.FK,
    bookImageUrl: 'https://picsum.photos/seed/book1/400/600',
    qrCodeImageUrl: 'https://picsum.photos/seed/qr1/300/300',
    createdAt: Date.now() - 86400000
  },
  {
    id: '2',
    sellerId: 's2',
    sellerName: 'Siti Nurhaliza',
    title: 'Advanced Defence Science',
    author: 'Prof. Kamarul',
    subjectCode: 'DS3024',
    price: 60.00,
    condition: 'Like new, no scratches.',
    faculty: Faculty.FSTP,
    bookImageUrl: 'https://picsum.photos/seed/book2/400/600',
    qrCodeImageUrl: 'https://picsum.photos/seed/qr2/300/300',
    createdAt: Date.now() - 172800000
  }
];

// --- Layout Component ---
const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, logout } = useApp();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const navLinks = [
    { name: 'Browse', path: '/', icon: <Search size={20} /> },
    { name: 'Sell Book', path: '/sell', icon: <PlusCircle size={20} /> },
    { name: 'My Chats', path: '/chats', icon: <MessageSquare size={20} /> },
    { name: 'Profile', path: '/profile', icon: <UserIcon size={20} /> },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-blue-900 text-white shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2">
            <BookOpen className="text-yellow-500" size={32} />
            <span className="text-xl font-bold tracking-tight">Rebook UPNM</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-6">
            {navLinks.map(link => (
              <Link 
                key={link.path} 
                to={link.path} 
                className={`flex items-center space-x-1 hover:text-yellow-400 transition-colors ${location.pathname === link.path ? 'text-yellow-400 font-semibold' : ''}`}
              >
                {link.icon}
                <span>{link.name}</span>
              </Link>
            ))}
            {currentUser && (
              <button onClick={() => { logout(); navigate('/login'); }} className="flex items-center space-x-1 hover:text-red-400">
                <LogOut size={20} />
                <span>Logout</span>
              </button>
            )}
          </nav>

          {/* Mobile Menu Toggle */}
          <button className="md:hidden p-2" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>

        {/* Mobile Nav */}
        {isMenuOpen && (
          <div className="md:hidden bg-blue-800 border-t border-blue-700 animate-in slide-in-from-top duration-300">
            <div className="px-4 py-4 space-y-4">
              {navLinks.map(link => (
                <Link 
                  key={link.path} 
                  to={link.path} 
                  className="flex items-center space-x-3 text-lg py-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.icon}
                  <span>{link.name}</span>
                </Link>
              ))}
              {currentUser && (
                <button 
                  onClick={() => { logout(); navigate('/login'); setIsMenuOpen(false); }} 
                  className="flex items-center space-x-3 text-lg py-2 text-red-300 w-full text-left"
                >
                  <LogOut size={20} />
                  <span>Logout</span>
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-grow container mx-auto px-4 py-6">
        {children}
      </main>

      <footer className="bg-gray-100 border-t py-8 mt-auto">
        <div className="container mx-auto px-4 text-center text-gray-600">
          <p className="font-semibold mb-2">Rebook UPNM &copy; {new Date().getFullYear()}</p>
          <p className="text-sm">Connecting students through sustainable textbook circulation.</p>
        </div>
      </footer>
    </div>
  );
};

// --- Pages ---

const HomePage = () => {
  const { books } = useApp();
  const [selectedFaculty, setSelectedFaculty] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBooks = books.filter(book => {
    const matchesFaculty = selectedFaculty === 'All' || book.faculty === selectedFaculty;
    const matchesSearch = book.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          book.subjectCode.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFaculty && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-900 to-blue-700 rounded-2xl p-8 text-white shadow-xl mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-4">Find Your Next Semester's Books</h1>
        <div className="relative max-w-2xl">
          <input 
            type="text" 
            placeholder="Search by title or subject code (e.g., ME101)..." 
            className="w-full pl-12 pr-4 py-4 rounded-xl text-gray-900 focus:ring-4 focus:ring-yellow-500/50 outline-none transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Search className="absolute left-4 top-4 text-gray-400" size={24} />
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Filters */}
        <div className="w-full md:w-64 space-y-4">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <h3 className="font-bold flex items-center mb-4 text-gray-800">
              <Filter size={18} className="mr-2" />
              Faculties
            </h3>
            <div className="space-y-2">
              <button 
                onClick={() => setSelectedFaculty('All')}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${selectedFaculty === 'All' ? 'bg-blue-100 text-blue-700 font-medium' : 'hover:bg-gray-50'}`}
              >
                All Faculties
              </button>
              {FACULTIES.map(f => (
                <button 
                  key={f}
                  onClick={() => setSelectedFaculty(f)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${selectedFaculty === f ? 'bg-blue-100 text-blue-700 font-medium' : 'hover:bg-gray-50'}`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Book Grid */}
        <div className="flex-grow">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBooks.map(book => (
              <div key={book.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow group">
                <Link to={`/book/${book.id}`}>
                  <div className="aspect-[4/5] relative overflow-hidden bg-gray-200">
                    <img 
                      src={book.bookImageUrl} 
                      alt={book.title} 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute top-2 right-2 bg-white/90 backdrop-blur px-2 py-1 rounded-lg text-xs font-bold text-blue-900 shadow-sm">
                      {book.subjectCode}
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-lg line-clamp-1 mb-1 group-hover:text-blue-700 transition-colors">{book.title}</h3>
                    <p className="text-gray-500 text-sm mb-3">By {book.author}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xl font-bold text-blue-900">RM {book.price.toFixed(2)}</span>
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">{book.condition.split(' ')[0]}</span>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
          {filteredBooks.length === 0 && (
            <div className="text-center py-20 bg-gray-50 rounded-2xl">
              <BookOpen className="mx-auto text-gray-300 mb-4" size={48} />
              <h3 className="text-xl font-medium text-gray-500">No books found in this category</h3>
              <p className="text-gray-400 mt-1">Try a different search or faculty filter.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const BookDetailsPage = () => {
  const { id } = useParams();
  const { books, currentUser, sendMessage } = useApp();
  const navigate = useNavigate();
  const book = books.find(b => b.id === id);
  const [showQR, setShowQR] = useState(false);

  if (!book) return <div className="text-center py-20">Book not found.</div>;

  const handleStartChat = () => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    // Initiating a placeholder chat to route to chats
    navigate(`/chats?bookId=${book.id}&sellerId=${book.sellerId}`);
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="flex flex-col md:flex-row gap-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div className="w-full md:w-1/2">
          <img src={book.bookImageUrl} alt={book.title} className="w-full rounded-xl shadow-lg border" />
        </div>
        <div className="w-full md:w-1/2 space-y-6">
          <div>
            <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium mb-2">{book.faculty}</span>
            <h1 className="text-3xl font-bold text-gray-900">{book.title}</h1>
            <p className="text-xl text-gray-600">By {book.author}</p>
          </div>

          <div className="flex items-center space-x-4">
            <span className="text-4xl font-bold text-blue-900">RM {book.price.toFixed(2)}</span>
            <span className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-sm font-semibold uppercase tracking-wide">Available</span>
          </div>

          <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
            <h4 className="font-bold text-gray-700 mb-2">Subject Code</h4>
            <p className="text-gray-600">{book.subjectCode}</p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-gray-700">Condition</h4>
            <p className="text-gray-600">{book.condition}</p>
          </div>

          <div className="space-y-4 pt-4">
            {showQR ? (
              <div className="p-4 border-2 border-dashed border-yellow-500 rounded-xl bg-yellow-50">
                <p className="text-center font-bold text-yellow-700 mb-4">Seller's Payment QR</p>
                <img src={book.qrCodeImageUrl} alt="Payment QR" className="w-48 mx-auto shadow-md" />
                <button 
                  onClick={() => setShowQR(false)}
                  className="mt-4 w-full py-2 text-yellow-700 font-medium hover:underline"
                >
                  Hide QR Code
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setShowQR(true)}
                className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-yellow-500/20 transition-all transform active:scale-95 flex items-center justify-center space-x-2"
              >
                <Smartphone />
                <span>Pay via Seller QR</span>
              </button>
            )}

            <button 
              onClick={handleStartChat}
              className="w-full bg-blue-900 hover:bg-blue-800 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-900/20 transition-all transform active:scale-95 flex items-center justify-center space-x-2"
            >
              <MessageSquare />
              <span>Chat with Seller ({book.sellerName})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const SellBookPage = () => {
  const { currentUser, addBook } = useApp();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    subjectCode: '',
    price: '',
    condition: '',
    faculty: Faculty.FK,
    bookImage: null as File | null,
    qrCodeImage: null as File | null
  });
  const [previews, setPreviews] = useState({ book: '', qr: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!currentUser) return <Navigate to="/login" />;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'book' | 'qr') => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, [type === 'book' ? 'bookImage' : 'qrCodeImage']: file }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviews(prev => ({ ...prev, [type]: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.bookImage || !formData.qrCodeImage) {
      alert("Please upload both images.");
      return;
    }
    setIsSubmitting(true);
    
    // Simulate upload and process
    setTimeout(() => {
      addBook({
        title: formData.title,
        author: formData.author,
        subjectCode: formData.subjectCode,
        price: parseFloat(formData.price),
        condition: formData.condition,
        faculty: formData.faculty,
        bookImageUrl: previews.book || 'https://picsum.photos/400/600',
        qrCodeImageUrl: previews.qr || 'https://picsum.photos/300/300'
      });
      setIsSubmitting(false);
      navigate('/');
    }, 1500);
  };

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <h1 className="text-3xl font-bold text-blue-900 mb-6 flex items-center">
          <PlusCircle className="mr-3" /> List a New Book
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">Book Title</label>
              <input 
                required
                type="text" 
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="e.g. Engineering Mathematics"
                value={formData.title}
                onChange={e => setFormData(f => ({ ...f, title: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">Author</label>
              <input 
                required
                type="text" 
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="e.g. K.A. Stroud"
                value={formData.author}
                onChange={e => setFormData(f => ({ ...f, author: e.target.value }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">Subject Code</label>
              <input 
                required
                type="text" 
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="e.g. FK2012"
                value={formData.subjectCode}
                onChange={e => setFormData(f => ({ ...f, subjectCode: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">Price (RM)</label>
              <input 
                required
                type="number" 
                step="0.01"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="e.g. 50.00"
                value={formData.price}
                onChange={e => setFormData(f => ({ ...f, price: e.target.value }))}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700">Faculty</label>
            <select 
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all bg-white"
              value={formData.faculty}
              onChange={e => setFormData(f => ({ ...f, faculty: e.target.value as Faculty }))}
            >
              {FACULTIES.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700">Book Condition</label>
            <textarea 
              required
              rows={3}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              placeholder="Describe the condition, highlight notes, or damage..."
              value={formData.condition}
              onChange={e => setFormData(f => ({ ...f, condition: e.target.value }))}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <label className="block text-sm font-semibold text-gray-700">Book Photo</label>
              <div className="relative border-2 border-dashed border-gray-200 rounded-2xl p-4 flex flex-col items-center justify-center hover:bg-gray-50 transition-colors cursor-pointer group">
                <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={e => handleFileChange(e, 'book')} />
                {previews.book ? (
                  <img src={previews.book} alt="Preview" className="h-40 object-cover rounded-lg" />
                ) : (
                  <>
                    <BookOpen size={48} className="text-gray-300 group-hover:text-blue-500" />
                    <span className="text-xs text-gray-500 mt-2">Click to upload book cover</span>
                  </>
                )}
              </div>
            </div>
            <div className="space-y-4">
              <label className="block text-sm font-semibold text-gray-700">Payment QR Code</label>
              <div className="relative border-2 border-dashed border-gray-200 rounded-2xl p-4 flex flex-col items-center justify-center hover:bg-gray-50 transition-colors cursor-pointer group">
                <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={e => handleFileChange(e, 'qr')} />
                {previews.qr ? (
                  <img src={previews.qr} alt="Preview" className="h-40 object-cover rounded-lg" />
                ) : (
                  <>
                    <Smartphone size={48} className="text-gray-300 group-hover:text-yellow-500" />
                    <span className="text-xs text-gray-500 mt-2">Click to upload DuitNow/e-wallet QR</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <button 
            type="submit"
            disabled={isSubmitting}
            className={`w-full py-4 rounded-xl font-bold text-white shadow-xl transition-all transform active:scale-95 flex items-center justify-center space-x-2 ${isSubmitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-900 hover:bg-blue-800 shadow-blue-900/20'}`}
          >
            {isSubmitting ? (
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
            ) : (
              <>
                <PlusCircle size={24} />
                <span>List Book for Sale</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

const LoginPage = () => {
  const { login } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const success = await login(email, password);
    if (success) {
      navigate('/');
    } else {
      setError('Invalid email or password.');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-20">
      <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 text-center">
        <BookOpen className="mx-auto text-blue-900 mb-4" size={48} />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Welcome Back</h1>
        <p className="text-gray-500 mb-8">Login to your Rebook UPNM account</p>

        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-6 flex items-center justify-center">
          <AlertCircle size={16} className="mr-2" /> {error}
        </div>}

        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700">Email Address</label>
            <input 
              required
              type="email" 
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="student@upnm.edu.my"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700">Password</label>
            <input 
              required
              type="password" 
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>
          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-blue-900 text-white font-bold py-4 rounded-xl shadow-lg hover:bg-blue-800 transition-all active:scale-95 disabled:bg-gray-400"
          >
            {loading ? 'Logging in...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-8 text-sm text-gray-500">
          Don't have an account? <Link to="/register" className="text-blue-900 font-bold hover:underline">Register now</Link>
        </p>
      </div>
    </div>
  );
};

const RegisterPage = () => {
  const { register } = useApp();
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: form, 2: verification simulation
  const [formData, setFormData] = useState({
    fullName: '',
    matricNumber: '',
    email: '',
    password: '',
    phoneNumber: '',
    faculty: Faculty.FK
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await register(formData);
    setStep(2);
  };

  if (step === 2) {
    return (
      <div className="max-w-md mx-auto py-20 text-center">
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <Mail size={40} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Verify Your Email</h1>
          <p className="text-gray-500 mb-8">
            We've sent a verification link to <strong>{formData.email}</strong>. Please check your inbox and confirm your registration.
          </p>
          <button 
            onClick={() => navigate('/login')}
            className="w-full bg-blue-900 text-white font-bold py-4 rounded-xl shadow-lg hover:bg-blue-800 transition-all active:scale-95"
          >
            Go to Login
          </button>
          <button className="mt-4 text-sm text-gray-400 hover:text-blue-900 underline">Resend Verification Email</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto py-8">
      <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
        <h1 className="text-2xl font-bold text-blue-900 mb-2">Join Rebook UPNM</h1>
        <p className="text-gray-500 mb-8">Start buying and selling used textbooks within your campus.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700">Full Name</label>
            <input required type="text" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Ahmad Bin Ali" value={formData.fullName} onChange={e => setFormData(f => ({...f, fullName: e.target.value}))} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700">Matric Number</label>
              <input required type="text" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="2023123456" value={formData.matricNumber} onChange={e => setFormData(f => ({...f, matricNumber: e.target.value}))} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700">Phone Number</label>
              <input required type="text" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="012-3456789" value={formData.phoneNumber} onChange={e => setFormData(f => ({...f, phoneNumber: e.target.value}))} />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700">Faculty</label>
            <select className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none bg-white" value={formData.faculty} onChange={e => setFormData(f => ({...f, faculty: e.target.value as Faculty}))}>
              {FACULTIES.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700">Email Address (UPNM student email)</label>
            <input required type="email" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="name@upnm.edu.my" value={formData.email} onChange={e => setFormData(f => ({...f, email: e.target.value}))} />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700">Password</label>
            <input required type="password" title="At least 6 characters" minLength={6} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="••••••••" value={formData.password} onChange={e => setFormData(f => ({...f, password: e.target.value}))} />
          </div>

          <button type="submit" className="w-full bg-blue-900 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-900/20 hover:bg-blue-800 transition-all active:scale-95 mt-4">
            Create Account
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-gray-500">
          Already have an account? <Link to="/login" className="text-blue-900 font-bold hover:underline">Sign In</Link>
        </p>
      </div>
    </div>
  );
};

const ChatPage = () => {
  const { currentUser, messages, sendMessage, books } = useApp();
  const [searchParams] = useSearchParams();
  const bookId = searchParams.get('bookId');
  const targetId = searchParams.get('sellerId');
  
  const [activeSession, setActiveSession] = useState<string | null>(targetId);
  const [activeBookId, setActiveBookId] = useState<string | null>(bookId);
  const [inputText, setInputText] = useState('');

  if (!currentUser) return <Navigate to="/login" />;

  // Filter messages for active session
  const activeMessages = messages.filter(m => 
    (m.senderId === currentUser.id && m.receiverId === activeSession && m.bookId === activeBookId) ||
    (m.receiverId === currentUser.id && m.senderId === activeSession && m.bookId === activeBookId)
  ).sort((a, b) => a.timestamp - b.timestamp);

  // Group messages by participants to show sessions on sidebar
  const sessions: any[] = [];
  const seenSessions = new Set();
  messages.forEach(m => {
    const otherId = m.senderId === currentUser.id ? m.receiverId : m.senderId;
    const sessionKey = `${otherId}-${m.bookId}`;
    if (!seenSessions.has(sessionKey)) {
      seenSessions.add(sessionKey);
      const book = books.find(b => b.id === m.bookId);
      sessions.push({
        participantId: otherId,
        bookId: m.bookId,
        bookTitle: book?.title || 'Unknown Book',
        lastMessage: m.text,
        timestamp: m.timestamp
      });
    }
  });

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeSession || !activeBookId) return;
    sendMessage({
      senderId: currentUser.id,
      receiverId: activeSession,
      bookId: activeBookId,
      text: inputText
    });
    setInputText('');
  };

  return (
    <div className="h-[calc(100vh-10rem)] flex bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Sidebar */}
      <div className="w-1/3 border-r overflow-y-auto">
        <div className="p-4 border-b bg-gray-50">
          <h2 className="font-bold text-gray-800 flex items-center">
            <MessageSquare size={18} className="mr-2" /> Messages
          </h2>
        </div>
        <div className="divide-y">
          {sessions.length === 0 && !activeSession && (
            <div className="p-8 text-center text-gray-400">No active chats</div>
          )}
          {/* If redirected from book page with no history yet */}
          {activeSession && !sessions.find(s => s.participantId === activeSession && s.bookId === activeBookId) && (
             <div className="p-4 bg-blue-50 border-l-4 border-blue-900">
               <p className="text-xs font-bold text-blue-900 uppercase">New Chat</p>
               <p className="font-semibold text-gray-800">Negotiation for Book</p>
             </div>
          )}
          {sessions.map((s, idx) => (
            <button 
              key={idx}
              onClick={() => { setActiveSession(s.participantId); setActiveBookId(s.bookId); }}
              className={`w-full text-left p-4 hover:bg-gray-50 transition-colors ${activeSession === s.participantId && activeBookId === s.bookId ? 'bg-blue-50' : ''}`}
            >
              <div className="flex justify-between items-start mb-1">
                <span className="font-bold text-gray-900 truncate">Buyer/Seller</span>
                <span className="text-[10px] text-gray-400">{new Date(s.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              <p className="text-sm text-blue-800 font-medium truncate mb-1">{s.bookTitle}</p>
              <p className="text-xs text-gray-500 truncate">{s.lastMessage}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Main Chat */}
      <div className="flex-grow flex flex-col">
        {activeSession ? (
          <>
            <div className="p-4 border-b flex justify-between items-center bg-gray-50">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center font-bold text-blue-900">
                  U
                </div>
                <div>
                  <h3 className="font-bold text-gray-800">Student Marketplace User</h3>
                  <p className="text-xs text-green-600 font-medium flex items-center">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-1"></span> Online
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex-grow p-4 overflow-y-auto space-y-4 bg-[#f0f2f5]">
              {activeMessages.map(m => (
                <div key={m.id} className={`flex ${m.senderId === currentUser.id ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[75%] px-4 py-2 rounded-2xl shadow-sm text-sm ${m.senderId === currentUser.id ? 'bg-blue-900 text-white rounded-br-none' : 'bg-white text-gray-800 rounded-bl-none'}`}>
                    {m.text}
                    <div className={`text-[10px] mt-1 ${m.senderId === currentUser.id ? 'text-blue-200 text-right' : 'text-gray-400'}`}>
                      {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              ))}
              {activeMessages.length === 0 && (
                <div className="text-center py-10">
                  <div className="bg-yellow-100 text-yellow-800 inline-block px-4 py-2 rounded-full text-xs font-bold mb-4">
                    TIPS: Arrange an appointment for handover or discuss payment!
                  </div>
                  <p className="text-gray-400 text-sm italic">Starting a new conversation...</p>
                </div>
              )}
            </div>

            <div className="p-4 border-t">
              <form onSubmit={handleSend} className="flex space-x-2">
                <input 
                  type="text" 
                  placeholder="Type your message..." 
                  className="flex-grow px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500"
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                />
                <button 
                  type="submit"
                  className="bg-blue-900 text-white p-3 rounded-xl hover:bg-blue-800 transition-colors shadow-lg shadow-blue-900/10"
                >
                  <ChevronRight />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-grow flex flex-col items-center justify-center p-8 text-center text-gray-400">
            <MessageSquare size={64} className="mb-4 opacity-20" />
            <p className="text-xl font-medium">Select a conversation to start chatting</p>
            <p className="text-sm max-w-xs mt-2">Interact with buyers and sellers to arrange book delivery or handover appointments.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// --- Profile Page ---
const ProfilePage = () => {
  const { currentUser, books, deleteBook } = useApp();
  if (!currentUser) return <Navigate to="/login" />;

  const myBooks = books.filter(b => b.sellerId === currentUser.id);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Profile Info */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-blue-900 to-blue-700"></div>
        <div className="px-8 pb-8">
          <div className="relative -mt-16 mb-6">
            <div className="w-32 h-32 bg-white rounded-2xl shadow-lg border-4 border-white flex items-center justify-center text-5xl font-bold text-blue-900">
              {currentUser.fullName.charAt(0)}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h1 className="text-3xl font-bold text-gray-900">{currentUser.fullName}</h1>
              <div className="flex items-center space-x-2 text-gray-600">
                <CheckCircle className="text-green-500" size={18} />
                <span className="font-medium text-sm">Verified Student Account</span>
              </div>
              <p className="text-blue-900 font-bold bg-blue-50 inline-block px-3 py-1 rounded-lg border border-blue-100">{currentUser.faculty}</p>
            </div>
            <div className="space-y-3 bg-gray-50 p-6 rounded-2xl border border-gray-100">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Matric Number:</span>
                <span className="font-bold">{currentUser.matricNumber}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Email:</span>
                <span className="font-bold">{currentUser.email}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Phone:</span>
                <span className="font-bold">{currentUser.phoneNumber}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* My Listings */}
      <div>
        <h2 className="text-2xl font-bold text-blue-900 mb-6 flex items-center">
          <BookOpen className="mr-2" /> My Books for Sale
        </h2>
        {myBooks.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-gray-200">
            <p className="text-gray-400">You haven't listed any books yet.</p>
            <Link to="/sell" className="mt-4 inline-block text-blue-900 font-bold hover:underline">Start selling today!</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {myBooks.map(book => (
              <div key={book.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
                <img src={book.bookImageUrl} alt={book.title} className="w-20 h-24 object-cover rounded-lg shadow-sm" />
                <div className="flex-grow">
                  <h3 className="font-bold text-gray-900 line-clamp-1">{book.title}</h3>
                  <p className="text-sm text-gray-500">RM {book.price.toFixed(2)}</p>
                  <p className="text-xs text-blue-700 font-medium mt-1">{book.subjectCode}</p>
                </div>
                <button 
                  onClick={() => deleteBook(book.id)}
                  className="p-2 text-red-100 hover:text-red-600 bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// --- App Provider ---

const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [books, setBooks] = useState<Book[]>(MOCK_BOOKS);
  const [messages, setMessages] = useState<Message[]>([]);

  // Load persistence (mock)
  useEffect(() => {
    const savedUser = localStorage.getItem('rebook_user');
    const savedBooks = localStorage.getItem('rebook_books');
    const savedMsgs = localStorage.getItem('rebook_msgs');
    if (savedUser) setCurrentUser(JSON.parse(savedUser));
    if (savedBooks) setBooks(JSON.parse(savedBooks));
    if (savedMsgs) setMessages(JSON.parse(savedMsgs));
  }, []);

  // Save changes (mock)
  useEffect(() => {
    localStorage.setItem('rebook_books', JSON.stringify(books));
    localStorage.setItem('rebook_msgs', JSON.stringify(messages));
    if (currentUser) localStorage.setItem('rebook_user', JSON.stringify(currentUser));
  }, [books, messages, currentUser]);

  const login = async (email: string, pass: string): Promise<boolean> => {
    // Simulated auth check
    if (email.includes('@upnm.edu.my')) {
      const user: User = {
        id: 'u' + Math.random().toString(36).substr(2, 9),
        fullName: 'Test Student',
        matricNumber: '20230000',
        email,
        phoneNumber: '0123456789',
        faculty: Faculty.FK,
        isVerified: true
      };
      setCurrentUser(user);
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('rebook_user');
  };

  const register = async (userData: Partial<User>) => {
    // Simulate user creation (not logging in until verified)
    console.log("Registered user:", userData);
  };

  const verifyEmail = (userId: string) => {
    // Mock verification
  };

  const addBook = (newBook: any) => {
    if (!currentUser) return;
    const book: Book = {
      ...newBook,
      id: 'b' + Date.now(),
      sellerId: currentUser.id,
      sellerName: currentUser.fullName,
      createdAt: Date.now()
    };
    setBooks([book, ...books]);
  };

  const deleteBook = (bookId: string) => {
    setBooks(books.filter(b => b.id !== bookId));
  };

  const sendMessage = (msg: Omit<Message, 'id' | 'timestamp'>) => {
    const newMessage: Message = {
      ...msg,
      id: 'm' + Date.now(),
      timestamp: Date.now()
    };
    setMessages([...messages, newMessage]);
  };

  return (
    <AppContext.Provider value={{
      currentUser, books, messages, login, logout, register, verifyEmail, addBook, deleteBook, sendMessage
    }}>
      {children}
    </AppContext.Provider>
  );
};

// --- Routing ---
import { useParams, useSearchParams } from 'react-router-dom';

const App: React.FC = () => {
  return (
    <AppProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/book/:id" element={<BookDetailsPage />} />
            <Route path="/sell" element={<SellBookPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/chats" element={<ChatPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Layout>
      </Router>
    </AppProvider>
  );
};

export default App;
