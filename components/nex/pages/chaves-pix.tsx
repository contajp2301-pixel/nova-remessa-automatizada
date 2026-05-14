'use client';

import { useState } from 'react';
import { RefreshCw, Upload, Download, Copy, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

type PixType = 'todos' | 'telefone' | 'cpf' | 'email' | 'evp';

interface PixKey {
  id: string;
  type: PixType;
  value: string;
  banco?: string;
}

const pixTypeLabels: Record<PixType, string> = {
  todos: 'Todos',
  telefone: 'Telefone',
  cpf: 'CPF',
  email: 'Email',
  evp: 'EVP',
};

export function ChavesPixPage() {
  const [activeTab, setActiveTab] = useState<PixType>('todos');
  const [keys, setKeys] = useState<PixKey[]>([]);
  const [inputText, setInputText] = useState('');
  const [banco, setBanco] = useState('');

  const stats = {
    total: keys.length,
    validas: keys.length,
    telefone: keys.filter(k => k.type === 'telefone').length,
    cpf: keys.filter(k => k.type === 'cpf').length,
    email: keys.filter(k => k.type === 'email').length,
    evp: keys.filter(k => k.type === 'evp').length,
  };

  const detectType = (value: string): PixType => {
    if (/^\d{11}$/.test(value.replace(/\D/g, ''))) return 'telefone';
    if (/^\d{11}$/.test(value.replace(/\D/g, '')) || /^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(value)) return 'cpf';
    if (/@/.test(value)) return 'email';
    if (/^[a-f0-9-]{36}$/i.test(value)) return 'evp';
    return 'telefone';
  };

  const handleImport = () => {
    const lines = inputText.split('\n').filter(l => l.trim());
    const newKeys: PixKey[] = lines.map((line, i) => ({
      id: `key-${Date.now()}-${i}`,
      type: detectType(line.trim()),
      value: line.trim(),
      banco: banco || undefined,
    }));
    setKeys([...keys, ...newKeys]);
    setInputText('');
    setBanco('');
  };

  const filteredKeys = activeTab === 'todos' 
    ? keys 
    : keys.filter(k => k.type === activeTab);

  return (
    <div className="p-6 flex-1 overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Chaves PIX</h1>
          <p className="text-sm text-[var(--nex-text3)] mt-1">
            Gerencie e importe chaves em lote · deteccao automatica
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="bg-transparent text-[var(--nex-text2)] border-[var(--input)] hover:bg-[var(--nex-bg3)] hover:text-[var(--nex-text)]"
        >
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
          Sync
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-6 gap-3 mb-6">
        {[
          { label: 'TOTAL', value: stats.total, color: 'var(--nex-blue)' },
          { label: 'VALIDAS', value: stats.validas, color: 'var(--nex-green)' },
          { label: 'TELEFONE', value: stats.telefone, color: 'var(--nex-gold)' },
          { label: 'CPF', value: stats.cpf, color: 'var(--nex-purple)' },
          { label: 'EMAIL', value: stats.email, color: 'var(--nex-blue)' },
          { label: 'EVP', value: stats.evp, color: 'var(--nex-red)' },
        ].map((stat) => (
          <div 
            key={stat.label}
            className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-4 relative overflow-hidden"
            style={{ borderLeftColor: stat.color, borderLeftWidth: '3px' }}
          >
            <div 
              className="text-2xl font-bold font-mono"
              style={{ color: stat.color }}
            >
              {stat.value}
            </div>
            <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mt-1">
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Import Panel */}
        <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-[var(--nex-red)]">+</span>
            <div>
              <div className="font-semibold">Importar chaves</div>
              <div className="text-xs text-[var(--nex-text3)]">1 chave por linha · detecta tipo automaticamente</div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-2 block">
                CHAVES PIX
              </label>
              <Textarea
                placeholder={`11999887766\n123.456.789-00\noperador@email.com\nchave-evp-uuid...`}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="bg-[var(--nex-bg4)] border-[var(--border)] text-[var(--nex-text)] placeholder:text-[var(--nex-text3)] min-h-[180px] font-mono text-sm"
              />
            </div>

            <div>
              <label className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-2 block">
                BANCO (OPCIONAL)
              </label>
              <Input
                placeholder="Ex: Nubank, Inter, C6..."
                value={banco}
                onChange={(e) => setBanco(e.target.value)}
                className="bg-[var(--nex-bg4)] border-[var(--border)] text-[var(--nex-text)] placeholder:text-[var(--nex-text3)]"
              />
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleImport}
                className="flex-1 bg-transparent border border-[var(--nex-red)] text-[var(--nex-red)] hover:bg-[var(--nex-red)] hover:text-white"
              >
                Importar chaves
              </Button>
              <Button
                variant="outline"
                className="bg-[var(--nex-bg4)] border-[var(--border)] text-[var(--nex-text2)]"
              >
                <Upload className="w-4 h-4 mr-1.5" />
                .txt
              </Button>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 pt-4 border-t border-[var(--border)]">
            <div className="text-xs font-semibold mb-3">Acoes gerais</div>
            <div className="space-y-2">
              <Button
                variant="outline"
                className="w-full bg-[var(--nex-bg4)] border-[var(--border)] text-[var(--nex-text2)] justify-start"
              >
                <Copy className="w-4 h-4 mr-2" />
                Copiar todas validas ({stats.validas})
              </Button>
              <Button
                variant="outline"
                className="w-full bg-[var(--nex-bg4)] border-[var(--border)] text-[var(--nex-text2)] justify-start"
              >
                <Download className="w-4 h-4 mr-2" />
                Exportar .txt
              </Button>
            </div>
          </div>
        </div>

        {/* Keys List Panel */}
        <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl overflow-hidden">
          <div className="p-4 border-b border-[var(--border)]">
            <Input
              placeholder="Buscar chave, banco..."
              className="bg-[var(--nex-bg4)] border-[var(--border)] text-[var(--nex-text)] placeholder:text-[var(--nex-text3)]"
            />
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-1 p-2 border-b border-[var(--border)]">
            {(['todos', 'telefone', 'cpf', 'email', 'evp'] as PixType[]).map((type) => (
              <button
                key={type}
                onClick={() => setActiveTab(type)}
                className={cn(
                  "px-3 py-1.5 rounded-md text-xs font-medium transition-colors",
                  activeTab === type 
                    ? "bg-white/10 text-[var(--nex-text)]" 
                    : "text-[var(--nex-text3)] hover:text-[var(--nex-text)]"
                )}
              >
                {pixTypeLabels[type]}
              </button>
            ))}
            <span className="ml-auto px-2 py-1 rounded bg-[var(--nex-red)]/10 text-[var(--nex-red)] text-xs font-semibold">
              Todas
            </span>
          </div>

          {/* Keys List */}
          <div className="p-4">
            <div className="text-xs text-[var(--nex-text3)] mb-4">
              {filteredKeys.length} chave(s) encontrada(s)
            </div>

            {filteredKeys.length === 0 ? (
              <div className="border-2 border-dashed border-[var(--border)] rounded-xl p-8 text-center">
                <CreditCard className="w-10 h-10 text-[var(--nex-red)] mx-auto mb-3" />
                <div className="font-semibold mb-1">Nenhuma chave PIX</div>
                <div className="text-sm text-[var(--nex-text3)]">
                  Importe suas chaves usando o painel ao lado.
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredKeys.map((key) => (
                  <div 
                    key={key.id}
                    className="bg-[var(--nex-bg4)] border border-[var(--border)] rounded-lg p-3 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-mono text-sm">{key.value}</div>
                      <div className="text-xs text-[var(--nex-text3)] mt-0.5">
                        {pixTypeLabels[key.type]} {key.banco && `· ${key.banco}`}
                      </div>
                    </div>
                    <Button size="sm" variant="ghost" className="text-[var(--nex-text3)]">
                      <Copy className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
