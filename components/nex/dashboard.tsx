'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from './sidebar';
import { Topbar } from './topbar';
import { MetricsGrid } from './metrics-grid';
import { NotificationsFeed } from './notifications-feed';
import { CasaDoDia } from './casa-do-dia';
import { TelasAbertas } from './telas-abertas';
import { MetasList } from './metas-list';
import { RemessasTable } from './remessas-table';
import { RankingList } from './ranking-list';
import { SlotsList } from './slots-list';
import { TotalBar } from './total-bar';
import { PerformancePage } from './pages/performance';
import { ChavesPixPage } from './pages/chaves-pix';
import { OperadoresPage } from './pages/operadores';
import { FaturamentoPage } from './pages/faturamento';
import { RedesPage } from './pages/redes';
import { MetasDashboardPage } from './pages/metas-dashboard';
import { CustosPage } from './pages/custos';
import { ModoOperacaoPage } from './pages/modo-operacao';
import { AdminUsuarios } from './pages/admin-usuarios';
import { ToastNotifications } from './toast-notifications';
import { RemessaAtivaModal } from './remessa-ativa-modal';
import { useStore } from '@/lib/store';

export function Dashboard() {
  const [activePage, setActivePage] = useState('operador');
  const autoEvent = useStore((state) => state.autoEvent);
  const addNotification = useStore((state) => state.addNotification);

  // Initial seed notifications
  useEffect(() => {
    // Seed initial notifications
    addNotification('dep', 'VOY', 'Conta #089', 47.00, 'Deposito registrado');
    addNotification('bau', 'WE', 'Conta #045', 22.50, 'Bau conquistado');
    addNotification('saq', 'W1', 'Conta #023', 65.00, 'Saque efetuado');

    // Seed initial remessas
    const { addRemessa } = useStore.getState();
    const casas = ['VOY', 'WE', 'W1', 'BASSIN'];
    for (let i = 0; i < 8; i++) {
      const casa = casas[Math.floor(Math.random() * 4)];
      const dep = Math.floor(Math.random() * 200 + 80);
      const bau = Math.floor(Math.random() * 60 + 10);
      const saq = Math.floor(dep * (0.85 + Math.random() * 0.3));
      addRemessa(casa, dep, saq, bau);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto events interval
  useEffect(() => {
    const interval = setInterval(() => {
      autoEvent();
    }, 2800);
    return () => clearInterval(interval);
  }, [autoEvent]);

  const renderPage = () => {
    switch (activePage) {
      case 'modo-operacao':
        return <ModoOperacaoPage />;
      case 'operadores':
        return <OperadoresPage />;
      case 'faturamento':
        return <FaturamentoPage />;
      case 'redes':
        return <RedesPage />;
      case 'metas':
        return <MetasDashboardPage />;
      case 'custos':
        return <CustosPage />;
      case 'performance':
        return <PerformancePage />;
      case 'pix':
        return <ChavesPixPage />;
      case 'admin-usuarios':
        return <AdminUsuarios />;
      default:
        return (
          <div className="p-6 flex-1 overflow-y-auto">
            {/* Metrics Grid */}
            <MetricsGrid />

            {/* Main Panels - Notifications + Casa do Dia + Telas */}
            <div className="grid grid-cols-[1fr_380px] gap-4 mb-4">
              <NotificationsFeed />
              <div className="flex flex-col gap-4">
                <CasaDoDia />
                <TelasAbertas />
              </div>
            </div>

            {/* Metas + Remessas */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <MetasList />
              <RemessasTable />
            </div>

            {/* Ranking + Slots */}
            <div className="grid grid-cols-2 gap-4">
              <RankingList />
              <SlotsList />
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--nex-bg)]">
      <Sidebar activePage={activePage} onPageChange={setActivePage} />
      
      <main className="flex-1 flex flex-col overflow-hidden">
        <Topbar />
        {renderPage()}
        <TotalBar />
      </main>

      {/* Toast Notifications */}
      <ToastNotifications />
      
      {/* Modal de Remessa Ativa */}
      <RemessaAtivaModal />
    </div>
  );
}
