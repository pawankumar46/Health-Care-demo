import { useState, useEffect, useMemo } from 'react'
import axios from 'axios'
import {
  FiCalendar,
  FiMapPin,
  FiUser,
  FiSearch,
  FiDownload,
  FiExternalLink,
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiPackage,
  FiChevronLeft,
  FiChevronRight,
} from 'react-icons/fi'

const MyOrders = () => {
  const [query, setQuery] = useState('')
  const [activeTab, setActiveTab] = useState('all')
  const [authUser, setAuthUser] = useState(null)
  const [bookings, setBookings] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [pagination, setPagination] = useState({
    count: 0,
    totalPages: 1,
    currentPage: 1,
    next: null,
    previous: null,
  })

  const baseUrl = () => `${import.meta.env.VITE_BASEURL_CARE}`.replace(/\/$/, '')

  // Fetch bookings from API
  const fetchBookings = async (url = null) => {
    setIsLoading(true)
    try {
      const accessToken = localStorage.getItem('access_token')
      if (!accessToken) {
        console.error('Authorization token missing')
        setIsLoading(false)
        return
      }

      const apiUrl = url || `${baseUrl()}/booking/bookings/`
      const response = await axios.get(apiUrl, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      })

      if (response.data) {
        // Backend may return result[] or results[]
        const resultsList = response.data.result ?? response.data.results ?? []
        const statusMap = {
          BOOKED: 'active',
          DRAFT: 'upcoming',
          IN_PROGRESS: 'active',
          CANCELLED: 'cancelled',
          COMPLETED: 'completed',
          YET_TO_START: 'upcoming',
        }

        const mappedBookings = resultsList.map((booking) => {
          const patient = booking.patient || {}
          const totalAmount = parseFloat(booking.total_bill ?? booking.subtotal ?? 0)
          const bookingType = (booking.booking_type || '').toUpperCase()
          const isClientSideBooking = bookingType === 'CLIENT_SIDE' || bookingType === 'CLIENT SIDE'
          return {
            id: booking.id,
            status: statusMap[booking.status] || booking.status?.toLowerCase() || 'active',
            customerName: booking.user_email || '-',
            patientName: patient.name || '-',
            location: isClientSideBooking
              ? (booking.client_address || booking.venue_name || '-')
              : (booking.venue_name || booking.client_address || '-'),
            serviceType: booking.package_name || booking.service_name || '-',
            startDate: booking.start_datetime || '',
            endDate: booking.end_datetime || '',
            amount: totalAmount,
            totalAmount,
            createdAt: booking.created_at || booking.start_datetime || new Date().toISOString(),
            caregiverType: booking.booking_type || '-',
            bookingEntity: booking.booking_entity,
            bookingType: booking.booking_type,
            bookingTypeDisplay: formatBookingType(booking.booking_type),
            locationLabel: isClientSideBooking ? 'Client Location' : 'Venue',
            children: booking.secondary_orders || booking.children || [],
          }
        })

        setBookings(mappedBookings)
        setPagination({
          count: response.data.count || 0,
          totalPages: response.data.total_pages || 1,
          currentPage: response.data.current_page || 1,
          next: response.data.next,
          previous: response.data.previous,
        })
      }
    } catch (error) {
      console.error('Error fetching bookings:', error)
      setBookings([])
    } finally {
      setIsLoading(false)
    }
  }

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

    const handleAuthChange = () => checkAuthStatus()
    window.addEventListener('auth-changed', handleAuthChange)
    window.addEventListener('storage', handleAuthChange)

    return () => {
      window.removeEventListener('auth-changed', handleAuthChange)
      window.removeEventListener('storage', handleAuthChange)
    }
  }, [])

  const isCustomer = useMemo(() => {
    return authUser?.user_type === 'CUSTOMER'
  }, [authUser])

  const isVsreOwner = useMemo(() => {
    return authUser?.user_type === 'VSRE_OWNER'
  }, [authUser])

  // Fetch bookings when component mounts or auth changes
  useEffect(() => {
    if (authUser && (isCustomer || isVsreOwner)) {
      fetchBookings()
    }
  }, [authUser, isCustomer, isVsreOwner])

  const filtered = useMemo(() => {
    return bookings
      .filter((order) => {
        if (activeTab === 'all') return true
        return order.status === activeTab
      })
      .filter((order) => {
        if (!query.trim()) return true
        const q = query.toLowerCase()
        return (
          order.customerName.toLowerCase().includes(q) ||
          order.patientName.toLowerCase().includes(q) ||
          order.serviceType.toLowerCase().includes(q) ||
          order.location.toLowerCase().includes(q)
        )
      })
  }, [bookings, query, activeTab])

  const badgeFor = (status) => {
    if (status === 'completed') return 'bg-emerald-50 text-emerald-700 border-emerald-100'
    if (status === 'upcoming') return 'bg-sky-50 text-sky-700 border-sky-100'
    if (status === 'active') return 'bg-blue-50 text-blue-700 border-blue-100'
    return 'bg-rose-50 text-rose-700 border-rose-100'
  }

  const iconFor = (status) => {
    if (status === 'completed') return <FiCheckCircle className="w-4 h-4" />
    if (status === 'upcoming') return <FiClock className="w-4 h-4" />
    if (status === 'active') return <FiCheckCircle className="w-4 h-4" />
    return <FiXCircle className="w-4 h-4" />
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const formatRange = (start, end) => {
    const startStr = formatDate(start)
    const endStr = formatDate(end)
    return start === end ? startStr : `${startStr} - ${endStr}`
  }

  const formatBookingType = (bookingType) => {
    if (!bookingType) return '-'
    return bookingType
      .toLowerCase()
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
  }

  if (!authUser) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="bg-white p-8 rounded-2xl text-center border border-slate-100">
            <p className="text-slate-600">Please log in to view your orders.</p>
          </div>
        </div>
      </div>
    )
  }

  if (!isCustomer && !isVsreOwner) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="bg-white p-8 rounded-2xl text-center border border-red-200">
            <p className="text-red-600 font-medium mb-2">Access Denied</p>
            <p className="text-slate-500 text-sm">
              This page is only accessible to Customers and VSRE Owners.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">
            {isVsreOwner ? 'All Orders' : 'My Orders'}
          </h1>
          <p className="text-slate-500 mt-1">
            {isVsreOwner
              ? 'View and manage all customer orders'
              : 'View your order history and upcoming services'}
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-4 border border-slate-100">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="flex rounded-xl border border-slate-200 overflow-hidden flex-1 max-w-xl bg-white">
              <span className="px-3 flex items-center text-slate-400">
                <FiSearch className="w-4 h-4" />
              </span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by patient, package, venue/client location..."
                className="w-full p-2 outline-none text-slate-900"
              />
            </div>
            <div className="text-xs text-slate-500">
              {pagination.count} total booking{pagination.count === 1 ? '' : 's'}
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {isLoading && (
            <div className="bg-white p-8 rounded-2xl text-center border border-slate-100">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-slate-100 text-slate-500 mb-3">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-teal-600"></div>
              </div>
              <p className="text-slate-800 font-medium">Loading bookings...</p>
            </div>
          )}

          {!isLoading && filtered.length === 0 && (
            <div className="bg-white p-8 rounded-2xl text-center border border-slate-100">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-slate-100 text-slate-500 mb-3">
                <FiPackage className="w-6 h-6" />
              </div>
              <p className="text-slate-800 font-medium">No bookings found</p>
              <p className="text-slate-500 text-sm mt-1">Try adjusting your filters or search</p>
            </div>
          )}

          {filtered.map((order) => (
            <div key={order.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 hover:shadow-md transition-shadow duration-200">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span className={`px-2.5 py-1 rounded-full text-[11px] border inline-flex items-center gap-1.5 ${badgeFor(order.status)}`}>
                      {iconFor(order.status)}
                      <span className="capitalize">{order.status.replaceAll('_', ' ')}</span>
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                      {order.bookingTypeDisplay}
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
                      {order.bookingEntity || 'Booking'}
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 text-xs">
                    {isVsreOwner && (
                      <div className="flex items-center gap-1.5 text-slate-600 bg-slate-50 rounded-lg px-2.5 py-2">
                        <FiUser className="w-3.5 h-3.5 text-teal-600" />
                        <span>Customer: {order.customerName}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1.5 text-slate-600 bg-slate-50 rounded-lg px-2.5 py-2">
                      <FiUser className="w-3.5 h-3.5 text-teal-600" />
                      <span>Patient: {order.patientName}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-600 bg-slate-50 rounded-lg px-2.5 py-2">
                      <FiMapPin className="w-3.5 h-3.5 text-teal-600" />
                      <span>{order.locationLabel}: {order.location}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-600 bg-slate-50 rounded-lg px-2.5 py-2">
                      <FiPackage className="w-3.5 h-3.5 text-teal-600" />
                      <span>{order.serviceType}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-600 bg-slate-50 rounded-lg px-2.5 py-2">
                      <FiCalendar className="w-3.5 h-3.5 text-teal-600" />
                      <span>{formatRange(order.startDate, order.endDate)}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-600 bg-slate-50 rounded-lg px-2.5 py-2">
                      <span className="text-teal-600 font-medium">{order.caregiverType}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right min-w-[110px]">
                  <div className="text-slate-400 text-[10px]">Order ID</div>
                  <div className="font-mono text-xs text-slate-900">{order.id}</div>
                  <div className="mt-1 text-slate-400 text-[10px]">Created on</div>
                  <div className="text-xs text-slate-900">{formatDate(order.createdAt)}</div>
                </div>
              </div>

              {/* Services (Children) */}
              {order.children && order.children.length > 0 && (
                <div className="mt-2.5 pt-2.5 border-t border-slate-100">
                  <h3 className="text-xs font-semibold text-slate-700 mb-2">Services ({order.children.length}):</h3>
                  <div className="space-y-1.5">
                    {order.children.map((service) => (
                      <div key={service.id} className="bg-slate-50 rounded-lg p-2 border border-slate-200">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <div className="text-xs font-medium text-slate-900">{service.service_name || 'Service'}</div>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-slate-600">
                              {service.start_datetime && (
                                <div className="flex items-center gap-1">
                                  <FiCalendar className="w-3 h-3 text-teal-600" />
                                  <span>
                                    {new Date(service.start_datetime).toLocaleString('en-IN', {
                                      day: 'numeric',
                                      month: 'short',
                                      year: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })}
                                  </span>
                                </div>
                              )}
                              {service.end_datetime && (
                                <div className="flex items-center gap-1">
                                  <span className="text-slate-400">to</span>
                                  <span>
                                    {new Date(service.end_datetime).toLocaleString('en-IN', {
                                      day: 'numeric',
                                      month: 'short',
                                      year: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })}
                                  </span>
                                </div>
                              )}
                              {service.booking_type && (
                                <span className="px-1.5 py-0.5 bg-blue-50 text-blue-700 rounded text-[10px] font-medium">
                                  {service.booking_type}
                                </span>
                              )}
                              {!isCustomer && service.status && (
                                <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                                  service.status === 'BOOKED' ? 'bg-green-50 text-green-700' :
                                  service.status === 'DRAFT' ? 'bg-yellow-50 text-yellow-700' :
                                  service.status === 'CANCELLED' ? 'bg-red-50 text-red-700' :
                                  'bg-slate-50 text-slate-700'
                                }`}>
                                  {service.status}
                                </span>
                              )}
                            </div>
                          </div>
                          {service.subtotal && (
                            <div className="text-xs font-semibold text-slate-900">
                              ₹{parseFloat(service.subtotal).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-2.5 flex flex-col gap-2 md:flex-row md:items-center md:justify-between pt-2.5 border-t border-slate-100">
                <div>
                  {isCustomer ? (
                    <div className="text-lg font-bold text-slate-900">
                      ₹{(order.children && order.children.length > 0 ? order.totalAmount : order.amount).toLocaleString('en-IN', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </div>
                  ) : (
                    <>
                      {order.children && order.children.length > 0 ? (
                        <div className="flex flex-col gap-1">
                          <div className="text-xs text-slate-600">
                            Booking: ₹{order.amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </div>
                          <div className="text-xs text-slate-600">
                            Services: ₹{(order.totalAmount - order.amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </div>
                          <div className="text-lg font-bold text-slate-900 border-t border-slate-200 pt-1">
                            Total: ₹{order.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </div>
                        </div>
                      ) : (
                        <div className="text-lg font-bold text-slate-900">
                          ₹{order.amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                      )}
                    </>
                  )}
                </div>
                
              </div>
            </div>
          ))}

          {/* Pagination */}
          {!isLoading && bookings.length > 0 && pagination.totalPages > 1 && (
            <div className="bg-white rounded-2xl shadow-sm p-4 border border-slate-100">
              <div className="flex items-center justify-between">
                <div className="text-sm text-slate-600">
                  Page {pagination.currentPage} of {pagination.totalPages} ({pagination.count} total bookings)
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => pagination.previous && fetchBookings(pagination.previous)}
                    disabled={!pagination.previous}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors flex items-center gap-1.5 ${
                      pagination.previous
                        ? 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                    }`}
                  >
                    <FiChevronLeft className="w-4 h-4" />
                    Previous
                  </button>
                  <button
                    onClick={() => pagination.next && fetchBookings(pagination.next)}
                    disabled={!pagination.next}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors flex items-center gap-1.5 ${
                      pagination.next
                        ? 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                    }`}
                  >
                    Next
                    <FiChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default MyOrders
