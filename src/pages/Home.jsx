import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'

const services = [
  {
    title: 'Skilled Nursing',
    description: 'ICU-trained nurses for critical monitoring, injections, wound care, and physiotherapy support.',
  },
  {
    title: 'Daily Assistance',
    description: 'Reliable caregivers for mobility support, hygiene, feeding, medication reminders, and companionship.',
  },
  {
    title: 'Memory Care',
    description: 'Specialized routines for dementia, Parkinson’s, and Alzheimer’s patients with family updates.',
  },
]

const testimonials = [
  {
    name: 'Radha Sharma',
    quote: 'They treated my mother like family. Professional, punctual, and extremely caring.',
    role: 'Daughter of a client',
  },
  {
    name: 'Ravi Menon',
    quote: 'The onboarding was seamless. The caregiver understood our needs from day one.',
    role: 'Client in Bengaluru',
  },
]

const Home = () => {
  const [showBookingOptions, setShowBookingOptions] = useState(false)
  const [authUser, setAuthUser] = useState(null)
  const navigate = useNavigate()
  const heroSectionRef = useRef(null)

  // Check auth status and user type
  useEffect(() => {
    const checkAuthStatus = () => {
      try {
        const raw = localStorage.getItem('authUser')
        if (raw) {
          const parsed = JSON.parse(raw)
          setAuthUser(parsed)
        } else {
          setAuthUser(null)
        }
      } catch (error) {
        console.error('Error parsing authUser from localStorage:', error)
        setAuthUser(null)
      }
    }

    checkAuthStatus()

    // Listen for auth changes
    const handleAuthChange = () => checkAuthStatus()
    window.addEventListener('auth-changed', handleAuthChange)
    window.addEventListener('storage', handleAuthChange)

    return () => {
      window.removeEventListener('auth-changed', handleAuthChange)
      window.removeEventListener('storage', handleAuthChange)
    }
  }, [])

  // Check if user is VSRE_OWNER
  const isVsreOwner = authUser?.user_type === 'VSRE_OWNER'

  // Check if user is authenticated
  const isAuthenticated = () => {
    const accessToken = localStorage.getItem('access_token')
    const authUser = localStorage.getItem('authUser')
    return !!(accessToken || authUser)
  }

  // Handle booking option click with authentication check
  const handleBookingOptionClick = (path, state) => {
    if (!isAuthenticated()) {
      navigate('/login')
      return
    }
    navigate(path, { state })
  }

  // Handle Start Your Journey button click
  const handleStartJourneyClick = (e) => {
    e.preventDefault()
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' })
    // Show booking options
    setShowBookingOptions(true)
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section ref={heroSectionRef} className="bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 grid gap-6 md:grid-cols-2 items-center">
          <div>
            <h1 className="text-4xl sm:text-5xl font-bold leading-tight text-slate-900">
              Compassionate care for your loved ones, wherever you need it
            </h1>
            <p className="text-lg text-slate-600 mt-3">
              Certified nurses, curated caregivers, and multi-city partner homes that adapt to every family's medical
              and emotional needs.
            </p>
            {/* <div className="flex flex-wrap gap-4 mt-6">
              <button
                onClick={() => setShowBookingOptions(true)}
                className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-teal-600 text-white font-semibold shadow-lg shadow-teal-200 hover:-translate-y-0.5 transition-transform"
              >
                Book Now
              </button>
              <a
                href="tel:+919999999999"
                className="inline-flex items-center justify-center px-6 py-3 rounded-full border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 transition-colors"
              >
                Talk to a Care Coach
              </a>
            </div> */}
          </div>
          <div>
            
              <div className="bg-slate-50 rounded-3xl p-5 border border-slate-100 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-slate-500 text-sm uppercase tracking-[0.3em]">Booking Options</p>
                </div>
                <div className="space-y-3">
                  <button
                    onClick={() => handleBookingOptionClick('/in-house', { locationType: 'In House' })}
                    className="block w-full p-4 rounded-2xl bg-white border border-slate-200 hover:border-teal-500 hover:bg-teal-50 transition-all text-left group"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900 group-hover:text-teal-700">Book now at Health Care Premises</h3>
                        <p className="text-sm text-slate-600 mt-1">Care provided at our facilities</p>
                      </div>
                      <span className="text-teal-600 text-xl">→</span>
                    </div>
                  </button>
                  <button
                    onClick={() => handleBookingOptionClick('/senior-care', { locationType: 'Client Location' })}
                    className="block w-full p-4 rounded-2xl bg-white border border-slate-200 hover:border-teal-500 hover:bg-teal-50 transition-all text-left group"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900 group-hover:text-teal-700">Book at Your Location</h3>
                        <p className="text-sm text-slate-600 mt-1">Care provided at client's location</p>
                      </div>
                      <span className="text-teal-600 text-xl">→</span>
                    </div>
                  </button>
                  {isVsreOwner && (
                    <button
                      onClick={() => navigate('/dashboard?section=booking')}
                      className="block w-full p-4 rounded-2xl bg-white border border-slate-200 hover:border-teal-500 hover:bg-teal-50 transition-all text-left group"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-semibold text-slate-900 group-hover:text-teal-700">Existing Customer Manage your Bookings</h3>
                          <p className="text-sm text-slate-600 mt-1">View and manage your existing bookings</p>
                        </div>
                        <span className="text-teal-600 text-xl">→</span>
                      </div>
                    </button>
                  )}
                </div>
              </div>
            
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 bg-white">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
          <div>
            <p className="text-teal-600 font-semibold uppercase tracking-[0.2em] text-xs">What we offer</p>
            <h2 className="text-3xl font-bold text-slate-900 mt-1.5">Personalized care plans that evolve with you</h2>
            <p className="text-slate-600 mt-1.5 max-w-2xl">
              Start in under 48 hours. Mix skilled nursing, assisted living, and rehab visits without changing your care
              team.
            </p>
          </div>
          
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {services.map((service) => (
            <div key={service.title} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
              <div className="w-12 h-12 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center text-xl font-bold">
                {service.title
                  .split(' ')
                  .map((word) => word[0])
                  .join('')
                  .slice(0, 2)}
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mt-2.5">{service.title}</h3>
              <p className="text-slate-600 mt-1.5">{service.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-slate-50 py-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <p className="text-center text-teal-600 font-semibold uppercase tracking-[0.2em] text-xs">Families speak</p>
          <h2 className="text-3xl font-bold text-center text-slate-900 mt-1.5">Why people trust Health Care</h2>
          <div className="grid gap-3 md:grid-cols-2 mt-6">
            {testimonials.map((item) => (
              <div key={item.name} className="p-5 rounded-2xl border border-white shadow-sm bg-white">
                <p className="text-slate-700 leading-relaxed">"{item.quote}"</p>
                <div className="mt-3">
                  <p className="font-semibold text-slate-900">{item.name}</p>
                  <p className="text-sm text-slate-500">{item.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-8 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="bg-slate-50 rounded-3xl text-slate-900 px-6 py-8 grid gap-4 md:grid-cols-[1.5fr,1fr] items-center border border-slate-100">
            <div>
              <h3 className="text-3xl font-bold text-slate-900">Ready to start care?</h3>
              <p className="text-slate-600 mt-1.5">
                Share a few details, get matched with the right caregiver, and begin services in 48 hours.
              </p>
            </div>
            <div className="flex flex-col gap-4">
              <button
                onClick={handleStartJourneyClick}
                className="w-full text-center px-6 py-3 rounded-full bg-teal-600 text-white font-semibold shadow-lg shadow-teal-200 hover:-translate-y-0.5 transition-transform"
              >
                Start Your Journey
              </button>
              {/* <a
                href="mailto:care@sriHealth Care.com"
                className="w-full text-center px-6 py-3 rounded-full border border-slate-200 text-slate-700 font-semibold hover:bg-white transition-colors"
              >
                
              </a> */}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home

