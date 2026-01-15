import { Suspense } from 'react';
import { getCurrentUser, canViewAllBuyers } from '@/lib/auth';
import { db, buyers } from '@/lib/db';
import { eq, desc, asc, and, ilike, or, sql } from 'drizzle-orm';
import BuyersList from '@/components/buyers-list';
import Navigation from '@/components/navigation';
import { redirect } from 'next/navigation';

interface BuyersPageProps {
  searchParams: Promise<{
    page?: string;
    search?: string;
    city?: string;
    propertyType?: string;
    status?: string;
    timeline?: string;
    sort?: string;
  }>;
}

async function getBuyers(searchParams: BuyersPageProps['searchParams']) {
  const user = await getCurrentUser();
  
  if (!user) {
    redirect('/login');
  }

  const params = await searchParams;
  const page = parseInt(params.page || '1');
  const limit = 10;
  const offset = (page - 1) * limit;

  // Build where conditions - admins can see all, others only their own
  const conditions = canViewAllBuyers(user) ? [] : [eq(buyers.ownerId, user.id)];
  
  if (params.search) {
    conditions.push(
      or(
        ilike(buyers.fullName, `%${params.search}%`),
        ilike(buyers.phone, `%${params.search}%`),
        ilike(buyers.email, `%${params.search}%`)
      )!
    );
  }

  if (params.city) {
    conditions.push(eq(buyers.city, params.city as 'Chandigarh' | 'Mohali' | 'Zirakpur' | 'Panchkula' | 'Other'));
  }

  if (params.propertyType) {
    conditions.push(eq(buyers.propertyType, params.propertyType as 'Apartment' | 'Villa' | 'Plot' | 'Office' | 'Retail'));
  }

  if (params.status) {
    conditions.push(eq(buyers.status, params.status as 'New' | 'Qualified' | 'Contacted' | 'Visited' | 'Negotiation' | 'Converted' | 'Dropped'));
  }

  if (params.timeline) {
    conditions.push(eq(buyers.timeline, params.timeline as '0-3m' | '3-6m' | '>6m' | 'Exploring'));
  }

  // Build sort order
  let orderBy = desc(buyers.updatedAt);
  if (params.sort) {
    const [field, direction] = params.sort.split(':');
    if (field && direction) {
      switch (field) {
        case 'fullName':
          orderBy = direction === 'asc' ? asc(buyers.fullName) : desc(buyers.fullName);
          break;
        case 'phone':
          orderBy = direction === 'asc' ? asc(buyers.phone) : desc(buyers.phone);
          break;
        case 'city':
          orderBy = direction === 'asc' ? asc(buyers.city) : desc(buyers.city);
          break;
        case 'propertyType':
          orderBy = direction === 'asc' ? asc(buyers.propertyType) : desc(buyers.propertyType);
          break;
        case 'budgetMin':
          orderBy = direction === 'asc' ? asc(buyers.budgetMin) : desc(buyers.budgetMin);
          break;
        case 'budgetMax':
          orderBy = direction === 'asc' ? asc(buyers.budgetMax) : desc(buyers.budgetMax);
          break;
        case 'timeline':
          orderBy = direction === 'asc' ? asc(buyers.timeline) : desc(buyers.timeline);
          break;
        case 'status':
          orderBy = direction === 'asc' ? asc(buyers.status) : desc(buyers.status);
          break;
        case 'updatedAt':
          orderBy = direction === 'asc' ? asc(buyers.updatedAt) : desc(buyers.updatedAt);
          break;
        case 'createdAt':
          orderBy = direction === 'asc' ? asc(buyers.createdAt) : desc(buyers.createdAt);
          break;
      }
    }
  }

  // Get total count
  const [totalResult] = await db
    .select({ count: sql<number>`count(*)` })
    .from(buyers)
    .where(and(...conditions));

  const total = Number(totalResult?.count || 0);

  // Get paginated results
  const results = await db
    .select()
    .from(buyers)
    .where(and(...conditions))
    .orderBy(orderBy)
    .limit(limit)
    .offset(offset);

  return {
    buyers: results,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
    filters: params,
  };
}

export default async function BuyersPage({ searchParams }: BuyersPageProps) {
  const data = await getBuyers(searchParams);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/30">
      <Navigation />
      
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-white/[0.05] bg-[size:20px_20px]"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
          <div className="max-w-4xl">
            <div className="flex items-center space-x-2 mb-4">
              <div className="h-2 w-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-blue-100 text-sm font-medium">Live Dashboard</span>
            </div>
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
              Your Buyer Portfolio
            </h1>
            <p className="text-xl text-blue-100 leading-relaxed">
              Track and manage your real estate leads with powerful, professional tools
            </p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Leads</p>
                <p className="text-2xl font-bold text-foreground">{data.pagination.total}</p>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-blue-600 font-semibold text-lg">📊</span>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Leads</p>
                <p className="text-2xl font-bold text-foreground">
                  {data.buyers.filter(b => !['Converted', 'Dropped'].includes(b.status)).length}
                </p>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-green-600 font-semibold text-lg">🏠</span>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Converted</p>
                <p className="text-2xl font-bold text-foreground">
                  {data.buyers.filter(b => b.status === 'Converted').length}
                </p>
              </div>
              <div className="h-12 w-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                <span className="text-emerald-600 font-semibold text-lg">✅</span>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">This Month</p>
                <p className="text-2xl font-bold text-foreground">
                  {data.buyers.filter(b => {
                    const monthAgo = new Date();
                    monthAgo.setMonth(monthAgo.getMonth() - 1);
                    return new Date(b.createdAt) > monthAgo;
                  }).length}
                </p>
              </div>
              <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <span className="text-purple-600 font-semibold text-lg">📈</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <Suspense fallback={
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="animate-pulse">
              <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
              <div className="space-y-4">
                {[1,2,3].map(i => (
                  <div key={i} className="h-16 bg-gray-200 rounded"></div>
                ))}
              </div>
            </div>
          </div>
        }>
          <BuyersList 
            buyers={data.buyers} 
            pagination={data.pagination}
            filters={data.filters}
          />
        </Suspense>
      </div>
    </div>
  );
}
