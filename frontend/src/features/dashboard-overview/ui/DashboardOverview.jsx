import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  RefreshCw,
  ShoppingBag,
  Table,
  TicketIcon,
  UtensilsCrossed,
} from 'lucide-react';
import { useAuth } from '@entities/session';
import { formatRole } from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';
import heroBannerFood from '@shared/assets/dashboard/hero-banner-food.webp';
import useDashboard from '../model/useDashboard.js';
import AiExecutiveSummaryCard from './AiExecutiveSummaryCard.jsx';
import CategorySharesCard from './CategorySharesCard.jsx';
import DashboardKpiCards from './DashboardKpiCards.jsx';
import KitchenPrepSuggestionsCard from './KitchenPrepSuggestionsCard.jsx';
import RecentOrdersCard from './RecentOrdersCard.jsx';
import RevenueForecastCard from './RevenueForecastCard.jsx';
import TopSellingDishesCard from './TopSellingDishesCard.jsx';

const DashboardOverview = () => {
  const { user } = useAuth();
  const aiSummaryRef = useRef(null);
  const {
    businessToday,
    loading,
    error,
    refetch,
    todayRevenue,
    todayOrders,
    avgOrderValue,
    tablesContext,
    topDishes,
    categoryShares,
    recentOrders,
    revenueForecastData,
    popularDishesForecast,
  } = useDashboard();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const { isEn, language } = useTranslation('dashboard');

  const handleManualRefresh = async () => {
    try {
      setIsRefreshing(true);
      await refetch();
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleHeroAnalyze = () => {
    aiSummaryRef.current?.triggerAnalyze();
  };

  if (loading) {
    return (
      <div className="flex min-h-[480px] flex-col items-center justify-center gap-3">
        <div className="relative flex items-center justify-center">
          <div className="h-14 w-14 animate-spin rounded-full border-4 border-[var(--qros-line)] border-t-[var(--qros-forest)]" />
          <Activity className="absolute h-6 w-6 animate-pulse text-[var(--qros-orange)]" />
        </div>
        <p className="text-sm font-semibold text-[var(--qros-muted)]">
          {isEn ? 'Updating business metrics...' : 'Đang cập nhật số liệu kinh doanh...'}
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[480px] items-center justify-center p-6">
        <div className="qros-admin-tray max-w-md text-center shadow-xl">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--qros-orange)]/15 text-[var(--qros-orange)]">
            <AlertCircle size={30} />
          </div>
          <h3 className="qros-admin-head mb-1 text-2xl text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
            {isEn ? 'Unable to load data' : 'Không thể tải dữ liệu'}
          </h3>
          <p className="mb-6 text-sm text-[var(--qros-muted)]">
            {isEn
              ? 'An error occurred connecting to the server. Please check your network.'
              : 'Đã xảy ra lỗi khi kết nối với máy chủ. Vui lòng kiểm tra lại đường truyền mạng.'}
          </p>
          <button type="button" onClick={() => refetch()} className="qros-admin-btn-pri">
            <RefreshCw size={16} />
            <span>{isEn ? 'Retry' : 'Thử lại ngay'}</span>
          </button>
        </div>
      </div>
    );
  }

  const roleLabel = formatRole(user?.role, language);

  return (
    <div className="w-full min-w-0 space-y-4 animate-fade-in-up">
      {/* Desktop Hero Banner */}
      <section className="qros-admin-hero">
        <svg
          className="pointer-events-none absolute top-0 left-0 w-[220px]"
          viewBox="0 0 220 120"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M0 0h200C150 20 120 60 90 110 70 70 40 40 0 30z"
            fill="var(--qros-forest-hover)"
            opacity=".55"
          />
          <path d="M0 70C60 60 120 30 190 6" stroke="var(--qros-lime)" strokeWidth="4" strokeLinecap="round" />
        </svg>
        <svg
          className="pointer-events-none absolute right-0 bottom-0 w-[240px]"
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M240 110H60c40-10 90-40 130-90 20 20 40 30 50 40z"
            fill="var(--qros-forest-hover)"
            opacity=".55"
          />
          <path
            d="M40 106C120 100 190 70 240 30"
            stroke="var(--qros-lime)"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>

        <div className="qros-admin-hero-copy">
          <p className="qros-admin-script m-0 text-[28px] text-[var(--qros-lime)]">
            {isEn ? `Welcome back, ${roleLabel}` : `Chào mừng trở lại, ${roleLabel}`}
          </p>
          <h1 className="qros-admin-head m-0 text-[46px] leading-[1.05] text-white xl:text-[54px]">
            {isEn ? 'Business overview' : 'Tổng quan kinh doanh'}
          </h1>
          <p className="mt-2 mb-5 max-w-[460px] text-sm text-white/90">
            {isEn
              ? 'Track revenue, table performance and AI-powered business forecasts for today shift.'
              : 'Theo dõi doanh thu, hiệu suất vận hành bàn và dự báo kinh doanh thông minh trong ca hôm nay.'}
          </p>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={handleHeroAnalyze} className="qros-admin-btn-pri">
              {isEn ? 'Analyze with AI →' : 'Phân tích bằng AI →'}
            </button>
            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={isRefreshing}
              className="qros-admin-btn"
            >
              <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
              <span>
                {isRefreshing
                  ? isEn
                    ? 'Refreshing...'
                    : 'Đang cập nhật...'
                  : isEn
                    ? 'Refresh metrics'
                    : 'Làm mới số liệu'}
              </span>
            </button>
          </div>
        </div>

        <div className="qros-admin-hero-art" aria-hidden="true">
          <img src={heroBannerFood} alt="" />
        </div>
      </section>

      {/* Mobile Quick Actions */}
      <section className="qros-mobile-qa" aria-label={isEn ? 'Quick actions' : 'Lối tắt nhanh'}>
        <Link to="/admin/takeaway">
          <span className="qros-admin-ic qros-ic-2">
            <ShoppingBag size={20} />
          </span>
          <span>{isEn ? 'Takeaway' : 'Đơn mang về'}</span>
        </Link>
        <Link to="/admin/tables">
          <span className="qros-admin-ic qros-ic-3">
            <Table size={20} />
          </span>
          <span>{isEn ? 'Tables' : 'Quản lý bàn'}</span>
        </Link>
        <Link to="/admin/kitchen">
          <span className="qros-admin-ic qros-ic-1">
            <UtensilsCrossed size={20} />
          </span>
          <span>{isEn ? 'Kitchen' : 'Nhà bếp'}</span>
        </Link>
        <Link to="/admin/voucher">
          <span className="qros-admin-ic qros-ic-4">
            <TicketIcon size={20} />
          </span>
          <span>{isEn ? 'Vouchers' : 'Voucher'}</span>
        </Link>
      </section>

      {/* 1. 4 Stats KPI Cards */}
      <DashboardKpiCards
        todayRevenue={todayRevenue}
        todayOrders={todayOrders}
        tablesContext={tablesContext}
        avgOrderValue={avgOrderValue}
        isEn={isEn}
      />

      {/* 2. AI Executive Summary */}
      <AiExecutiveSummaryCard ref={aiSummaryRef} businessToday={businessToday} />

      {/* 3. AI Forecasting & Kitchen Prep */}
      <div className="qros-admin-two">
        <RevenueForecastCard
          revenueForecastData={revenueForecastData}
          isEn={isEn}
          language={language}
        />
        <KitchenPrepSuggestionsCard
          popularDishesForecast={popularDishesForecast}
          isEn={isEn}
          language={language}
        />
      </div>

      {/* 4. Category Shares, Top 5 Dishes & Recent Orders */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <CategorySharesCard categoryShares={categoryShares} isEn={isEn} />
        <TopSellingDishesCard topDishes={topDishes} isEn={isEn} />
        <RecentOrdersCard recentOrders={recentOrders} isEn={isEn} language={language} />
      </div>
    </div>
  );
};

export default DashboardOverview;
