export const mockUser = {
  id: 'user-1',
  email: 'user@test.com',
  password: '$2a$10$hashhashhashhashhashhashhashhashhashha',
  name: 'Test User',
  avatar: null,
  role: 'USER' as const,
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
};

export const mockOwner = {
  ...mockUser,
  id: 'owner-1',
  email: 'owner@test.com',
  role: 'OWNER' as const,
};

export const mockAdmin = {
  ...mockUser,
  id: 'admin-1',
  email: 'admin@test.com',
  role: 'ADMIN' as const,
};

export const mockListing = {
  id: 'listing-1',
  title: 'Test Listing',
  description: 'A nice place',
  price: 1000,
  isActive: true,
  ownerId: 'owner-1',
  categoryId: 'category-1',
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
};

export const mockBooking = {
  id: 'booking-1',
  userId: 'user-1',
  listingId: 'listing-1',
  dateFrom: new Date('2026-07-01'),
  dateTo: new Date('2026-07-05'),
  status: 'PENDING' as const,
  totalPrice: 4000,
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
};

export const mockReview = {
  id: 'review-1',
  userId: 'user-1',
  listingId: 'listing-1',
  rating: 5,
  comment: 'Great!',
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
};

export const mockPayment = {
  id: 'payment-1',
  bookingId: 'booking-1',
  amount: 4000,
  status: 'PENDING' as const,
  method: 'CARD' as const,
  createdAt: new Date('2026-01-01'),
};
