# Luminary - Modern E-Commerce Platform

![Next.js](https://img.shields.io/badge/Next.js-15.0-black?logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue?logo=postgresql&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)
![Clerk](https://img.shields.io/badge/Clerk-Authentication-6C47FF?logo=clerk&logoColor=white)

Luminary is a modern, full-featured e-commerce platform built with Next.js 15, TypeScript, and PostgreSQL. Designed for scalability and developer experience, it features a complete storefront, admin dashboard, and robust backend architecture.

##  Features

### Storefront
- **Product Catalog**: Browse products with filtering and sorting
- **Product Details**: Detailed product pages with reviews and images
- **Shopping Cart**: Persistent cart with real-time updates
- **Checkout Flow**: Complete checkout process with order confirmation
- **User Reviews**: Product rating and review system
- **Wishlist**: Save products for later purchase

### Admin Dashboard
- **Inventory Management**: Add, edit, and manage products
- **Order Management**: Process and track customer orders
- **Review Management**: Moderate user reviews
- **Analytics Dashboard**: Sales and performance insights
- **User Management**: Customer and admin user management

### Technical Features
- **Authentication**: Clerk-powered authentication with role-based access
- **Database**: PostgreSQL with Neon serverless connection
- **Type Safety**: Full TypeScript support throughout the codebase
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Animations**: Framer Motion for smooth user interactions
- **Performance**: Next.js App Router with server components

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (store)/           # Public storefront routes
│   │   ├── page.tsx       # Homepage
│   │   ├── products/      # Product pages
│   │   ├── checkout/      # Checkout flow
│   │   └── orders/        # Order history
│   ├── admin/             # Admin dashboard routes
│   │   ├── analytics/     # Analytics dashboard
│   │   ├── inventory/     # Product management
│   │   └── orders/        # Order management
│   ├── actions/           # Server actions
│   ├── context/           # React context providers
│   └── layout.tsx         # Root layout
├── components/            # Reusable components
│   ├── storefront/        # Storefront UI components
│   ├── admin/            # Admin dashboard components
│   └── ui/               # Shared UI components
├── db/                   # Database layer
│   ├── schema.ts         # Drizzle ORM schema
│   └── index.ts          # Database connection
└── lib/                  # Utilities and helpers
```

## 🛠️ Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) with App Router
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Database**: [PostgreSQL](https://www.postgresql.org/) via [Neon](https://neon.tech/)
- **ORM**: [Drizzle ORM](https://orm.drizzle.team/)
- **Authentication**: [Clerk](https://clerk.com/)
- **UI Components**: Custom components with [Lucide React](https://lucide.dev/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Package Manager**: npm

## 🚦 Getting Started

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL database (or Neon serverless)
- Clerk account for authentication

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd ecommerce-platform
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

4. Configure your environment variables in `.env.local`:
```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_publishable_key
CLERK_SECRET_KEY=your_secret_key

# Clerk URLs
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/

# Neon Database Connection String
DATABASE_URL=postgresql://user:password@endpoint.neon.tech/neondb?sslmode=require
```

5. Set up the database:
```bash
# Push schema to database
npm run db:push

# Seed database with sample data
npm run db:seed
```

6. Run the development server:
```bash
npm run dev
```

7. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:push` - Push schema changes to database
- `npm run db:seed` - Seed database with sample data
- `npm run db:studio` - Open Drizzle Studio for database management

## 📊 Database Schema

The platform uses a relational database with the following main tables:

### Products Table
- **id**: Unique product identifier
- **name**: Product name
- **sku**: Stock keeping unit (unique)
- **category**: Product category
- **price**: Current price
- **originalPrice**: Original price (for discounts)
- **rating**: Average rating (0-5)
- **reviewCount**: Number of reviews
- **stock**: Available quantity
- **description**: Product description
- **images**: Array of image URLs
- **tags**: Product tags
- **isFeatured**: Featured product flag

### Reviews Table
- **id**: Review identifier
- **productId**: Reference to product
- **userId**: Clerk user ID
- **userName**: Reviewer name
- **userAvatar**: Reviewer avatar URL
- **rating**: Rating (1-5)
- **comment**: Review text
- **createdAt**: Review timestamp

### Orders Table
- **id**: Order identifier
- **userId**: Clerk user ID (optional)
- **orderNumber**: Unique order number
- **customerName**: Customer name
- **customerEmail**: Customer email
- **customerPhone**: Customer phone
- **totalAmount**: Order total
- **status**: Order status (Pending, Processing, Shipped, Delivered, Cancelled)
- **paymentStatus**: Payment status (Pending, Completed, Failed, Refunded)
- **shippingAddress**: Delivery address
- **paymentMethod**: Payment method

### Order Items Table
- **id**: Order item identifier
- **orderId**: Reference to order
- **productId**: Reference to product
- **quantity**: Item quantity
- **priceAtTime**: Price at time of purchase

## 🔐 Authentication & Authorization

The platform uses Clerk for authentication with role-based access control:

- **Customers**: Can browse products, place orders, and write reviews
- **Admins**: Full access to admin dashboard and management features

User roles are stored in the `users` table with the following values:
- `customer`: Regular customers
- `admin`: Platform administrators

## 🎨 Design System

The platform uses a consistent design system with:

- **Tailwind CSS**: Utility-first CSS framework
- **Responsive Breakpoints**: Mobile-first responsive design
- **Color Palette**: Custom color scheme defined in `tailwind.config.js`
- **Typography**: Google Inter font
- **Component Library**: Reusable UI components in `src/components/ui/`

## 📱 Key Pages

### Public Storefront
- `/` - Homepage with featured products
- `/products/[id]` - Product details with reviews
- `/checkout` - Checkout process
- `/checkout/success` - Order confirmation
- `/orders` - User order history
- `/sign-in` - Sign in page
- `/sign-up` - Sign up page

### Admin Dashboard
- `/admin` - Dashboard overview
- `/admin/inventory` - Product management
- `/admin/orders` - Order management
- `/admin/reviews` - Review moderation
- `/admin/analytics` - Sales analytics

##  Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is proprietary software.

##  Acknowledgements

- [Next.js](https://nextjs.org/) - The React framework
- [Drizzle ORM](https://orm.drizzle.team/) - TypeScript ORM
- [Tailwind CSS](https://tailwindcss.com/) - CSS framework
- [Clerk](https://clerk.com/) - Authentication
- [Framer Motion](https://www.framer.com/motion/) - Animation library
- [Lucide React](https://lucide.dev/) - Icon library

---

