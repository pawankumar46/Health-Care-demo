import React, { useState, useEffect, useMemo, Suspense, lazy } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';

// Lazy load all dashboard components to prevent unnecessary API calls
const VenuesDashboard = lazy(() => import('./VenuesDashboard'));
const ServiceDashboard = lazy(() => import('./ServiceDashboard'));
const ResourcesDashboard = lazy(() => import('./ResourcesDashboard'));
const ManagerDashboard = lazy(() => import('./ManagerDashboard'));
const StaffDashboard = lazy(() => import('./StaffDashboard'));
const BookingDashboard = lazy(() => import('./BookingDashboard'));
const Analytics = lazy(() => import('./Analytics'));
const Reminders = lazy(() => import('./Reminders'));
const Notifications = lazy(() => import('./Notifications'));
const StaffSchedule = lazy(() => import('./StaffSchedule'));
const Attendence = lazy(() => import('./Attendence'));
const AttendanceMaster = lazy(() => import('./AttendanceMaster'));
const PaymentMaster = lazy(() => import('./PaymentMaster'));
const CustomerPayment = lazy(() => import('./CustomerPayment'));
const PayrollWrapper = lazy(() => import('./PayrollWrapper'));
const TransactionWrapper = lazy(() => import('./TransactionWrapper'));
const LocationPackage = lazy(() => import('./LocationPackage')); // Disabled for now; will use later

const sidebarItems = [
  { key: 'venues', label: <><span className="font-semibold">Venues</span></>, component: VenuesDashboard },
  { key: 'services', label: <><span className="font-semibold">Services</span></>, component: ServiceDashboard },
  { key: 'resources', label: <><span className="font-semibold">Resources</span></>, component: ResourcesDashboard },
  { key: 'analytics', label: <><span className="font-semibold">Analytics</span></>, component: null, hasDropdown: true },
  { key: 'manage-staff', label: <><span className="font-semibold">Manage Staff</span></>, component: null, hasDropdown: true },
];

const ownerOnlyItems = [
  { key: 'manage-customer', label: <><span className="font-semibold">Manage Customer</span></>, component: null, hasDropdown: true },
  { key: 'location-package', label: <><span className="font-semibold">Location & Package</span></>, component: LocationPackage }, // Disabled for now; will use later
];

const staffOnlyItem = {
  key: 'staff-schedule',
  label: <><span className="font-semibold">My Schedule</span></>,
  component: StaffSchedule,
};

const allSidebarItems = [...sidebarItems, staffOnlyItem, ...ownerOnlyItems, 
  { key: 'manager', component: ManagerDashboard },
  { key: 'staffs', component: StaffDashboard },
  { key: 'reminders', component: Reminders }
];

const MainDashboard = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [authUser, setAuthUser] = useState(null);
  const [selected, setSelected] = useState('venues');
  const [manageStaffDropdown, setManageStaffDropdown] = useState(false);
  const [selectedStaffType, setSelectedStaffType] = useState(null); // 'manager' or 'staff' or 'payroll' or 'attendance' or 'staff-payouts' or null
  const [manageCustomerDropdown, setManageCustomerDropdown] = useState(false);
  const [selectedCustomerType, setSelectedCustomerType] = useState(null); // 'booking' or 'customer-payment' or null
  const [analyticsDropdown, setAnalyticsDropdown] = useState(false);
  const [selectedAnalyticsType, setSelectedAnalyticsType] = useState(null); // 'attendance-master' | 'payment-master' | 'reminders' | null

  useEffect(() => {
    const checkAuthStatus = () => {
      try {
        const raw = localStorage.getItem('authUser');
        if (raw) {
          const parsed = JSON.parse(raw);
          setAuthUser(parsed);
        } else {
          setAuthUser(null);
        }
      } catch (error) {
        console.error('Error parsing authUser from localStorage:', error);
        setAuthUser(null);
      }
    };

    checkAuthStatus();

    // Listen for auth changes
    const handleAuthChange = () => checkAuthStatus();
    window.addEventListener('auth-changed', handleAuthChange);
    window.addEventListener('storage', handleAuthChange);

    return () => {
      window.removeEventListener('auth-changed', handleAuthChange);
      window.removeEventListener('storage', handleAuthChange);
    };
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (manageStaffDropdown && !event.target.closest('.manage-staff-dropdown-container')) {
        setManageStaffDropdown(false);
      }
      if (manageCustomerDropdown && !event.target.closest('.manage-customer-dropdown-container')) {
        setManageCustomerDropdown(false);
      }
      if (analyticsDropdown && !event.target.closest('.analytics-dropdown-container')) {
        setAnalyticsDropdown(false);
      }
    };
    
    if (manageStaffDropdown || manageCustomerDropdown || analyticsDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [manageStaffDropdown, manageCustomerDropdown, analyticsDropdown]);

  // Filter sidebar items based on user type
  const filteredSidebarItems = useMemo(() => {
    if (authUser?.user_type === 'VSRE_STAFF') {
      const base = sidebarItems.filter(item => item.key !== 'manage-staff');
      return [...base, staffOnlyItem];
    }
    if (authUser?.user_type === 'VSRE_MANAGER') {
      // Manager can see manage-staff but only staff option
      const base = sidebarItems;
      return [...base, staffOnlyItem];
    }
    if (authUser?.user_type === 'VSRE_OWNER') {
      return [...sidebarItems, ...ownerOnlyItems];
    }
    return sidebarItems;
  }, [authUser]);

  // Read section from URL parameter on mount
  useEffect(() => {
    const sectionParam = searchParams.get('section');
    if (sectionParam === 'manager' || sectionParam === 'staffs' || sectionParam === 'payroll' || sectionParam === 'attendance' || sectionParam === 'transaction') {
      setSelected('manage-staff');
      setManageStaffDropdown(true);
      if (sectionParam === 'manager') {
        setSelectedStaffType('manager');
      } else if (sectionParam === 'staffs') {
        setSelectedStaffType('staff');
      } else if (sectionParam === 'payroll') {
        setSelectedStaffType('payroll');
      } else if (sectionParam === 'attendance') {
        setSelectedStaffType('attendance');
      } else if (sectionParam === 'transaction') {
        setSelectedStaffType('staff-payouts');
      }
    } else if (sectionParam === 'booking' || sectionParam === 'customer-payment') {
      setSelected('manage-customer');
      setSelectedCustomerType(sectionParam === 'booking' ? 'booking' : 'customer-payment');
    } else if (
      sectionParam === 'attendance-master' ||
      sectionParam === 'payment-master' ||
      sectionParam === 'reminders' ||
      sectionParam === 'notifications'
    ) {
      setSelected('analytics');
      setSelectedAnalyticsType(
        sectionParam === 'attendance-master'
          ? 'attendance-master'
          : sectionParam === 'payment-master'
            ? 'payment-master'
            : sectionParam === 'reminders'
              ? 'reminders'
              : 'notifications'
      );
    } else if (sectionParam && allSidebarItems.some(item => item.key === sectionParam)) {
      setSelected(sectionParam);
    }
  }, [searchParams]);

  // Ensure selected item is valid if manager was filtered out
  useEffect(() => {
    const isValid = filteredSidebarItems.some(item => item.key === selected);
    if (!isValid && filteredSidebarItems.length > 0) {
      setSelected(filteredSidebarItems[0].key);
      setSelectedStaffType(null);
      setSelectedAnalyticsType(null);
    }
    // Reset selectedStaffType if not on manage-staff
    if (selected !== 'manage-staff') {
      setSelectedStaffType(null);
    } else {
      // Default to 'staff' if manage-staff is selected but no sub-option is selected
      if (selectedStaffType === null) {
        setSelectedStaffType('staff');
        setManageStaffDropdown(true);
        navigate(`/dashboard?section=staffs`, { replace: true });
      } else {
        // Keep dropdown open if a sub-option is already selected
        setManageStaffDropdown(true);
      }
    }
    // Reset selectedCustomerType if not on manage-customer
    if (selected !== 'manage-customer') {
      setSelectedCustomerType(null);
    } else {
      // Default to 'booking' if manage-customer is selected but no sub-option is selected
      if (selectedCustomerType === null) {
        setSelectedCustomerType('booking');
        navigate(`/dashboard?section=booking`, { replace: true });
      }
    }
    // Reset selectedAnalyticsType if not on analytics
    if (selected !== 'analytics') {
      setSelectedAnalyticsType(null);
    } else {
      // Default to Attendance Master when Analytics is selected
      if (selectedAnalyticsType === null) {
        setSelectedAnalyticsType('attendance-master');
        navigate(`/dashboard?section=attendance-master`, { replace: true });
      }
    }
  }, [filteredSidebarItems, selected, selectedAnalyticsType, navigate]);

  // Determine which component to render
  const SelectedComponent = useMemo(() => {
    if (selected === 'manage-staff') {
      // Default to Staff if no sub-option is selected
      const staffType = selectedStaffType || 'staff';
      if (staffType === 'manager') {
        return ManagerDashboard;
      } else if (staffType === 'payroll') {
        return PayrollWrapper;
      } else if (staffType === 'attendance') {
        return Attendence;
      } else if (staffType === 'staff-payouts') {
        return TransactionWrapper;
      } else {
        return StaffDashboard;
      }
    }
    if (selected === 'manage-customer') {
      const customerType = selectedCustomerType || 'booking';
      return customerType === 'customer-payment' ? CustomerPayment : BookingDashboard;
    }
    if (selected === 'analytics') {
      // Default Analytics overview when no sub-section selected
      if (!selectedAnalyticsType) {
        return Analytics;
      }
      if (selectedAnalyticsType === 'attendance-master') return AttendanceMaster;
      if (selectedAnalyticsType === 'payment-master') return PaymentMaster;
      if (selectedAnalyticsType === 'reminders') return Reminders;
      if (selectedAnalyticsType === 'notifications') return Notifications;
      return Analytics;
    }
    return filteredSidebarItems.find(item => item.key === selected)?.component || (() => null);
  }, [selected, selectedStaffType, selectedCustomerType, selectedAnalyticsType, filteredSidebarItems]);

  return (
    <div>
      {/* Main dashboard title - white card, centered, italic */}
      <div className="w-full flex justify-center">
      <h2 className="bg-white text-black text-center font-bold italic py-1 w-full">
        Admin Dashboard
      </h2>
      </div>
      <div className="min-h-screen bg-linear-to-br from-blue-50 to-pink-50 py-2 px-2 md:px-0">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-5 gap-8">
            {/* Sidebar - make it a white rounded card to match panel */}
            <aside className="md:col-span-1">
              <div className="rounded-2xl shadow bg-white border border-gray-100 px-5 py-8 flex flex-col gap-2 md:min-h-[400px] mt-0">
                {filteredSidebarItems.map(item => {
                  const isManageStaff = item.key === 'manage-staff';
                  const isManageCustomer = item.key === 'manage-customer';
                  const isAnalytics = item.key === 'analytics';
                  // For dropdowns, only highlight if a sub-option is selected
                  const isSelected = isManageStaff 
                    ? (selected === item.key && selectedStaffType !== null)
                    : isManageCustomer
                    ? (selected === item.key && selectedCustomerType !== null)
                    : isAnalytics
                    ? (selected === item.key && selectedAnalyticsType !== null)
                    : selected === item.key;
                  const isDropdownOpen = isManageStaff 
                    ? manageStaffDropdown 
                    : isManageCustomer
                    ? manageCustomerDropdown
                    : isAnalytics 
                    ? analyticsDropdown 
                    : false;
                  
                  // For managers, only show staff option, not manager option
                  const showManagerOption = authUser?.user_type !== 'VSRE_MANAGER';
                  
                  return (
                    <div 
                      key={item.key} 
                      className={`relative ${isManageStaff ? 'manage-staff-dropdown-container' : ''}${isManageCustomer ? 'manage-customer-dropdown-container' : ''}${isAnalytics ? 'analytics-dropdown-container' : ''}`}
                    >
                      <button
                        onClick={() => {
                          if (isManageStaff) {
                            setManageStaffDropdown(!manageStaffDropdown);
                            setAnalyticsDropdown(false);
                            setManageCustomerDropdown(false);
                          } else if (isManageCustomer) {
                            setManageCustomerDropdown(!manageCustomerDropdown);
                            setManageStaffDropdown(false);
                            setAnalyticsDropdown(false);
                          } else if (isAnalytics) {
                            setAnalyticsDropdown(!analyticsDropdown);
                            setManageStaffDropdown(false);
                            setManageCustomerDropdown(false);
                            setSelected('analytics');
                            if (selectedAnalyticsType === null) {
                              setSelectedAnalyticsType('attendance-master');
                              navigate(`/dashboard?section=attendance-master`, { replace: true });
                            }
                          } else {
                            setManageStaffDropdown(false);
                            setManageCustomerDropdown(false);
                            setAnalyticsDropdown(false);
                            setSelected(item.key);
                            setSelectedStaffType(null);
                            setSelectedCustomerType(null);
                            setSelectedAnalyticsType(null);
                            navigate(`/dashboard?section=${item.key}`, { replace: true });
                          }
                        }}
                        className={
                          'w-full text-left px-3 py-0.5 rounded-lg mb-1 text-sm focus:outline-none transition-all flex items-center justify-between ' +
                          (isSelected
                            ? 'font-bold bg-linear-to-r from-indigo-100 via-blue-100 to-pink-100 border-l-4 border-indigo-400 text-indigo-700 shadow-sm'
                            : 'font-normal text-gray-700 hover:bg-blue-50')
                        }
                      >
                        <span>{item.label}</span>
                        {(isManageStaff || isManageCustomer || isAnalytics) && (
                          <svg
                            className={`w-4 h-4 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        )}
                      </button>
                      {isManageStaff && isDropdownOpen && (
                        <div className="ml-4 mt-1 mb-1 space-y-1">
                          {showManagerOption && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelected('manage-staff');
                                setSelectedStaffType('manager');
                                setManageStaffDropdown(true);
                                navigate(`/dashboard?section=manager`, { replace: true });
                              }}
                              className={
                                'w-full text-left px-3 py-0.5 rounded-lg text-xs focus:outline-none transition-all ' +
                                (selectedStaffType === 'manager'
                                  ? 'font-semibold bg-indigo-50 text-indigo-700 border-l-2 border-indigo-400'
                                  : 'font-normal text-gray-600 hover:bg-gray-50')
                              }
                            >
                              Manager
                            </button>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelected('manage-staff');
                              setSelectedStaffType('staff');
                              setManageStaffDropdown(true);
                              navigate(`/dashboard?section=staffs`, { replace: true });
                            }}
                            className={
                              'w-full text-left px-3 py-0.5 rounded-lg text-xs focus:outline-none transition-all ' +
                              (selectedStaffType === 'staff'
                                ? 'font-semibold bg-indigo-50 text-indigo-700 border-l-2 border-indigo-400'
                                : 'font-normal text-gray-600 hover:bg-gray-50')
                            }
                          >
                            Staff
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelected('manage-staff');
                              setSelectedStaffType('payroll');
                              setManageStaffDropdown(true);
                              navigate(`/dashboard?section=payroll`, { replace: true });
                            }}
                            className={
                              'w-full text-left px-3 py-0.5 rounded-lg text-xs focus:outline-none transition-all ' +
                              (selectedStaffType === 'payroll'
                                ? 'font-semibold bg-indigo-50 text-indigo-700 border-l-2 border-indigo-400'
                                : 'font-normal text-gray-600 hover:bg-gray-50')
                            }
                          >
                            Payroll
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelected('manage-staff');
                              setSelectedStaffType('attendance');
                              setManageStaffDropdown(true);
                              navigate(`/dashboard?section=attendance`, { replace: true });
                            }}
                            className={
                              'w-full text-left px-3 py-0.5 rounded-lg text-xs focus:outline-none transition-all ' +
                              (selectedStaffType === 'attendance'
                                ? 'font-semibold bg-indigo-50 text-indigo-700 border-l-2 border-indigo-400'
                                : 'font-normal text-gray-600 hover:bg-gray-50')
                            }
                          >
                            Attendance
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelected('manage-staff');
                              setSelectedStaffType('staff-payouts');
                              setManageStaffDropdown(true);
                              navigate(`/dashboard?section=transaction`, { replace: true });
                            }}
                            className={
                              'w-full text-left px-3 py-0.5 rounded-lg text-xs focus:outline-none transition-all ' +
                              (selectedStaffType === 'staff-payouts'
                                ? 'font-semibold bg-indigo-50 text-indigo-700 border-l-2 border-indigo-400'
                                : 'font-normal text-gray-600 hover:bg-gray-50')
                            }
                          >
                            Staff Payouts
                          </button>
                        </div>
                      )}
                      {isManageCustomer && isDropdownOpen && (
                        <div className="ml-4 mt-1 mb-1 space-y-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelected('manage-customer');
                              setSelectedCustomerType('booking');
                              navigate(`/dashboard?section=booking`, { replace: true });
                            }}
                            className={
                              'w-full text-left px-3 py-0.5 rounded-lg text-xs focus:outline-none transition-all ' +
                              (selectedCustomerType === 'booking'
                                ? 'font-semibold bg-indigo-50 text-indigo-700 border-l-2 border-indigo-400'
                                : 'font-normal text-gray-600 hover:bg-gray-50')
                            }
                          >
                            Booking
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelected('manage-customer');
                              setSelectedCustomerType('customer-payment');
                              navigate(`/dashboard?section=customer-payment`, { replace: true });
                            }}
                            className={
                              'w-full text-left px-3 py-0.5 rounded-lg text-xs focus:outline-none transition-all ' +
                              (selectedCustomerType === 'customer-payment'
                                ? 'font-semibold bg-indigo-50 text-indigo-700 border-l-2 border-indigo-400'
                                : 'font-normal text-gray-600 hover:bg-gray-50')
                            }
                          >
                            Payment
                          </button>
                        </div>
                      )}
                      {isAnalytics && isDropdownOpen && (
                        <div className="ml-4 mt-1 mb-1 space-y-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelected('analytics');
                              setSelectedAnalyticsType('attendance-master');
                              setAnalyticsDropdown(false);
                              navigate(`/dashboard?section=attendance-master`, { replace: true });
                            }}
                            className={
                              'w-full text-left px-3 py-0.5 rounded-lg text-xs focus:outline-none transition-all ' +
                              (selectedAnalyticsType === 'attendance-master'
                                ? 'font-semibold bg-indigo-50 text-indigo-700 border-l-2 border-indigo-400'
                                : 'font-normal text-gray-600 hover:bg-gray-50')
                            }
                          >
                            Attendance Master
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelected('analytics');
                              setSelectedAnalyticsType('reminders');
                              setAnalyticsDropdown(false);
                              navigate(`/dashboard?section=reminders`, { replace: true });
                            }}
                            className={
                              'w-full text-left px-3 py-0.5 rounded-lg text-xs focus:outline-none transition-all ' +
                              (selectedAnalyticsType === 'reminders'
                                ? 'font-semibold bg-indigo-50 text-indigo-700 border-l-2 border-indigo-400'
                                : 'font-normal text-gray-600 hover:bg-gray-50')
                            }
                          >
                            Reminders
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelected('analytics');
                              setSelectedAnalyticsType('payment-master');
                              setAnalyticsDropdown(false);
                              navigate(`/dashboard?section=payment-master`, { replace: true });
                            }}
                            className={
                              'w-full text-left px-3 py-0.5 rounded-lg text-xs focus:outline-none transition-all ' +
                              (selectedAnalyticsType === 'payment-master'
                                ? 'font-semibold bg-indigo-50 text-indigo-700 border-l-2 border-indigo-400'
                                : 'font-normal text-gray-600 hover:bg-gray-50')
                            }
                          >
                            Payment Master
                          </button>
                          {/* <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelected('analytics');
                              setSelectedAnalyticsType('notifications');
                              setAnalyticsDropdown(false);
                              navigate(`/dashboard?section=notifications`, { replace: true });
                            }}
                            className={
                              'w-full text-left px-3 py-0.5 rounded-lg text-xs focus:outline-none transition-all ' +
                              (selectedAnalyticsType === 'notifications'
                                ? 'font-semibold bg-indigo-50 text-indigo-700 border-l-2 border-indigo-400'
                                : 'font-normal text-gray-600 hover:bg-gray-50')
                            }
                          >
                            Notifications
                          </button> */}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </aside>
            {/* Main Section - wrap content in similar white rounded card */}
            <main className="md:col-span-4 flex flex-col gap-7">
              <div className="rounded-2xl shadow-md border border-gray-200 bg-white p-2 sm:p-3 mt-0 md:mt-0">
                <Suspense fallback={<div className="flex items-center justify-center p-8"><div className="text-gray-500">Loading...</div></div>}>
                  <SelectedComponent />
                </Suspense>
              </div>
            </main>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainDashboard;
