# रसोई राजा (Rasoi Raja) - King of Kitchens POS System

A production-ready, mobile-responsive Pizza Shop POS system built with Next.js, TailwindCSS, shadcn/ui, and Supabase. "रसोई राजा" means "King of Kitchens" in Hindi, representing our commitment to culinary excellence.

## Features

- 🍕 **Complete POS System** - Order management, product selection, modifiers, split payments
- 👨‍🍳 **Kitchen Display System (KDS)** - Real-time order tracking and preparation management
- 📦 **Inventory Management** - Track ingredients, stock levels, and automatic deduction
- 👥 **Customer CRM** - Customer profiles, loyalty points, and order history
- 📊 **Reports & Analytics** - Sales reports, inventory reports, and data export
- 🏪 **Multi-branch Support** - Manage multiple store locations
- 🧾 **Receipt Generation** - Print thermal receipts and digital receipts
- 📱 **Mobile Responsive** - Touch-friendly interface for tablets and mobile devices
- ⚡ **Real-time Updates** - Live updates using Supabase Realtime

## Tech Stack

- **Frontend**: Next.js 15 (App Router), TypeScript, TailwindCSS
- **UI Components**: shadcn/ui, Radix UI
- **Backend**: Supabase (Auth, Postgres, Realtime, Storage)
- **Database**: PostgreSQL with comprehensive schema
- **Deployment**: Vercel-ready

## Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account
- Git

## Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd dominos-pos
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Settings > API to get your project URL and anon key
3. Go to Settings > Database to get your service role key

### 4. Environment Variables

Create a `.env.local` file in the root directory:

```bash
cp env.local.example .env.local
```

Fill in your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=DominoPOS
```

### 5. Database Setup

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Copy and paste the contents of `supabase/migrations/001_schema.sql`
4. Run the SQL script to create all tables, functions, and seed data

### 6. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Schema

The system includes a comprehensive database schema with the following main tables:

- **User Management**: `profiles`, `branches`
- **Product Management**: `products`, `categories`, `modifiers`, `modifier_options`
- **Inventory**: `ingredients`, `inventory`, `inventory_transactions`
- **Orders**: `orders`, `order_items`, `order_item_modifiers`
- **Payments**: `payments`, `receipts`, `coupons`
- **Kitchen**: `kitchen_orders`
- **Customers**: `customers`

## User Roles

The system supports role-based access control:

- **Admin**: Full system access
- **Manager**: Branch management and reporting
- **Cashier**: POS operations and order management
- **Kitchen**: Kitchen display and order preparation
- **Rider**: Delivery management

## Key Features

### POS System
- Product selection with modifiers (size, crust, toppings)
- Order management (dine-in, takeaway, delivery)
- Split payments and coupon support
- Real-time order tracking

### Kitchen Display System
- Live order queue with priority management
- Preparation time tracking
- Order status updates
- Kitchen staff assignment

### Inventory Management
- Ingredient tracking with automatic deduction
- Low stock alerts
- Stock adjustments and waste tracking
- Supplier management

### Customer Management
- Customer profiles and contact information
- Loyalty points system
- Order history and preferences
- Customer analytics

### Reporting
- Sales reports with filtering options
- Inventory reports and alerts
- Customer analytics
- Data export (CSV, PDF)

## Mobile Responsiveness

The system is fully responsive and optimized for:
- Desktop computers (full sidebar navigation)
- Tablets (collapsible sidebar)
- Mobile phones (bottom navigation)
- Touch screens (minimum 44px touch targets)

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Environment Variables for Production

```env
NEXT_PUBLIC_SUPABASE_URL=your_production_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_production_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_production_service_role_key
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
NEXT_PUBLIC_APP_NAME=DominoPOS
```

## Testing

Run the test suite:

```bash
npm test
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the GitHub repository.

## Roadmap

- [ ] Stripe payment integration
- [ ] Advanced reporting dashboard
- [ ] Mobile app (React Native)
- [ ] Multi-language support
- [ ] Advanced inventory forecasting
- [ ] Integration with delivery platforms
- [ ] Advanced analytics and AI insights

---

Built with ❤️ using Next.js, Supabase, and shadcn/ui