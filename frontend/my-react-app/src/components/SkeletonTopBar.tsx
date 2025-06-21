import { useState, useEffect } from 'react';
import {Link, useNavigate} from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getNotifications, getUnreadNotificationCount, readNotification } from '../lib/api';

export default function SkeletonTopBar() {
  const [isOpen, setIsOpen] = useState(false); // [variable, function] = initial value
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const { logout, user} = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = async () => {
    const res = await getNotifications();
    if (res.success) {
      setNotifications(res.data);
    }
  };

  const fetchUnreadCount = async () => {
    const res = await getUnreadNotificationCount();
    if (res.success) {
      //@ts-ignore
      setUnreadCount(res.data[0].count);
    }
  };

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000); // Poll notis every 30 seconds
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (showNotifications) {
      fetchNotifications();
    }
  }, [showNotifications]);

  const handleDismissNotification = async (notificationId: number) => {
    const res = await readNotification(notificationId);
    if (res.success) {
      setNotifications(prev => prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n));
      fetchUnreadCount();
    }
  };
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/search?query=${encodeURIComponent(searchQuery)}`);
  };

  function convertToFriendlyTime(updatedAt: string | undefined): string {
    if(!updatedAt)
      return "?"
    const prefix: string = "";
    const date = new Date(updatedAt);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const diffDays = Math.floor(diff / (1000 * 60 * 60 * 24));
    if(diffDays < 1)
      return prefix + "Today";
    return prefix + date.toLocaleDateString();
  }

  return (
    <nav className="border-b px-6 py-4 md:px-10 md:py-6 bg-white border-neutral-300 sticky top-0 shadow-neutral-300 z-50 w-full">
      {/* Container */}
      <div className="flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="text-left">
          <div className="font-bold text-2xl md:text-3xl leading-tight">
            OPS
            <br />
            brainworks.
          </div>
        </Link>

        {/* Search Bar - desktop only */}
        <div className="hidden md:flex flex-1 max-w-md mx-8">
          <form onSubmit={handleSearch} className="w-full relative">
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 pl-10 border rounded-3xl text-lg bg-gray-100"
            />  
            <svg className="w-4 h-4 absolute left-3 top-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </form>
        </div>

        {/* Hamburger button - only shows on small screens */}
        <button
          className="md:hidden cursor-pointer flex items-center text-gray-700"
          onClick={() => setIsOpen(!isOpen)}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round"
              d={isOpen
                ? "M6 18L18 6M6 6l12 12" // X icon
                : "M4 6h16M4 12h16M4 18h16" // Hamburger
              }
            />
          </svg>
        </button>

        {/* Menu - desktop */}
        <div className="hidden md:flex items-center gap-6">
          {/*<a href="/#Contact" className="text-sm hover:underline">Contact</a>
          <a href="/#About" className="text-sm hover:underline">About</a>*/}

          {/* Notifications */}
          <div className="relative" >
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 text-gray-600 hover:text-gray-800 transition cursor-pointer"
            >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-6 hover:opacity-70">
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" />
            </svg>

              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notifications Dropdown */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white border rounded-md shadow-lg z-50">
                <div className="p-3 border-b">
                  <h3 className="font-semibold text-sm">Notifications</h3>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {notifications.length === 0 && <div>
                    <p className="p-3 text-gray-800 text-sm">You have no notifications</p>
                  </div>}
                  {notifications.map((notification) => (
                    <div key={notification.id} className={`p-3 border-b hover:bg-gray-50 ${notification.isRead ? 'opacity-50' : ''}`}>
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm">{notification.message}</p>
                                <p className="text-xs text-gray-500 mt-1">{convertToFriendlyTime(notification.created_at).toLocaleString()}</p>
                            </div>
                            {!notification.isRead && (
                                <button
                                    onClick={() => handleDismissNotification(notification.id)}
                                    className="text-gray-400 hover:text-gray-600 ml-2"
                                >
                                    &times;
                                </button>
                            )}
                        </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Profile */}
          <div className="relative">
            <button
              onClick={() => setShowProfile(!showProfile)}
              className="flex items-center space-x-2 text-sm hover:bg-gray-100 rounded-md p-2 transition hover:cursor-pointer "
            >
              <img
                src={user?.avatarUrl?? "/images/defaultpfp.png"}
                alt="Profile"
                className="w-8 h-8 rounded-full object-cover"
              />
              <span className="hidden lg:block">{user?.first_name?? "" + user?.last_name??""}</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {/* Profile Dropdown */}
            {showProfile && (
              <div className="absolute right-0 mt-2 w-48 bg-white border rounded-md shadow-lg z-50">
                <div className="py-1">
                  <Link to="/profile" className="block px-4 py-2 text-sm hover:bg-gray-100">Profile</Link>
                  {/*<Link to="/settings" className="block px-4 py-2 text-sm hover:bg-gray-100">Settings</Link>*/}
                  <hr className="my-1" />
                  <button onClick={logout} className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100">Sign Out</button>
                </div>
              </div>
            )}
          </div>
        </div>

        
      </div>

      {/* Menu - mobile */}
      {isOpen && (
        <div className="flex flex-col mt-4 gap-2 md:hidden">
          {/* Mobile Search */}
          <form onSubmit={handleSearch} className="relative mb-2">
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              
              className="w-full px-4 py-2 pl-10 border rounded-md text-sm "
            />
            {/*
            onChange (input change -> whatever typed)
            */}
            <svg className="w-4 h-4 absolute left-3 top-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </form>

          {/*<a href="/#Contact" className="text-sm hover:underline">Contact</a>*/}
          {/*<a href="/#About" className="text-sm hover:underline">About</a>*/}
          {/*<Link to="/notifications" className="text-sm hover:underline">Notifications</Link>*/}
          <Link to="/profile" className="text-sm hover:underline">Profile</Link>
          <hr className="my-2" />
        </div>
      )}

      {/* Click overlay to close dropdowns */}
      {(showNotifications || showProfile) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setShowNotifications(false);
            setShowProfile(false);
          }}
        />
      )}
    </nav>
  );
}