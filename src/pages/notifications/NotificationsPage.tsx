import React, { useState } from 'react';
import { Bell, CheckCheck, Megaphone, Send } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { NotificationCategory } from '../../types';
import { PageHeader } from '../../components/ui/Common';
import { StatusBadge } from '../../components/ui/StatusBadge';

export const NotificationsPage: React.FC = () => {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    sendCustomerAnnouncement,
  } = useApp();

  const [filter, setFilter] = useState<'All' | NotificationCategory>('All');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');

  const filtered = notifications.filter((n) => filter === 'All' || n.category === filter);

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    sendCustomerAnnouncement(title, message);
    setTitle('');
    setMessage('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notification Center"
        description="Monitor operational alerts and broadcast announcements or offers to customers."
        actions={
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6EBE5] bg-white px-4 py-2 text-xs font-semibold text-[#174D35] hover:bg-[#F7F8F3]"
          >
            <CheckCheck className="h-4 w-4" /> Mark All Read
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Notification Feed */}
        <div className="space-y-4 lg:col-span-2">
          <div className="flex flex-wrap gap-2">
            {(['All', 'Order', 'Return', 'Inventory', 'Delivery', 'Payment', 'System'] as const).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                    filter === cat
                      ? 'bg-[#174D35] text-white'
                      : 'border border-[#E6EBE5] bg-white text-[#718078] hover:text-[#17251D]'
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>

          <div className="neu-surface divide-y divide-[#E6EBE5] overflow-hidden rounded-2xl">
            {filtered.map((n) => (
              <div
                key={n.id}
                onClick={() => markNotificationRead(n.id)}
                className={`flex cursor-pointer items-start justify-between gap-4 p-4 transition-colors hover:bg-[#F7F8F3]/70 ${
                  !n.isRead ? 'bg-[#B7E66B]/10' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      !n.isRead ? 'bg-[#174D35] text-[#B7E66B]' : 'bg-[#F7F8F3] text-[#718078]'
                    }`}
                  >
                    <Bell className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-[#17251D]">{n.title}</p>
                      {!n.isRead && (
                        <span className="h-2 w-2 rounded-full bg-[#2E8B57]" title="Unread" />
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-[#718078]">{n.message}</p>
                    <p className="mt-1 text-[11px] text-[#718078]/80">{n.timestamp}</p>
                  </div>
                </div>
                <StatusBadge status={n.category} showDot={false} />
              </div>
            ))}
          </div>
        </div>

        {/* Send Customer Announcement */}
        <div className="neu-surface h-fit rounded-2xl p-5">
          <div className="flex items-center gap-2">
            <Megaphone className="h-4 w-4 text-[#174D35]" />
            <h2 className="font-display text-base font-bold text-[#17251D]">
              Send App Announcement
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#718078]">
            Push flash deals or morning harvest alerts directly to the Customer App.
          </p>

          <form onSubmit={handleBroadcast} className="mt-4 space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17251D]">
                Notification Title *
              </label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Fresh Ooty Carrots Just Arrived!"
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 text-xs focus:border-[#174D35] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17251D]">Message *</label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Order before 11 AM and use code FRESH20 for 20% off..."
                className="w-full rounded-xl border border-[#E6EBE5] p-3 text-xs focus:border-[#174D35] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#174D35] py-2.5 text-xs font-semibold text-white hover:bg-[#123D2A]"
            >
              <Send className="h-3.5 w-3.5 text-[#B7E66B]" /> Broadcast to Customers
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
