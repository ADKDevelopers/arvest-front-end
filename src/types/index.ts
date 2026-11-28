export type UserRole = 'admin' | 'supervisor';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  phone: string;
  status: 'Active' | 'Inactive';
  lastLogin: string;
}

export type OrderStatus =
  | 'New'
  | 'Confirmed'
  | 'Preparing'
  | 'Ready for Pickup'
  | 'Assigned'
  | 'Picked Up'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled'
  | 'Return Requested'
  | 'Returned'
  | 'Refunded';

export type PaymentStatus = 'Paid' | 'Pending' | 'Failed' | 'Refunded';
export type PaymentMethod = 'UPI' | 'Card' | 'NetBanking' | 'Cash on Delivery' | 'Wallet';

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  unit: ProductUnit;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface OrderTimelineEvent {
  status: string;
  timestamp: string;
  note?: string;
  completed: boolean;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  locationArea: string;
  orderDate: string;
  items: OrderItem[];
  itemSubtotal: number;
  deliveryFee: number;
  discount: number;
  finalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  transactionRef: string;
  orderStatus: OrderStatus;
  deliveryPartnerId?: string;
  deliveryPartnerName?: string;
  deliveryPartnerPhone?: string;
  assignedAt?: string;
  estimatedDeliveryTime?: string;
  timeline: OrderTimelineEvent[];
}

export type ProductUnit = 'Kg' | 'Gram' | 'Piece' | 'Bunch' | 'Packet';
export type ProductStatus = 'Active' | 'Inactive' | 'Out of Stock' | 'Draft';

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  images: string[];
  categoryId: string;
  categoryName: string;
  farmerId: string;
  farmerName: string;
  purchasePrice: number;
  sellingPrice: number;
  mrp: number;
  unit: ProductUnit;
  unitWeightLabel: string;
  stockQuantity: number;
  reservedStock: number;
  minStockAlert: number;
  isAvailable: boolean;
  isFeatured: boolean;
  showOnCustomerApp: boolean;
  status: ProductStatus;
  salesCount: number;
  revenueGenerated: number;
  expiryDaysLeft: number;
  lastUpdated: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  productCount: number;
  isVisible: boolean;
  sortOrder: number;
}

export type AdjustmentType =
  | 'Stock received'
  | 'Stock correction'
  | 'Damaged stock'
  | 'Wastage'
  | 'Returned stock';

export interface InventoryHistoryEntry {
  id: string;
  productId: string;
  productName: string;
  type: AdjustmentType;
  quantityChange: number;
  unit?: string;
  previousStock: number;
  newStock: number;
  reason: string;
  notes?: string;
  performedBy: string;
  timestamp: string;
}

export type QualityGrade = 'Grade A' | 'Grade B' | 'Grade C';

export interface VendorProductSupply {
  id: string;
  productName: string;
  category: string;
  purchasePrice: number;
  unit: ProductUnit;
  supplyQuantity: number;
  supplyFrequency: 'Daily' | 'Alternate Days' | 'Weekly' | 'Seasonal';
  qualityGrade: QualityGrade;
}

export interface Farmer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  village: string;
  district: string;
  state: string;
  pincode?: string;
  bankAccountMasked: string;
  ifscCode: string;
  farmerIdNumber: string;
  avatar: string;
  totalProducts: number;
  totalSuppliedKg: number;
  totalOrdersCount: number;
  pendingPayout: number;
  paidAmount: number;
  status: 'Active' | 'Inactive';
  joinedDate: string;
  suppliedProducts?: VendorProductSupply[];
}

export interface CustomerAddress {
  id: string;
  label: string;
  addressLine: string;
  area: string;
  pincode: string;
  isDefault: boolean;
}

export interface WalletTransaction {
  id: string;
  type: 'Credit' | 'Debit';
  amount: number;
  description: string;
  date: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  avatar: string;
  registrationDate: string;
  totalOrders: number;
  totalSpending: number;
  walletBalance: number;
  status: 'Active' | 'Inactive';
  addresses: CustomerAddress[];
  wishlist: string[];
  walletTransactions: WalletTransaction[];
  referralCode: string;
  referralsCount: number;
  supportNotes: string[];
}

export type PartnerApprovalStatus = 'Pending Approval' | 'Approved' | 'Rejected' | 'Suspended';
export type PartnerAvailability = 'Available' | 'Busy' | 'Offline';

export interface DeliveryPartner {
  id: string;
  name: string;
  phone: string;
  email: string;
  avatar: string;
  registrationDate: string;
  approvalStatus: PartnerApprovalStatus;
  availability: PartnerAvailability;
  rejectionReason?: string;
  totalDeliveries: number;
  completedDeliveriesToday: number;
  cancelledDeliveries: number;
  currentAssignedOrders: number;
  monthlyPerformance: number;
  earningsTotal: number;
  earningsThisMonth: number;
  vehicleNumber: string;
  drivingLicense: string;
  rcNumber: string;
  aadhaarMasked: string;
  documents: {
    label: string;
    fileName: string;
    verified: boolean;
    previewUrl: string;
  }[];
  mockCoords: { x: number; y: number; zone: string };
}

export type DiscountType = 'Percentage' | 'Flat Amount';

export interface Offer {
  id: string;
  name: string;
  code: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderAmount: number;
  maxDiscount: number;
  startDate: string;
  endDate: string;
  applicableCategories: string[];
  applicableProducts: string[];
  usageCount: number;
  usageLimit: number;
  isActive: boolean;
  bannerTagline: string;
}

export type ReturnStatus =
  | 'Requested'
  | 'Under Review'
  | 'Approved'
  | 'Rejected'
  | 'Refund Processing'
  | 'Refunded';

export interface ReturnRequest {
  id: string;
  orderId: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  productId: string;
  productName: string;
  productImage: string;
  quantity: number;
  reason: string;
  description: string;
  returnDate: string;
  refundAmount: number;
  status: ReturnStatus;
  uploadedImages: string[];
  timeline: { label: string; time: string; done: boolean }[];
}

export type NotificationCategory =
  | 'Order'
  | 'Return'
  | 'Inventory'
  | 'Delivery'
  | 'Payment'
  | 'System';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  timestamp: string;
  isRead: boolean;
  linkTo?: string;
}

export interface ActivityLog {
  id: string;
  type: 'order' | 'product' | 'partner' | 'stock' | 'refund' | 'admin';
  title: string;
  description: string;
  actor: string;
  timestamp: string;
}

export interface AppSettings {
  businessName: string;
  supportEmail: string;
  supportPhone: string;
  businessAddress: string;
  deliveryCharge: number;
  freeDeliveryAbove: number;
  minOrderValue: number;
  standardDeliveryMins: number;
  deliveryServiceEnabled: boolean;
  codEnabled: boolean;
  upiEnabled: boolean;
  cardsEnabled: boolean;
  emailNotifications: boolean;
  smsNotifications: boolean;
  orderAlerts: boolean;
}
