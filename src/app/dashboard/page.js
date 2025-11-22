'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { ordersAPI, providersAPI } from '@/lib/api';

export default function Dashboard() {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('orders');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/');
      return;
    }

    fetchData();
  }, [router]);

  const fetchData = async () => {
    try {
      const [ordersRes, providersRes] = await Promise.all([
        ordersAPI.list(),
        providersAPI.list(),
      ]);
      setOrders(ordersRes.data);
      setProviders(providersRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    router.push('/');
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      assigned: 'bg-blue-100 text-blue-800',
      accepted: 'bg-green-100 text-green-800',
      started: 'bg-purple-100 text-purple-800',
      completed: 'bg-gray-100 text-gray-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        {/* Top Navigation */}
        <nav className="bg-white shadow-sm border-b">
          <div className="px-6 py-4 flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
            >
              Logout
            </button>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {/* Tabs */}
          <div className="mb-6 border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('orders')}
                className={`whitespace-nowrap border-b-2 py-4 px-1 text-sm font-medium ${
                  activeTab === 'orders'
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                }`}
              >
                Orders ({orders.length})
              </button>
              <button
                onClick={() => setActiveTab('providers')}
                className={`whitespace-nowrap border-b-2 py-4 px-1 text-sm font-medium ${
                  activeTab === 'providers'
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                }`}
              >
                Providers ({providers.length})
              </button>
            </nav>
          </div>

          {/* Orders Tab */}
          {activeTab === 'orders' && (
            <div className="bg-white shadow overflow-hidden sm:rounded-md">
              {orders.length === 0 ? (
                <div className="px-6 py-12 text-center text-gray-500">
                  <p className="text-lg mb-2">No orders found</p>
                  <p className="text-sm">Orders will appear here once created</p>
                </div>
              ) : (
                <ul className="divide-y divide-gray-200">
                  {orders.map((order) => (
                    <li key={order.id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900">
                            {order.order_number}
                          </p>
                          <p className="text-sm text-gray-500 mt-1">
                            {order.customer_name} - {order.customer_phone}
                          </p>
                          <p className="text-sm text-gray-500">
                            {order.service_name}
                          </p>
                          <p className="mt-1 text-xs text-gray-400">
                            Scheduled: {new Date(order.scheduled_at).toLocaleString()}
                          </p>
                        </div>
                        <div className="ml-4 text-right">
                          <p className="text-sm font-medium text-gray-900">
                            ₹{order.total_amount}
                          </p>
                          <span
                            className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 mt-1 ${getStatusColor(
                              order.status
                            )}`}
                          >
                            {order.status}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Providers Tab */}
          {activeTab === 'providers' && (
            <div className="bg-white shadow overflow-hidden sm:rounded-md">
              {providers.length === 0 ? (
                <div className="px-6 py-12 text-center text-gray-500">
                  <p className="text-lg mb-2">No providers found</p>
                  <p className="text-sm">Providers will appear here once added</p>
                </div>
              ) : (
                <ul className="divide-y divide-gray-200">
                  {providers.map((provider) => (
                    <li key={provider.id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900">
                            {provider.name}
                          </p>
                          <p className="text-sm text-gray-500 mt-1">
                            {provider.phone}
                            {provider.email && ` • ${provider.email}`}
                          </p>
                          <p className="text-sm text-gray-500">
                            Services: {provider.service_types?.join(', ') || 'None'}
                          </p>
                        </div>
                        <div className="ml-4 text-right">
                          <div className="flex items-center gap-2 justify-end">
                            <span
                              className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${
                                provider.is_online
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}
                            >
                              {provider.is_online ? 'Online' : 'Offline'}
                            </span>
                            <span
                              className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${
                                provider.is_active
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {provider.is_active ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-gray-500">
                            Rating: {provider.rating || 'N/A'} • Jobs: {provider.total_jobs}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}