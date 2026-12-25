import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { AppShell } from './components/layout/AppShell';
import { ToastContainer } from './components/ui/Primitives';
import { PortalPage } from './pages/PortalPage';
import { DashboardPage } from './pages/DashboardPage';
import { AffiliateHubPage } from './pages/AffiliateHubPage';
import { PassportPage } from './pages/PassportPage';
import { BrandsPage } from './pages/BrandsPage';
import { ProductsPage } from './pages/ProductsPage';
import { CampaignsPage } from './pages/CampaignsPage';
import { LinksPage } from './pages/LinksPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { CommissionsPage } from './pages/CommissionsPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { PayoutsPage } from './pages/PayoutsPage';
import { WebhooksPage } from './pages/WebhooksPage';
import { AffiliatesPage } from './pages/AffiliatesPage';
import { ContentStudioPage } from './pages/ContentStudioPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { SettingsPage } from './pages/SettingsPage';
import { AdminConsolePage } from './pages/AdminConsolePage';

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/portal" element={<PortalPage />} />
          <Route
            path="/*"
            element={
              <AppShell>
                <Routes>
                  <Route path="/" element={<DashboardPage />} />
                  <Route path="/hub" element={<AffiliateHubPage />} />
                  <Route path="/passport" element={<PassportPage />} />
                  <Route path="/brands" element={<BrandsPage />} />
                  <Route path="/products" element={<ProductsPage />} />
                  <Route path="/campaigns" element={<CampaignsPage />} />
                  <Route path="/links" element={<LinksPage />} />
                  <Route path="/analytics" element={<AnalyticsPage />} />
                  <Route path="/commissions" element={<CommissionsPage />} />
                  <Route path="/transactions" element={<TransactionsPage />} />
                  <Route path="/payouts" element={<PayoutsPage />} />
                  <Route path="/webhooks" element={<WebhooksPage />} />
                  <Route path="/affiliates" element={<AffiliatesPage />} />
                  <Route path="/content" element={<ContentStudioPage />} />
                  <Route path="/notifications" element={<NotificationsPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="/admin" element={<AdminConsolePage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </AppShell>
            }
          />
        </Routes>
        <ToastContainer />
      </BrowserRouter>
    </StoreProvider>
  );
}
