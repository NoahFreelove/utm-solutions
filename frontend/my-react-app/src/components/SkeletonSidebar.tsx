import { Link } from 'react-router-dom';
import {useAuth} from "@/contexts/AuthContext.tsx";

export default function SkeletonSidebar() {
  const {user} = useAuth();
  const menuItems = [
    { id: 1, title: "Featured Challenge", subtitle: "Participate in solving the challenge", icon: "badge", badgeColor: "bg-green-500", link: "/featured" },
    { id: 2, title: "Explore", subtitle: "Explore New Threads", icon: "compass", link: "/explore" },
    { id: 3, title: "Projects", subtitle: "Join a project", icon: "chart", link: "/projects" },
    { id: 4, title: "Following", subtitle: "Explore from your favorite person", icon: "users", badge: "24", badgeColor: "bg-orange-500", link: "/following" },
    { id: 5, title: "Create a New Post", subtitle: "Create a new challenge, idea or project", icon: "plus", link: "/createpost" },
    { id: 6, title: "Me", subtitle: "My ideas, challenges and projects", icon: "threads", link: "/user/" + user?.id },
  ];

  const renderIcon = (iconType: string) => {
    const baseClass = "w-10 h-10 rounded-lg flex items-center justify-center";
    switch (iconType) {
      case 'badge': return <div className={`${baseClass} bg-green-100`}><svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></div>;
      case 'compass': return <div className={`${baseClass} bg-orange-100`}><svg className="w-5 h-5 text-orange-600" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm3.9 7.5l-2.4 5.5-5.5 2.4 2.4-5.5 5.5-2.4z"/></svg></div>;
      case 'chart': return <div className={`${baseClass} bg-purple-100`}><svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg></div>;
      case 'users': return <div className={`${baseClass} bg-orange-100`}><svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg></div>;
      case 'plus': return <div className={`${baseClass} bg-blue-100`}><svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg></div>;
      case 'threads': return <div className={`${baseClass} bg-red-100`}><svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14-4l-4 4 4 4M9 7l-4 4 4 4" /></svg></div>;
      default: return <div className={`${baseClass} bg-gray-100`}><svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" /></svg></div>;
    }
  };



  return (
      <aside className="fixed top-0 left-0 h-full w-20 md:w-64 bg-white border-r border-gray-200 transition-all duration-300 z-40 pt-28">
        <div className="p-3 md:p-6 pt-6">
        <nav className="space-y-4">
          {menuItems.map((item) => (
            <Link
              key={item.id}
              to={item.link}
              className="flex items-center md:items-start space-x-0 md:space-x-4 p-2 md:p-3 rounded-lg hover:bg-gray-50 transition-colors group"
            >
              {/* Icon */}
              <div className="relative">
                {renderIcon(item.icon)}
                {item.badge && (
                  <span className={`absolute -top-1 -right-1 ${item.badgeColor} text-white text-xs px-1.5 py-0.5 rounded-full font-medium`}>
                    {item.badge}
                  </span>
                )}
              </div>

              {/* Text - hidden on mobile */}
              <div className="hidden md:block flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-gray-900 group-hover:text-gray-700">{item.title}</h3>
                <p className="text-sm text-gray-500 mt-1 leading-relaxed">{item.subtitle}</p>
              </div>
            </Link>
          ))}
        </nav>
      </div>
    </aside>
  );
}
