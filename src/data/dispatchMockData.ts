export type DispatchOrderStatus = 'Ready for Pickup' | 'Confirmed' | 'Assigned';
export type DispatchPriority = 'Express' | 'Standard' | 'Priority';
export type DispatchPartnerStatus = 'Available' | 'Busy' | 'Offline' | 'Suspended';

export interface DispatchOrderItem {
  name: string;
  qty: string;
  price: number;
}

export interface DispatchOrder {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  area: string;
  itemsCount: number;
  itemsList: DispatchOrderItem[];
  totalAmount: number;
  status: DispatchOrderStatus;
  priority: DispatchPriority;
  createdAt: string;
  readyAt: string;
  orderDate: string;
  assignedPartnerId?: string;
  assignedPartnerName?: string;
  assignedAt?: string;
  warehouseName?: string;
  deliveryMethod?: 'Scheduled' | 'Fast';
  deliverySlotId?: string;
  deliverySlotLabel?: string;
}

export interface DispatchPartner {
  id: string;
  name: string;
  phone: string;
  avatar: string;
  zone: string;
  vehicleNumber: string;
  availability: DispatchPartnerStatus;
  assignedOrders: number;
  completedToday: number;
  rating: number;
}

export interface DispatchAssignmentActivity {
  id: string;
  orderId: string;
  partnerId: string;
  partnerName: string;
  assignedAt: string;
  assignedBy: string;
  action: 'Assigned' | 'Reassigned';
}

export const INITIAL_DISPATCH_ORDERS: DispatchOrder[] = [
  {
    id: 'AC-2026-1048',
    customerName: 'Rahul Kumar',
    phone: '+91 98450 22190',
    address: '14th Main, HAL 2nd Stage, Indiranagar, Bengaluru',
    area: 'Indiranagar',
    itemsCount: 8,
    itemsList: [
      { name: 'Farm Fresh Tomato (Nati)', qty: '2 Kg', price: 68 },
      { name: 'Nashik Red Onion', qty: '3 Kg', price: 126 },
      { name: 'Ooty Sweet Carrot', qty: '1 Kg', price: 54 },
      { name: 'Organic Palak', qty: '2 Bunch', price: 44 },
      { name: 'Tender French Beans', qty: '1 Kg', price: 66 },
      { name: 'Agra Jyoti Potato', qty: '4 Kg', price: 128 },
    ],
    totalAmount: 486,
    status: 'Ready for Pickup',
    priority: 'Express',
    createdAt: '09:42 AM',
    readyAt: '09:58 AM',
    orderDate: '2026-11-26',
    deliverySlotId: 'SLOT-001',
    deliverySlotLabel: 'Early Morning Harvest (07:00 - 09:30)',
  },
  {
    id: 'AC-2026-1049',
    customerName: 'Ananya Sharma',
    phone: '+91 98804 51234',
    address: 'Flat 402, Greenview Residency, Indiranagar, Bengaluru',
    area: 'Indiranagar',
    itemsCount: 5,
    itemsList: [
      { name: 'Farm Fresh Tomato (Nati)', qty: '2 Kg', price: 68 },
      { name: 'Organic Palak', qty: '2 Bunch', price: 44 },
      { name: 'Guntur Green Chilli', qty: '250 g', price: 52 },
    ],
    totalAmount: 294,
    status: 'Ready for Pickup',
    priority: 'Priority',
    createdAt: '09:50 AM',
    readyAt: '10:04 AM',
    orderDate: '2026-11-26',
    deliverySlotId: 'SLOT-001',
    deliverySlotLabel: 'Early Morning Harvest (07:00 - 09:30)',
  },
  {
    id: 'AC-2026-1050',
    customerName: 'Siddharth Menon',
    phone: '+91 99012 78451',
    address: '21, 4th Cross, Koramangala 4th Block, Bengaluru',
    area: 'Koramangala',
    itemsCount: 6,
    itemsList: [
      { name: 'Ooty Sweet Carrot', qty: '2 Kg', price: 108 },
      { name: 'Tender French Beans', qty: '1 Kg', price: 66 },
      { name: 'Purple Bharta Brinjal', qty: '2 Kg', price: 80 },
    ],
    totalAmount: 364,
    status: 'Ready for Pickup',
    priority: 'Standard',
    createdAt: '09:55 AM',
    readyAt: '10:11 AM',
    orderDate: '2026-11-26',
    deliverySlotId: 'SLOT-002',
    deliverySlotLabel: 'Midday Express Window (12:00 - 14:30)',
  },
  {
    id: 'AC-2026-1051',
    customerName: 'Priya Nair',
    phone: '+91 97390 22314',
    address: 'B-104, Suncity Apartments, HSR Layout Sector 2, Bengaluru',
    area: 'HSR Layout',
    itemsCount: 9,
    itemsList: [
      { name: 'Nashik Red Onion', qty: '4 Kg', price: 168 },
      { name: 'Agra Jyoti Potato', qty: '5 Kg', price: 160 },
      { name: 'Green Garden Cabbage', qty: '2 Pc', price: 58 },
    ],
    totalAmount: 542,
    status: 'Confirmed',
    priority: 'Express',
    createdAt: '10:02 AM',
    readyAt: '10:18 AM',
    orderDate: '2026-11-26',
    deliverySlotId: 'SLOT-002',
    deliverySlotLabel: 'Midday Express Window (12:00 - 14:30)',
  },
  {
    id: 'AC-2026-1052',
    customerName: 'Vikramaditya Joshi',
    phone: '+91 98452 90811',
    address: '19, 11th Main, Jayanagar 4th Block, Bengaluru',
    area: 'Jayanagar',
    itemsCount: 4,
    itemsList: [
      { name: 'Farm Fresh Tomato (Nati)', qty: '3 Kg', price: 102 },
      { name: 'Green Garden Cabbage', qty: '2 Pc', price: 58 },
    ],
    totalAmount: 215,
    status: 'Ready for Pickup',
    priority: 'Standard',
    createdAt: '10:05 AM',
    readyAt: '10:19 AM',
    orderDate: '2026-11-26',
    deliverySlotId: 'SLOT-003',
    deliverySlotLabel: 'Evening Fresh Slot (17:00 - 19:30)',
  },
  {
    id: 'AC-2026-1053',
    customerName: 'Sneha Hegde',
    phone: '+91 99801 44321',
    address: '72, Sampige Road, Malleshwaram, Bengaluru',
    area: 'Malleshwaram',
    itemsCount: 7,
    itemsList: [
      { name: 'Organic Palak', qty: '3 Bunch', price: 66 },
      { name: 'Ooty Sweet Carrot', qty: '2 Kg', price: 108 },
      { name: 'Tender French Beans', qty: '1.5 Kg', price: 99 },
    ],
    totalAmount: 412,
    status: 'Confirmed',
    priority: 'Priority',
    createdAt: '10:09 AM',
    readyAt: '10:22 AM',
    orderDate: '2026-11-26',
    deliverySlotId: 'SLOT-003',
    deliverySlotLabel: 'Evening Fresh Slot (17:00 - 19:30)',
  },
  {
    id: 'AC-2026-1054',
    customerName: 'Arvind Subramanian',
    phone: '+91 98456 77102',
    address: 'Plot 8, Whitefield Main Road, Bengaluru',
    area: 'Whitefield',
    itemsCount: 11,
    itemsList: [
      { name: 'Nashik Red Onion', qty: '5 Kg', price: 210 },
      { name: 'Agra Jyoti Potato', qty: '5 Kg', price: 160 },
      { name: 'Farm Fresh Tomato (Nati)', qty: '4 Kg', price: 136 },
    ],
    totalAmount: 690,
    status: 'Ready for Pickup',
    priority: 'Express',
    createdAt: '10:12 AM',
    readyAt: '10:25 AM',
    orderDate: '2026-11-26',
    deliverySlotId: 'SLOT-004',
    deliverySlotLabel: 'Whitefield Morning Drop (08:00 - 10:30)',
  },
  {
    id: 'AC-2026-1055',
    customerName: 'Kavitha Rao',
    phone: '+91 97400 11892',
    address: '304, Palm Meadows, Bellandur, Bengaluru',
    area: 'Bellandur',
    itemsCount: 5,
    itemsList: [
      { name: 'Purple Bharta Brinjal', qty: '2 Kg', price: 80 },
      { name: 'Guntur Green Chilli', qty: '500 g', price: 104 },
    ],
    totalAmount: 268,
    status: 'Ready for Pickup',
    priority: 'Standard',
    createdAt: '10:15 AM',
    readyAt: '10:28 AM',
    orderDate: '2026-11-26',
    deliverySlotId: 'SLOT-005',
    deliverySlotLabel: 'Whitefield Evening Drop (16:30 - 19:00)',
  },
  {
    id: 'AC-2026-1056',
    customerName: 'Nikhil Deshpande',
    phone: '+91 99005 63218',
    address: '15, 2nd Cross, Sadashivanagar, Bengaluru',
    area: 'Sadashivanagar',
    itemsCount: 6,
    itemsList: [
      { name: 'Ooty Sweet Carrot', qty: '1.5 Kg', price: 81 },
      { name: 'Organic Palak', qty: '2 Bunch', price: 44 },
      { name: 'Farm Fresh Tomato (Nati)', qty: '2 Kg', price: 68 },
    ],
    totalAmount: 335,
    status: 'Confirmed',
    priority: 'Standard',
    createdAt: '10:18 AM',
    readyAt: '10:30 AM',
    orderDate: '2026-11-26',
    deliverySlotId: 'SLOT-001',
    deliverySlotLabel: 'Early Morning Harvest (07:00 - 09:30)',
  },
  {
    id: 'AC-2026-1057',
    customerName: 'Divya Krishnan',
    phone: '+91 98441 55209',
    address: '44, 6th Block, Koramangala, Bengaluru',
    area: 'Koramangala',
    itemsCount: 7,
    itemsList: [
      { name: 'Tender French Beans', qty: '2 Kg', price: 132 },
      { name: 'Nashik Red Onion', qty: '2 Kg', price: 84 },
      { name: 'Agra Jyoti Potato', qty: '3 Kg', price: 96 },
    ],
    totalAmount: 398,
    status: 'Ready for Pickup',
    priority: 'Priority',
    createdAt: '10:20 AM',
    readyAt: '10:32 AM',
    orderDate: '2026-11-26',
    deliverySlotId: 'SLOT-003',
    deliverySlotLabel: 'Evening Fresh Slot (17:00 - 19:30)',
  },
  {
    id: 'AC-2026-1045',
    customerName: 'Meenakshi Iyer',
    phone: '+91 98802 19384',
    address: '12, 8th Main, Indiranagar, Bengaluru',
    area: 'Indiranagar',
    itemsCount: 6,
    itemsList: [
      { name: 'Farm Fresh Tomato (Nati)', qty: '2 Kg', price: 68 },
      { name: 'Nashik Red Onion', qty: '3 Kg', price: 126 },
    ],
    totalAmount: 318,
    status: 'Assigned',
    priority: 'Standard',
    createdAt: '09:10 AM',
    readyAt: '09:22 AM',
    orderDate: '2026-11-26',
    assignedPartnerId: 'DP-101',
    assignedPartnerName: 'Karthik Rao',
    assignedAt: '09:26 AM',
  },
  {
    id: 'AC-2026-1046',
    customerName: 'Sandeep Shetty',
    phone: '+91 99018 44102',
    address: '91, 1st Sector, HSR Layout, Bengaluru',
    area: 'HSR Layout',
    itemsCount: 4,
    itemsList: [
      { name: 'Agra Jyoti Potato', qty: '3 Kg', price: 96 },
      { name: 'Organic Palak', qty: '2 Bunch', price: 44 },
    ],
    totalAmount: 240,
    status: 'Assigned',
    priority: 'Express',
    createdAt: '09:18 AM',
    readyAt: '09:30 AM',
    orderDate: '2026-11-26',
    assignedPartnerId: 'DP-102',
    assignedPartnerName: 'Imran Pasha',
    assignedAt: '09:34 AM',
  },
];

export const INITIAL_DISPATCH_PARTNERS: DispatchPartner[] = [
  {
    id: 'DP-101',
    name: 'Karthik Rao',
    phone: '+91 99002 34812',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80',
    zone: 'Indiranagar',
    vehicleNumber: 'KA-03-JM-9012',
    availability: 'Available',
    assignedOrders: 1,
    completedToday: 11,
    rating: 4.9,
  },
  {
    id: 'DP-102',
    name: 'Imran Pasha',
    phone: '+91 97410 88721',
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=200&auto=format&fit=crop&q=80',
    zone: 'HSR Layout',
    vehicleNumber: 'KA-05-KL-3341',
    availability: 'Available',
    assignedOrders: 1,
    completedToday: 9,
    rating: 4.8,
  },
  {
    id: 'DP-103',
    name: 'Prashanth Gowda',
    phone: '+91 98459 33108',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    zone: 'Koramangala',
    vehicleNumber: 'KA-01-TR-4410',
    availability: 'Available',
    assignedOrders: 0,
    completedToday: 13,
    rating: 4.9,
  },
  {
    id: 'DP-104',
    name: 'Naveen Kumar',
    phone: '+91 96321 77490',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
    zone: 'Jayanagar',
    vehicleNumber: 'KA-05-MN-8821',
    availability: 'Available',
    assignedOrders: 0,
    completedToday: 8,
    rating: 4.7,
  },
  {
    id: 'DP-105',
    name: 'Manjunath Reddy',
    phone: '+91 99860 12944',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop&q=80',
    zone: 'Whitefield',
    vehicleNumber: 'KA-03-AB-5519',
    availability: 'Available',
    assignedOrders: 1,
    completedToday: 10,
    rating: 4.8,
  },
  {
    id: 'DP-106',
    name: 'Vikram Singh',
    phone: '+91 98451 10293',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&auto=format&fit=crop&q=80',
    zone: 'Indiranagar',
    vehicleNumber: 'KA-01-EQ-4829',
    availability: 'Busy',
    assignedOrders: 3,
    completedToday: 14,
    rating: 4.9,
  },
  {
    id: 'DP-107',
    name: 'Santosh Kumar',
    phone: '+91 98867 11209',
    avatar: 'https://images.unsplash.com/photo-1504257432389-52343af06ae3?w=200&auto=format&fit=crop&q=80',
    zone: 'Malleshwaram',
    vehicleNumber: 'KA-04-PQ-2210',
    availability: 'Offline',
    assignedOrders: 0,
    completedToday: 6,
    rating: 4.6,
  },
  {
    id: 'DP-108',
    name: 'Rakesh Yadav',
    phone: '+91 97422 90831',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&auto=format&fit=crop&q=80',
    zone: 'Bellandur',
    vehicleNumber: 'KA-02-XY-1190',
    availability: 'Suspended',
    assignedOrders: 0,
    completedToday: 0,
    rating: 4.1,
  },
];

export const INITIAL_DISPATCH_ACTIVITIES: DispatchAssignmentActivity[] = [
  {
    id: 'ACT-D1',
    orderId: 'AC-2026-1046',
    partnerId: 'DP-102',
    partnerName: 'Imran Pasha',
    assignedAt: '09:34 AM',
    assignedBy: 'Arjun Deshmukh',
    action: 'Assigned',
  },
  {
    id: 'ACT-D2',
    orderId: 'AC-2026-1045',
    partnerId: 'DP-101',
    partnerName: 'Karthik Rao',
    assignedAt: '09:26 AM',
    assignedBy: 'Arjun Deshmukh',
    action: 'Assigned',
  },
];
