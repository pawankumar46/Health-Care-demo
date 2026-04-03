import React, { useState, useMemo } from 'react';
import {
  FiPackage,
  FiUserPlus,
  FiGrid,
  FiMapPin,
  FiBell,
  FiFilter,
} from 'react-icons/fi';
import  {FaRupeeSign}  from "react-icons/fa";

// Notification type config: label, icon, badge color
const NOTIFICATION_TYPES = {
  payment_remaining: {
    label: 'Payment remaining',
    icon: FaRupeeSign,
    color: 'amber',
    description: 'Payments pending for staff/manager',
  },
  package_expiring: {
    label: 'Package expiring',
    icon: FiPackage,
    color: 'orange',
    description: 'Selected packages expiring for patients',
  },
  staff_onboarded: {
    label: 'Staff/Manager onboarded',
    icon: FiUserPlus,
    color: 'teal',
    description: 'New staff or manager joined',
  },
  service_added: {
    label: 'New service added',
    icon: FiGrid,
    color: 'indigo',
    description: 'New services added to the system',
  },
  venue_added: {
    label: 'Venue added',
    icon: FiMapPin,
    color: 'emerald',
    description: 'New venues added',
  },
};

// Static sample notifications (can be replaced with API later)
const STATIC_NOTIFICATIONS = [
  {
    id: 1,
    type: 'payment_remaining',
    title: 'Payment pending for staff',
    message: '₹12,500 pending for Rajesh Kumar (Staff) – February payroll.',
    meta: 'Staff · Payroll',
    createdAt: '2026-02-24T10:00:00+05:30',
    read: false,
  },
  {
    id: 2,
    type: 'payment_remaining',
    title: 'Manager payout pending',
    message: '₹28,000 pending for Priya Sharma (Manager) – Monthly settlement.',
    meta: 'Manager · Payout',
    createdAt: '2026-02-23T14:30:00+05:30',
    read: false,
  },
  {
    id: 3,
    type: 'package_expiring',
    title: 'Package expiring soon – Patient #00010',
    message: 'Rahul Gandhi – 1 Month Admission Package expires on 2026-03-15.',
    meta: 'Patient · 19 days left',
    createdAt: '2026-02-25T09:00:00+05:30',
    read: false,
  },
  {
    id: 4,
    type: 'package_expiring',
    title: 'Package expiring – Patient #00012',
    message: 'Lakshmi Nair – General Consultation Package expires on 2026-03-01.',
    meta: 'Patient · 4 days left',
    createdAt: '2026-02-24T11:00:00+05:30',
    read: true,
  },
  {
    id: 5,
    type: 'staff_onboarded',
    title: 'New manager onboarded',
    message: 'Sneha Reddy joined as Manager. Assigned to Health Care Medicare Trust.',
    meta: 'Manager · Onboarded',
    createdAt: '2026-02-25T08:00:00+05:30',
    read: false,
  },
  {
    id: 6,
    type: 'staff_onboarded',
    title: 'New staff member added',
    message: 'Vikram Singh joined as Care Staff. Pending document verification.',
    meta: 'Staff · Onboarded',
    createdAt: '2026-02-24T16:00:00+05:30',
    read: true,
  },
  {
    id: 7,
    type: 'service_added',
    title: 'New service added',
    message: 'Physiotherapy at Home has been added. Available at 3 venues.',
    meta: 'Service',
    createdAt: '2026-02-25T07:30:00+05:30',
    read: false,
  },
  {
    id: 8,
    type: 'service_added',
    title: 'New service added',
    message: 'ECG Test Package is now available for OPD bookings.',
    meta: 'Service · OPD',
    createdAt: '2026-02-23T12:00:00+05:30',
    read: true,
  },
  {
    id: 9,
    type: 'venue_added',
    title: 'New venue added',
    message: 'South City Care Centre has been added. Ready for bookings.',
    meta: 'Venue',
    createdAt: '2026-02-25T06:00:00+05:30',
    read: false,
  },
  {
    id: 10,
    type: 'venue_added',
    title: 'New venue added',
    message: 'OPD Wing – Building B is now live for In-House OPD services.',
    meta: 'Venue · OPD',
    createdAt: '2026-02-22T09:00:00+05:30',
    read: true,
  },
];

const colorClasses = {
  amber: 'bg-amber-100 text-amber-800 border-amber-200',
  orange: 'bg-orange-100 text-orange-800 border-orange-200',
  teal: 'bg-teal-100 text-teal-800 border-teal-200',
  indigo: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  emerald: 'bg-emerald-100 text-emerald-800 border-emerald-200',
};

const formatDate = (isoStr) => {
  try {
    const d = new Date(isoStr);
    const now = new Date();
    const diffMs = now - d;
    const diffDays = Math.floor(diffMs / (24 * 60 * 60 * 1000));
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return '';
  }
};

const Notifications = () => {
  const [filterType, setFilterType] = useState('all');
  const [notifications] = useState(STATIC_NOTIFICATIONS);

  const filtered = useMemo(() => {
    if (filterType === 'all') return notifications;
    return notifications.filter((n) => n.type === filterType);
  }, [filterType, notifications]);

  return (
    <div className="p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <FiBell className="w-6 h-6 text-teal-600" />
            Notifications
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            Payments remaining, package expiries, new staff, services &amp; venues
          </p>
        </div>
        <div className="flex items-center gap-2">
          <FiFilter className="w-4 h-4 text-gray-500" />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 focus:outline-none"
          >
            <option value="all">All types</option>
            {Object.entries(NOTIFICATION_TYPES).map(([key, { label }]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Type summary chips (optional quick filter) */}
      <div className="flex flex-wrap gap-2 mb-4">
        <button
          type="button"
          onClick={() => setFilterType('all')}
          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
            filterType === 'all'
              ? 'bg-teal-600 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          All
        </button>
        {Object.entries(NOTIFICATION_TYPES).map(([key, { label, color }]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilterType(key)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              filterType === key
                ? 'bg-teal-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 p-8 text-center">
            <FiBell className="w-10 h-10 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-600">No notifications for this filter.</p>
          </div>
        ) : (
          filtered.map((n) => {
            const config = NOTIFICATION_TYPES[n.type];
            const Icon = config?.icon || FiBell;
            const color = config?.color || 'gray';
            const colorClass = colorClasses[color] || 'bg-gray-100 text-gray-800 border-gray-200';
            return (
              <div
                key={n.id}
                className={`rounded-xl border bg-white p-4 shadow-sm transition-shadow hover:shadow-md ${
                  n.read ? 'border-gray-200 opacity-90' : 'border-teal-200 bg-teal-50/30'
                }`}
              >
                <div className="flex gap-3">
                  <div
                    className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center border ${colorClass}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${colorClass}`}
                      >
                        {config?.label || n.type}
                      </span>
                      <span className="text-xs text-gray-400">{formatDate(n.createdAt)}</span>
                      {!n.read && (
                        <span className="w-2 h-2 rounded-full bg-teal-500" title="Unread" />
                      )}
                    </div>
                    <h4 className="font-semibold text-gray-900 text-sm">{n.title}</h4>
                    <p className="text-sm text-gray-600 mt-0.5">{n.message}</p>
                    {n.meta && (
                      <p className="text-xs text-gray-500 mt-1">{n.meta}</p>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Notifications;
