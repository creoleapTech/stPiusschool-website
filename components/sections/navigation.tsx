
import { useState } from "react"
import { Menu, X, ChevronDown } from "lucide-react"
import { Link } from "@tanstack/react-router"
import TopBar from "./topbar"
import { useCmsAsset } from "@/lib/useCmsCollection"

const DEFAULT_LOGO = "https://schoolpress-cms.creoleaptech.workers.dev/api/assets/st-pius/LOGO-St-pius.png"

export default function Navigation() {
  const logoUrl = useCmsAsset("School Logo", DEFAULT_LOGO)
  const [isOpen, setIsOpen] = useState(false)
  const [aboutDropdownOpen, setAboutDropdownOpen] = useState(false)

  const aboutSubmenu = [
    { label: "Overview", to: "/about", hash: "overview", cmsKey: "nav:about_0:label" },
    { label: "Vision & Mission", to: "/about", hash: "vision-mission", cmsKey: "nav:about_1:label" },
    { label: "Principal's Message", to: "/about", hash: "principal-message", cmsKey: "nav:about_2:label" },
    { label: "Core Values", to: "/about", hash: "core-values", cmsKey: "nav:about_3:label" },
    { label: "Leadership Team", to: "/about", hash: "leadership", cmsKey: "nav:about_4:label" },
    { label: "Facilities", to: "/about", hash: "facilities", cmsKey: "nav:about_5:label" },
    { label: "History & Milestones", to: "/about", hash: "history-milestones", cmsKey: "nav:about_6:label" },
  ]

  const navItems = [
    { label: "Home", to: "/", cmsKey: "nav:home:label" },
    { label: "About", to: "/about", hasSubmenu: true, cmsKey: "nav:about:label" },
    { label: "Academics", to: "/academics", cmsKey: "nav:academics:label" },
    // { label: "Admissions", to: "https://creativesaints.com/st-pius-x-high-school/login", isExternal: true, cmsKey: "nav:admissions:label" },
    { label: "Facilities", to: "/facilities", cmsKey: "nav:facilities:label" },
    { label: "2026 - 27 Highlights", to: "/highlights", cmsKey: "nav:highlights:label" },
    { label: "Gallery", to: "/gallery", cmsKey: "nav:gallery:label" },
    { label: "Contact", to: "/contact", cmsKey: "nav:contact:label" },
  ]

  return (
    <nav className="fixed top-0 w-full bg-white/95 backdrop-blur-md z-50 shadow-sm">
      <TopBar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 sm:py-4">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link to="/" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
              <img src={logoUrl} className="h-14 sm:h-20" alt="St. Pius X Logo" data-cms-src="nav:logo:url" data-cms-asset="School Logo" />
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="max-lg:hidden ">
            <div className="ml-10 flex items-baseline space-x-4">
              {navItems.map((item) => (
                <div key={item.label} className="relative group">
                  {item.hasSubmenu ? (
                    <>
                      <button
                        className="px-3 py-2 text-nowrap rounded-md text-lg font-medium text-foreground hover:text-primary hover:bg-primary/5 transition-colors flex items-center gap-1"
                        onMouseEnter={() => setAboutDropdownOpen(true)}
                        onMouseLeave={() => setAboutDropdownOpen(false)}
                        data-cms={item.cmsKey}
                      >
                        {item.label}
                        <ChevronDown className="w-4 h-4" />
                      </button>

                      {/* Dropdown Menu */}
                      <div
                        className={`absolute left-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-gray-100 py-2 transition-all duration-200 ${aboutDropdownOpen ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible -translate-y-2'
                          }`}
                        onMouseEnter={() => setAboutDropdownOpen(true)}
                        onMouseLeave={() => setAboutDropdownOpen(false)}
                      >
                        {aboutSubmenu.map((subItem) => (
                          <Link
                            key={subItem.label}
                            to={subItem.to as any}
                            hash={subItem.hash}
                            onClick={(e) => {
                              if (window.location.pathname === '/about') {
                                setTimeout(() => {
                                  const el = document.getElementById(subItem.hash);
                                  if (el) {
                                    const y = el.getBoundingClientRect().top + window.scrollY - 180;
                                    window.scrollTo({ top: y, behavior: 'smooth' });
                                  }
                                }, 100);
                              }
                            }}
                            className="block px-4 py-2 text-lg text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                            data-cms={subItem.cmsKey}
                          >
                            {subItem.label}
                          </Link>
                        ))}
                      </div>
                    </>
                  ) : (
                    <Link
                      to={item.to as any}
                      // {...(item.isExternal
                      //   ? { target: "_blank", rel: "noopener noreferrer" }
                      //   : {})}
                      className="px-3 text-nowrap py-2 rounded-md text-lg font-medium text-foreground hover:text-primary hover:bg-primary/5 transition-colors"
                      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                      data-cms={item.cmsKey}
                    >
                      {item.label}
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* CTA Button */}
          <div className="hidden md:block ">
            <button className="px-4 md:px-6 py-2 bg-gradient-to-r from-blue-600 to-cyan-500 text-white rounded-full hover:shadow-lg transition-shadow font-semibold  text-lg lg:text-lg whitespace-nowrap">
              <Link to="/contact">
                <span data-cms="st-pius-hero:cta_text">Admissions Open for 2026-2027</span>
              </Link>
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="min-lg:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-primary"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {isOpen && (
          <div className="md:hidden pb-4">
            <div className="space-y-1">
              {navItems.map((item) => (
                <div key={item.label}>
                  {item.hasSubmenu ? (
                    <>
                      <button
                        onClick={() => setAboutDropdownOpen(!aboutDropdownOpen)}
                        className="w-full text-left text-nowrap px-3 py-2 rounded-md text-lg font-medium text-foreground hover:text-primary hover:bg-primary/5 flex items-center justify-between"
                        data-cms={item.cmsKey}
                      >
                        {item.label}
                        <ChevronDown className={`w-4 h-4 transition-transform ${aboutDropdownOpen ? 'rotate-180' : ''}`} />
                      </button>

                      {/* Mobile Submenu */}
                      {aboutDropdownOpen && (
                        <div className="pl-4 mt-1 space-y-1">
                          {aboutSubmenu.map((subItem) => (
                            <Link
                              key={subItem.label}
                              to={subItem.to as any}
                              hash={subItem.hash}
                              className="block px-3 py-2 rounded-md text-lg font-medium text-gray-600 hover:text-primary hover:bg-primary/5"
                              onClick={(e) => {
                                setIsOpen(false);
                                if (window.location.pathname === '/about') {
                                  setTimeout(() => {
                                    const el = document.getElementById(subItem.hash);
                                    if (el) {
                                      const y = el.getBoundingClientRect().top + window.scrollY - 180;
                                      window.scrollTo({ top: y, behavior: 'smooth' });
                                    }
                                  }, 100);
                                }
                              }}
                              data-cms={subItem.cmsKey}
                            >
                              {subItem.label}
                            </Link>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <Link
                      to={item.to as any}
                      className="block px-3 py-2 rounded-md text-lg font-medium text-foreground hover:text-primary hover:bg-primary/5"
                      onClick={() => {
                        window.scrollTo({ top: 0, behavior: "smooth" });
                        setIsOpen(false);
                      }}
                      data-cms={item.cmsKey}
                    >
                      {item.label}
                    </Link>
                  )}
                </div>
              ))}

              {/* Mobile CTA */}
              <button className="w-full mt-4 px-6 py-2 bg-gradient-to-r from-blue-600 to-cyan-500 text-white rounded-full hover:shadow-lg transition-shadow font-semibold text-lg">
                <span data-cms="st-pius-hero:cta_text">Admissions Open for 2026-2027</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}