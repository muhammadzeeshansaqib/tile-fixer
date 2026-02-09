'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Menu, X, Phone, Mail, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'
import { VideoHoverPlayer } from '@/components/video-hover-player'
import { VideoLightbox } from '@/components/video-lightbox'

interface Project {
  id: string
  title: string
  description: string
  image_url?: string
  video_urls?: string[]
  category?: string
  created_at: string
}

interface Tool {
  id: string
  name: string
  description?: string
  image_url?: string
  created_at: string
}

export default function Page() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [projects, setProjects] = useState<Project[]>([])
  const [tools, setTools] = useState<Tool[]>([])
  const [loading, setLoading] = useState(true)
  const [lightboxVideo, setLightboxVideo] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      // Fetch projects
      const { data: projectsData, error: projectsError } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false })

      if (projectsError) {
        console.error('Error fetching projects:', projectsError)
      } else {
        setProjects(projectsData || [])
      }

      // Fetch tools
      const { data: toolsData, error: toolsError } = await supabase
        .from('installation_tools')
        .select('*')
        .order('created_at', { ascending: false })

      if (toolsError) {
        console.error('Error fetching tools:', toolsError)
      } else {
        setTools(toolsData || [])
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header/Navigation */}
      <header className="sticky top-0 z-50 bg-white shadow-sm">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="text-2xl font-bold text-slate-900">TileExpert</div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex gap-8 items-center">
            <Link href="#portfolio" className="text-slate-700 hover:text-slate-900 transition">
              Portfolio
            </Link>
            <Link href="#tools" className="text-slate-700 hover:text-slate-900 transition">
              Tools
            </Link>
            <Link href="#contact" className="text-slate-700 hover:text-slate-900 transition">
              Contact
            </Link>
            <Link href="/admin/login">
              <Button variant="outline" size="sm">
                Admin
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <div className="absolute top-16 left-0 right-0 bg-white shadow-lg md:hidden">
              <div className="flex flex-col gap-4 p-4">
                <Link href="#portfolio" className="text-slate-700 hover:text-slate-900">
                  Portfolio
                </Link>
                <Link href="#tools" className="text-slate-700 hover:text-slate-900">
                  Tools
                </Link>
                <Link href="#contact" className="text-slate-700 hover:text-slate-900">
                  Contact
                </Link>
                <Link href="/admin/login">
                  <Button variant="outline" size="sm" className="w-full bg-transparent">
                    Admin
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </nav>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-slate-900 to-slate-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold mb-6 text-balance">
                Professional Tile Installation & Repair
              </h1>
              <p className="text-xl text-slate-300 mb-8 leading-relaxed">
                Expert craftsmanship with years of experience in residential and commercial tile work. Transform your spaces with precision and quality.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="#contact">
                  <Button size="lg" className="bg-orange-600 hover:bg-orange-700 text-white">
                    Get a Quote
                  </Button>
                </Link>
                <Link href="#portfolio">
                  <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-slate-900 bg-transparent">
                    View Portfolio
                  </Button>
                </Link>
              </div>
            </div>
            <div className="hidden md:block">
              {projects.length > 0 && projects[0].image_url ? (
                <div className="w-full h-96 rounded-lg overflow-hidden">
                  <Image
                    src={projects[0].image_url}
                    alt={projects[0].title}
                    width={600}
                    height={400}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-full h-96 bg-slate-700 rounded-lg flex items-center justify-center">
                  <span className="text-slate-400">Featured Project Image</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Portfolio Section */}
      <section id="portfolio" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">Previous Work</h2>
            <p className="text-xl text-slate-600">
              Showcasing our finest tile installation projects
            </p>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <p className="text-slate-600">Loading projects...</p>
            </div>
          ) : projects.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-600">No projects yet. Check back soon!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {projects.map((project) => (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-xl transition block"
                >
                  {project.video_urls && project.video_urls.length > 0 ? (
                    <div className="w-full h-48 relative bg-slate-900">
                      <VideoHoverPlayer
                        src={project.video_urls[0]}
                        poster={project.image_url ?? undefined}
                        className="w-full h-full"
                        fill
                        objectFit="cover"
                        onOpenFullscreen={() => setLightboxVideo(project.video_urls![0])}
                      />
                    </div>
                  ) : project.image_url ? (
                    <div className="w-full h-48 relative">
                      <Image
                        src={project.image_url}
                        alt={project.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-full h-48 bg-slate-300 flex items-center justify-center">
                      <span className="text-slate-500">No Image</span>
                    </div>
                  )}
                  <div className="p-4">
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">
                      {project.title}
                    </h3>
                    <p className="text-slate-600 text-sm mb-2 line-clamp-2">
                      {project.description}
                    </p>
                    {project.category && (
                      <p className="text-xs text-slate-500 mb-2">📍 {project.category}</p>
                    )}
                    {project.video_urls && project.video_urls.length > 0 && (
                      <p className="text-xs text-slate-500 mb-2">Hover to play • Click for fullscreen</p>
                    )}
                    <p className="text-sm text-orange-600 mt-2 font-medium">View details →</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Installation Tools Section */}
      <section id="tools" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">Installation Tools</h2>
            <p className="text-xl text-slate-600">
              Professional tools used for quality tile installation
            </p>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <p className="text-slate-600">Loading tools...</p>
            </div>
          ) : tools.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-600">No tools listed yet. Check back soon!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {tools.map((tool) => (
                <Link
                  key={tool.id}
                  href={`/tools/${tool.id}`}
                  className="bg-slate-50 rounded-lg overflow-hidden shadow-md hover:shadow-lg transition border border-slate-200 block"
                >
                  {tool.image_url ? (
                    <div className="w-full h-40 relative">
                      <Image
                        src={tool.image_url}
                        alt={tool.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-full h-40 bg-slate-300 flex items-center justify-center">
                      <span className="text-slate-500 text-sm">No Image</span>
                    </div>
                  )}
                  <div className="p-4">
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">
                      {tool.name}
                    </h3>
                    {tool.description && (
                      <p className="text-slate-600 text-sm line-clamp-2">
                        {tool.description}
                      </p>
                    )}
                    <p className="text-sm text-orange-600 mt-2 font-medium">View details →</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-slate-900 mb-16 text-center">Services</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: 'Tile Installation',
                description: 'Professional installation of ceramic, porcelain, and natural stone tiles',
              },
              {
                title: 'Repair & Restoration',
                description: 'Expert repair and restoration of damaged or cracked tiles',
              },
              {
                title: 'Tile Removal',
                description: 'Safe and efficient removal of old tiles for renovation projects',
              },
            ].map((service, index) => (
              <div key={index} className="p-8 bg-white rounded-lg border border-slate-200">
                <h3 className="text-xl font-semibold text-slate-900 mb-4">{service.title}</h3>
                <p className="text-slate-600">{service.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold mb-16 text-center">Get In Touch</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* Contact Information */}
            <div className="space-y-8">
              <h3 className="text-2xl font-semibold mb-8">Contact Information</h3>
              
              <div className="flex gap-4 items-start">
                <Phone className="w-6 h-6 text-orange-500 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-semibold mb-2">Phone</h4>
                  <a href="tel:03061493377" className="text-slate-300 hover:text-white transition">
                    0306 1493377
                  </a>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <Mail className="w-6 h-6 text-orange-500 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-semibold mb-2">Email</h4>
                  <a href="mailto:zubairtalha712@gmail.com" className="text-slate-300 hover:text-white transition">
                    zubairtalha712@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <MapPin className="w-6 h-6 text-orange-500 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-semibold mb-2">Location</h4>
                  <p className="text-slate-300">
                    Sargodha, Pakistan
                  </p>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div>
              <h3 className="text-2xl font-semibold mb-8">Send us a Message</h3>
              <Link href="/contact">
                <Button size="lg" className="w-full bg-orange-600 hover:bg-orange-700 text-white">
                  Open Contact Form
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-800 text-slate-300 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p>&copy; 2024 Professional Tile Installation. All rights reserved.</p>
        </div>
      </footer>

      {lightboxVideo && (
        <VideoLightbox src={lightboxVideo} onClose={() => setLightboxVideo(null)} />
      )}
    </div>
  )
}
