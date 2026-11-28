import { OrderStatus, OrderTimelineEvent, ReturnRequest, ReturnStatus } from '../types';

export function advanceOrderTimeline(
  timeline: OrderTimelineEvent[],
  status: OrderStatus,
  nowLabel: string
): OrderTimelineEvent[] {
  return timeline.map((ev) => {
    if (status === 'Confirmed' && ev.status === 'Order Confirmed') {
      return { ...ev, completed: true, timestamp: nowLabel };
    }
    if (
      status === 'Preparing' &&
      (ev.status === 'Order Confirmed' || ev.status === 'Packing Started')
    ) {
      return { ...ev, completed: true, timestamp: ev.completed ? ev.timestamp : nowLabel };
    }
    if (
      status === 'Ready for Pickup' &&
      ['Order Confirmed', 'Packing Started', 'Ready for Pickup'].includes(ev.status)
    ) {
      return { ...ev, completed: true, timestamp: ev.completed ? ev.timestamp : nowLabel };
    }
    if (status === 'Picked Up' && ev.status === 'Picked Up') {
      return { ...ev, completed: true, timestamp: nowLabel };
    }
    if (status === 'Delivered' && ev.status === 'Delivered') {
      return { ...ev, completed: true, timestamp: nowLabel };
    }
    return ev;
  });
}

export function advanceReturnTimeline(
  timeline: ReturnRequest['timeline'],
  status: ReturnStatus,
  nowLabel: string
): ReturnRequest['timeline'] {
  return timeline.map((step) => {
    if ((status === 'Approved' || status === 'Rejected') && step.label === 'Quality Team Review') {
      return { ...step, done: true, time: nowLabel };
    }
    if (
      status === 'Refund Processing' &&
      (step.label === 'Quality Team Review' || step.label === 'Refund Initiated')
    ) {
      return { ...step, done: true, time: step.done ? step.time : nowLabel };
    }
    if (status === 'Refunded') {
      return { ...step, done: true, time: step.done ? step.time : nowLabel };
    }
    return step;
  });
}
