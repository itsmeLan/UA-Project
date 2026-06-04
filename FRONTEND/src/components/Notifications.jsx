import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchInventory } from '../services/inventoryService';
import { fetchOrders } from '../services/orderService';

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    loadNotifications();
    // Refresh notifications every 30 seconds
    const interval = setInterval(loadNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadNotifications = async () => {
    try {
      const [inventoryData, ordersData] = await Promise.all([
        fetchInventory({ lowStockOnly: true, pageSize: 5000 }),
        fetchOrders({ status: 'PENDING', pageSize: 5000 }),
      ]);

      const stockAlerts = (inventoryData.items || [])
        .filter((item) => item.currentStock <= (item.reorderLevel || 0))
        .map((item) => {
          const isOutOfStock = item.currentStock === 0;
          return {
            id: `${isOutOfStock ? 'out-stock' : 'low-stock'}-${item._id}`,
            type: isOutOfStock ? 'out_of_stock' : 'low_stock',
            title: isOutOfStock ? 'Out of Stock Alert' : 'Low Stock Alert',
            message: `${item.product?.name || 'Product'} - ${item.currentStock} unit${
              item.currentStock === 1 ? '' : 's'
            } remaining (Reorder Level: ${item.reorderLevel || 0})`,
            // Use inventory update time for stable ordering and accurate alert recency.
            timestamp: item.updatedAt ? new Date(item.updatedAt) : new Date(),
            action: () => navigate('/inventory'),
          };
        });

      const pendingOrders = (ordersData.items || []).map((order) => ({
        id: `pending-order-${order._id}`,
        type: 'pending_order',
        title: 'Pending Order',
        message: `Order ${order.orderNumber} needs attention`,
        timestamp: new Date(order.createdAt),
        action: () => navigate('/orders'),
      }));

      const incomingNotifications = [...stockAlerts, ...pendingOrders].sort(
        (a, b) => b.timestamp - a.timestamp
      );

      setNotifications((prev) => {
        const readStatusById = new Map(prev.map((notification) => [notification.id, !!notification.read]));
        const mergedNotifications = incomingNotifications.map((notification) => ({
          ...notification,
          // Preserve manual read state across polling refreshes for existing alerts.
          read: readStatusById.get(notification.id) || false,
        }));
        setUnreadCount(mergedNotifications.filter((notification) => !notification.read).length);
        return mergedNotifications;
      });
    } catch (err) {
      console.error('Failed to load notifications:', err);
    }
  };

  const handleNotificationClick = (notification) => {
    // Mark as read
    setNotifications((prev) =>
      prev.map((n) => (n.id === notification.id ? { ...n, read: true } : n))
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
    setShowDropdown(false);
    if (notification.action) {
      notification.action();
    }
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  const formatTime = (date) => {
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="relative p-2 text-black hover:bg-black hover:text-white rounded-lg transition-all border-2 border-transparent hover:border-black"
      >
        <span className="text-xl">🔔</span>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-black text-white rounded-full text-xs font-bold flex items-center justify-center border-2 border-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {showDropdown && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setShowDropdown(false)}
          />
          <div className="absolute right-0 top-full mt-2 w-96 bg-white border-2 border-black rounded-lg shadow-2xl z-50 max-h-96 overflow-hidden flex flex-col">
            <div className="p-4 border-b-2 border-black bg-black text-white flex items-center justify-between">
              <h3 className="font-bold">Notifications</h3>
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-xs hover:underline"
                >
                  Mark all as read
                </button>
              )}
            </div>
            <div className="overflow-y-auto flex-1">
              {notifications.length > 0 ? (
                notifications.map((notification) => (
                  <button
                    key={notification.id}
                    onClick={() => handleNotificationClick(notification)}
                    className={`w-full text-left p-4 hover:bg-black/5 transition-colors border-b border-black/10 last:border-0 ${
                      !notification.read ? 'bg-black/5' : ''
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="flex-1">
                        <p className="font-semibold text-black text-sm">{notification.title}</p>
                        <p className="text-xs text-black/60 mt-1">{notification.message}</p>
                        <p className="text-xs text-black/40 mt-1">
                          {formatTime(notification.timestamp)}
                        </p>
                      </div>
                      {!notification.read && (
                        <span className="w-2 h-2 bg-black rounded-full mt-2"></span>
                      )}
                    </div>
                  </button>
                ))
              ) : (
                <div className="p-8 text-center text-black/50">
                  <p className="text-sm">No notifications</p>
                  <p className="text-xs mt-1">You're all caught up!</p>
                </div>
              )}
            </div>
            {notifications.length > 0 && (
              <div className="p-3 border-t-2 border-black bg-black/5">
                <button
                  onClick={() => {
                    setShowDropdown(false);
                    navigate('/dashboard');
                  }}
                  className="w-full text-center text-sm font-semibold text-black hover:underline"
                >
                  View All
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default Notifications;

