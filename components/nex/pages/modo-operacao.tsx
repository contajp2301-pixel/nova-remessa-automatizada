"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Zap,
  X,
  RefreshCw,
  Target,
  Lightbulb,
  ChevronUp,
  ChevronDown,
  Trash2,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { casas } from "@/lib/types";

interface Remessa {
  id: string;
  titulo: string;
  tipo: string;
  saldoInicial: number;
  contas: number;
  deposito: number;
  saque: number;
  bau: number;
  resultado: number;
  status: "Normal" | "Pendente" | "Bloqueada" | "Analise";
  notas: string;
  time: string;
}

interface OperacaoConfig {
  plataforma: string;
  rede: string;
  titulo: string;
  observacoes: string;
  qtdContas: number;
}

export function ModoOperacaoPage() {
  const [showConfigModal, setShowConfigModal] = useState(true);
  const [operacaoAtiva, setOperacaoAtiva] = useState(false);
  const [config, setConfig] = useState<OperacaoConfig>({
    plataforma: "",
    rede: "",
    titulo: "",
    observacoes: "",
    qtdContas: 10,
  });

  // Stats acumulados
  const [stats, setStats] = useState({
    depositoTotal: 0,
    saqueTotal: 0,
    bauAcumulado: 0,
    lucroAcumulado: 0,
    prejuizoAcum: 0,
    resultadoLiquido: 0,
    contasUsadas: 0,
  });

  // Historico de remessas
  const [historico, setHistorico] = useState<Remessa[]>([]);

  // Form da remessa atual
  const [remessaAtual, setRemessaAtual] = useState({
    titulo: "",
    tipo: "Remessa",
    saldoInicial: 1500,
    contas: 5,
    deposito: "",
    saque: "",
    bau: "",
    status: "Normal" as "Normal" | "Pendente" | "Bloqueada" | "Analise",
    notas: "",
  });

  const [expandedRemessa, setExpandedRemessa] = useState<string | null>(null);

  const { addToast, encerrarRemessa } = useStore();

  // Calcula resultado em tempo real
  const calcularResultado = () => {
    const dep = parseFloat(remessaAtual.deposito) || 0;
    const saq = parseFloat(remessaAtual.saque) || 0;
    const bau = parseFloat(remessaAtual.bau) || 0;
    return saq + bau - dep;
  };

  // Progresso da meta
  const progresso = config.qtdContas > 0 
    ? Math.min(100, (stats.contasUsadas / config.qtdContas) * 100) 
    : 0;

  const handleIniciarOperacao = () => {
    if (!config.plataforma || !config.rede || !config.titulo) {
      return;
    }
    setOperacaoAtiva(true);
    setShowConfigModal(false);
    addToast({
      type: "info",
      title: "Operacao iniciada",
      message: `${config.titulo} - ${config.qtdContas} contas em ${config.rede}`,
    });
  };

  const handleRegistrarRemessa = () => {
    const dep = parseFloat(remessaAtual.deposito) || 0;
    const saq = parseFloat(remessaAtual.saque) || 0;
    const bau = parseFloat(remessaAtual.bau) || 0;
    const resultado = saq + bau - dep;
    const contas = remessaAtual.contas;

    if (dep === 0 && saq === 0) {
      return;
    }

    const novaRemessa: Remessa = {
      id: Math.random().toString(36).substring(2, 9),
      titulo: remessaAtual.titulo || `Remessa ${historico.length + 1}`,
      tipo: remessaAtual.tipo,
      saldoInicial: remessaAtual.saldoInicial,
      contas: contas,
      deposito: dep,
      saque: saq,
      bau: bau,
      resultado: resultado,
      status: remessaAtual.status,
      notas: remessaAtual.notas,
      time: new Date().toLocaleTimeString("pt-BR"),
    };

    // Atualiza historico
    setHistorico((prev) => [novaRemessa, ...prev]);

    // Atualiza stats
    setStats((prev) => {
      const novoLucro = resultado > 0 ? prev.lucroAcumulado + resultado : prev.lucroAcumulado;
      const novoPrejuizo = resultado < 0 ? prev.prejuizoAcum + Math.abs(resultado) : prev.prejuizoAcum;
      
      return {
        depositoTotal: prev.depositoTotal + dep,
        saqueTotal: prev.saqueTotal + saq,
        bauAcumulado: prev.bauAcumulado + bau,
        lucroAcumulado: novoLucro,
        prejuizoAcum: novoPrejuizo,
        resultadoLiquido: prev.resultadoLiquido + resultado,
        contasUsadas: prev.contasUsadas + contas,
      };
    });

    // Registra no store global
    encerrarRemessa(config.rede, dep, saq, bau, contas);

    // Toast de feedback
    if (resultado < 0) {
      addToast({
        type: "alerta",
        title: "Remessa com prejuizo",
        message: `R$ ${Math.abs(resultado).toFixed(2)} de prejuizo`,
        valor: resultado,
      });
    } else if (resultado > 50) {
      addToast({
        type: "sucesso",
        title: "Excelente resultado!",
        message: `R$ ${resultado.toFixed(2)} de lucro`,
        valor: resultado,
      });
    }

    // Limpa o formulario para nova remessa
    setRemessaAtual({
      titulo: "",
      tipo: "Remessa",
      saldoInicial: 1500,
      contas: 5,
      deposito: "",
      saque: "",
      bau: "",
      status: "Normal",
      notas: "",
    });
  };

  const handleExcluirRemessa = (id: string) => {
    const remessa = historico.find((r) => r.id === id);
    if (!remessa) return;

    // Remove do historico
    setHistorico((prev) => prev.filter((r) => r.id !== id));

    // Subtrai dos stats
    setStats((prev) => {
      const novoLucro = remessa.resultado > 0 
        ? prev.lucroAcumulado - remessa.resultado 
        : prev.lucroAcumulado;
      const novoPrejuizo = remessa.resultado < 0 
        ? prev.prejuizoAcum - Math.abs(remessa.resultado) 
        : prev.prejuizoAcum;
      
      return {
        depositoTotal: prev.depositoTotal - remessa.deposito,
        saqueTotal: prev.saqueTotal - remessa.saque,
        bauAcumulado: prev.bauAcumulado - remessa.bau,
        lucroAcumulado: novoLucro,
        prejuizoAcum: novoPrejuizo,
        resultadoLiquido: prev.resultadoLiquido - remessa.resultado,
        contasUsadas: prev.contasUsadas - remessa.contas,
      };
    });
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString("pt-BR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  // Modal de configuracao inicial
  if (showConfigModal && !operacaoAtiva) {
    return (
      <div className="p-6">
        <Dialog open={showConfigModal} onOpenChange={setShowConfigModal}>
          <DialogContent className="bg-[#0d1117] border-[#21262d] max-w-xl">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-foreground">
                Modo Operacao
              </DialogTitle>
              <p className="text-sm text-muted-foreground">
                Configure sua nova meta e inicie a operacao
              </p>
            </DialogHeader>

            <div className="space-y-6 mt-4">
              {/* Plataforma e Rede */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                    Plataforma *
                  </Label>
                  <Input
                    placeholder="Nome da plataforma"
                    value={config.plataforma}
                    onChange={(e) =>
                      setConfig({ ...config, plataforma: e.target.value })
                    }
                    className="bg-[#161b22] border-[#30363d]"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                    Rede *
                  </Label>
                  <Select
                    value={config.rede}
                    onValueChange={(value) =>
                      setConfig({ ...config, rede: value })
                    }
                  >
                    <SelectTrigger className="bg-[#161b22] border-[#30363d]">
                      <SelectValue placeholder="Selecione a rede" />
                    </SelectTrigger>
                    <SelectContent>
                      {casas.map((casa) => (
                        <SelectItem key={casa} value={casa}>
                          {casa}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Titulo, Observacoes, Qtd Contas */}
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                    Titulo *
                  </Label>
                  <Input
                    placeholder="Ex: Meta Abril — V"
                    value={config.titulo}
                    onChange={(e) =>
                      setConfig({ ...config, titulo: e.target.value })
                    }
                    className="bg-[#161b22] border-[#30363d]"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                    Observacoes
                  </Label>
                  <Input
                    placeholder="Detalhes opcionais"
                    value={config.observacoes}
                    onChange={(e) =>
                      setConfig({ ...config, observacoes: e.target.value })
                    }
                    className="bg-[#161b22] border-[#30363d]"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                    Qtd. Contas
                  </Label>
                  <Input
                    type="number"
                    value={config.qtdContas}
                    onChange={(e) =>
                      setConfig({ ...config, qtdContas: parseInt(e.target.value) || 10 })
                    }
                    className="bg-[#161b22] border-[#30363d]"
                  />
                </div>
              </div>

              {/* Selecao rapida */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                  Selecao rapida
                </Label>
                <div className="flex gap-2">
                  {[20, 30, 50, 60].map((num) => (
                    <Button
                      key={num}
                      variant={config.qtdContas === num ? "default" : "outline"}
                      className={
                        config.qtdContas === num
                          ? "bg-[#238636] hover:bg-[#2ea043]"
                          : "border-[#30363d] hover:bg-[#21262d]"
                      }
                      onClick={() => setConfig({ ...config, qtdContas: num })}
                    >
                      {num}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Boas praticas */}
              <Card className="bg-[#161b22] border-[#30363d]">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Lightbulb className="h-4 w-4 text-yellow-500" />
                    <span className="text-sm font-medium">Boas praticas</span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#3fb950]" />
                      <span className="text-[#3fb950]">Lucro ou ate R$ 5/conta</span>
                      <span className="text-muted-foreground">— Bom resultado</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#58a6ff]" />
                      <span className="text-[#58a6ff]">De R$ 5 a R$ 10/conta</span>
                      <span className="text-muted-foreground">— Normal de acontecer</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#d29922]" />
                      <span className="text-[#d29922]">De R$ 10 a R$ 14/conta</span>
                      <span className="text-muted-foreground">— Comeca a comprometer</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#f85149]" />
                      <span className="text-[#f85149]">Acima de R$ 14/conta</span>
                      <span className="text-muted-foreground">— Resultado ruim, atencao</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Botao iniciar */}
              <Button
                onClick={handleIniciarOperacao}
                disabled={!config.plataforma || !config.rede || !config.titulo}
                className="w-full bg-[#8b0000] hover:bg-[#a00000] text-white py-6"
              >
                <Zap className="h-4 w-4 mr-2" />
                Iniciar operacao
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // Tela principal da operacao
  return (
    <div className="p-6 space-y-6 overflow-y-auto flex-1">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">{config.titulo}</h1>
            <Badge className="bg-[#238636] text-white">Ativa</Badge>
            <span className="w-2 h-2 rounded-full bg-[#3fb950] animate-pulse" />
          </div>
          <p className="text-sm text-muted-foreground">
            {config.plataforma} • {config.rede} • {config.qtdContas} contas
          </p>
        </div>
        <Button variant="outline" className="border-[#30363d]">
          <RefreshCw className="h-4 w-4 mr-2" />
          Sync
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-6 gap-4">
        <Card className="bg-[#0d1117] border-[#21262d]">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
              Deposito Total
            </p>
            <p className="text-2xl font-mono font-bold">
              R$ {formatCurrency(stats.depositoTotal)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-[#0d1117] border-[#21262d]">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
              Saque Total
            </p>
            <p className="text-2xl font-mono font-bold">
              R$ {formatCurrency(stats.saqueTotal)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-[#0d1117] border-[#21262d]">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
              Bau Acumulado
            </p>
            <p className="text-2xl font-mono font-bold">
              R$ {formatCurrency(stats.bauAcumulado)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-[#0d1117] border-[#21262d]">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
              Lucro Acumulado
            </p>
            <p className="text-2xl font-mono font-bold text-[#3fb950]">
              R$ {formatCurrency(stats.lucroAcumulado)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-[#0d1117] border-[#21262d]">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
              Prejuizo Acum.
            </p>
            <p className="text-2xl font-mono font-bold text-[#f85149]">
              R$ {formatCurrency(stats.prejuizoAcum)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-[#161b22] border-[#f85149]/30">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <span className="w-1 h-4 bg-[#f85149] rounded" />
              <p className="text-xs text-[#f85149] uppercase tracking-wider">
                Resultado Liquido
              </p>
            </div>
            <p
              className={`text-2xl font-mono font-bold ${
                stats.resultadoLiquido >= 0 ? "text-[#3fb950]" : "text-[#f85149]"
              }`}
            >
              {stats.resultadoLiquido >= 0 ? "+" : ""}R$ {formatCurrency(stats.resultadoLiquido)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.resultadoLiquido >= 0 ? "Operacao em lucro" : "Operacao em prejuizo"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Progresso da meta */}
      <Card className="bg-[#0d1117] border-[#21262d]">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#f85149]/20 flex items-center justify-center">
                <Target className="h-5 w-5 text-[#f85149]" />
              </div>
              <div>
                <h3 className="font-semibold">Progresso da meta</h3>
                <p className="text-sm text-muted-foreground">
                  {stats.contasUsadas} de {config.qtdContas} contas • faltam{" "}
                  {Math.max(0, config.qtdContas - stats.contasUsadas)}
                </p>
              </div>
            </div>
            <div className="text-right">
              <span
                className={`text-3xl font-bold ${
                  progresso >= 100 ? "text-[#3fb950]" : "text-[#3fb950]"
                }`}
              >
                {Math.round(progresso)}%
              </span>
            </div>
          </div>

          {/* Progress bar */}
          <div className="relative">
            <div className="h-2 bg-[#21262d] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#f85149] to-[#3fb950] transition-all duration-500"
                style={{ width: `${progresso}%` }}
              />
            </div>
            {/* Markers */}
            <div className="flex justify-between mt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#f85149]" />
                0%
              </span>
              <span>25%</span>
              <span>50%</span>
              <span>75%</span>
              <span>100%</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Formulario de registrar remessa */}
      <Card className="bg-[#0d1117] border-[#21262d]">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <span className="text-[#3fb950]">+</span>
              <h3 className="text-lg font-semibold">Registrar remessa</h3>
            </div>
            <span className="text-sm text-muted-foreground">
              Remessa #{historico.length + 1}
            </span>
          </div>

          <div className="space-y-4">
            {/* Linha 1: Titulo, Tipo, Saldo Ini, Contas */}
            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                  Titulo
                </Label>
                <Input
                  placeholder="1a remessa..."
                  value={remessaAtual.titulo}
                  onChange={(e) =>
                    setRemessaAtual({ ...remessaAtual, titulo: e.target.value })
                  }
                  className="bg-[#161b22] border-[#30363d]"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                  Tipo
                </Label>
                <Select
                  value={remessaAtual.tipo}
                  onValueChange={(value) =>
                    setRemessaAtual({ ...remessaAtual, tipo: value })
                  }
                >
                  <SelectTrigger className="bg-[#161b22] border-[#30363d]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Remessa">Remessa</SelectItem>
                    <SelectItem value="Teste">Teste</SelectItem>
                    <SelectItem value="Bonus">Bonus</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                  Saldo Ini.
                </Label>
                <Input
                  type="number"
                  value={remessaAtual.saldoInicial}
                  onChange={(e) =>
                    setRemessaAtual({
                      ...remessaAtual,
                      saldoInicial: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="bg-[#161b22] border-[#30363d]"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                  Contas *
                </Label>
                <Input
                  type="number"
                  value={remessaAtual.contas}
                  onChange={(e) =>
                    setRemessaAtual({
                      ...remessaAtual,
                      contas: parseInt(e.target.value) || 0,
                    })
                  }
                  className="bg-[#161b22] border-[#30363d]"
                />
                <div className="flex gap-1 mt-2">
                  {[3, 5, 10, 15, 20].map((num) => (
                    <Button
                      key={num}
                      size="sm"
                      variant={remessaAtual.contas === num ? "default" : "outline"}
                      className={`h-7 px-2 text-xs ${
                        remessaAtual.contas === num
                          ? "bg-[#238636]"
                          : "border-[#30363d]"
                      }`}
                      onClick={() =>
                        setRemessaAtual({ ...remessaAtual, contas: num })
                      }
                    >
                      {num}
                    </Button>
                  ))}
                </div>
              </div>
            </div>

            {/* Linha 2: Deposito, Saque, Bau, Resultado */}
            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                  Deposito *
                </Label>
                <Input
                  type="number"
                  placeholder="Ex: 1055"
                  value={remessaAtual.deposito}
                  onChange={(e) =>
                    setRemessaAtual({ ...remessaAtual, deposito: e.target.value })
                  }
                  className="bg-[#161b22] border-[#30363d]"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                  Saque *
                </Label>
                <Input
                  type="number"
                  placeholder="Ex: 941"
                  value={remessaAtual.saque}
                  onChange={(e) =>
                    setRemessaAtual({ ...remessaAtual, saque: e.target.value })
                  }
                  className="bg-[#161b22] border-[#30363d]"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                  Bau
                </Label>
                <Input
                  type="number"
                  placeholder="Ex: 50"
                  value={remessaAtual.bau}
                  onChange={(e) =>
                    setRemessaAtual({ ...remessaAtual, bau: e.target.value })
                  }
                  className="bg-[#161b22] border-[#30363d]"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                  &nbsp;
                </Label>
                <div
                  className={`h-10 flex items-center justify-center rounded-md border ${
                    calcularResultado() >= 0
                      ? "border-[#3fb950]/30 bg-[#3fb950]/10 text-[#3fb950]"
                      : "border-[#f85149]/30 bg-[#f85149]/10 text-[#f85149]"
                  }`}
                >
                  <span className="font-mono font-semibold">
                    {calcularResultado() >= 0 ? "+" : ""}
                    R$ {formatCurrency(calcularResultado())}
                  </span>
                </div>
                <p className="text-xs text-center text-muted-foreground">
                  Resultado
                </p>
              </div>
            </div>

            {/* Linha 3: Status e Notas */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                  Status
                </Label>
                <div className="flex gap-2">
                  {(["Normal", "Pendente", "Bloqueada", "Analise"] as const).map(
                    (status) => (
                      <Button
                        key={status}
                        variant={
                          remessaAtual.status === status ? "default" : "outline"
                        }
                        className={`flex-1 ${
                          remessaAtual.status === status
                            ? "bg-[#21262d]"
                            : "border-[#30363d]"
                        }`}
                        onClick={() =>
                          setRemessaAtual({ ...remessaAtual, status })
                        }
                      >
                        {status}
                      </Button>
                    )
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                  Notas
                </Label>
                <Input
                  placeholder="Opcional..."
                  value={remessaAtual.notas}
                  onChange={(e) =>
                    setRemessaAtual({ ...remessaAtual, notas: e.target.value })
                  }
                  className="bg-[#161b22] border-[#30363d]"
                />
              </div>
            </div>

            {/* Botao registrar */}
            <Button
              onClick={handleRegistrarRemessa}
              disabled={!remessaAtual.deposito && !remessaAtual.saque}
              className="w-full bg-[#161b22] hover:bg-[#21262d] border border-[#30363d] py-6"
            >
              <Zap className="h-4 w-4 mr-2 text-[#f85149]" />
              <span className="text-[#f85149]">Registrar remessa</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Historico */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold italic">Historico</h3>
            <p className="text-sm text-muted-foreground">
              {historico.length} remessas • mais recentes primeiro
            </p>
          </div>
          <Button variant="outline" className="border-[#30363d]">
            <RefreshCw className="h-4 w-4 mr-2" />
            Sync
          </Button>
        </div>

        {historico.length === 0 ? (
          <Card className="bg-[#0d1117] border-[#21262d]">
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground">
                Nenhuma remessa registrada ainda
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {historico.map((remessa) => (
              <Card
                key={remessa.id}
                className="bg-[#0d1117] border-[#21262d] overflow-hidden"
              >
                <CardContent className="p-0">
                  <div
                    className="flex items-center justify-between p-4 cursor-pointer hover:bg-[#161b22] transition-colors"
                    onClick={() =>
                      setExpandedRemessa(
                        expandedRemessa === remessa.id ? null : remessa.id
                      )
                    }
                  >
                    <div className="flex items-center gap-4">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0"
                      >
                        {expandedRemessa === remessa.id ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </Button>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">
                            {remessa.titulo}
                          </span>
                          <Badge
                            variant="outline"
                            className={
                              remessa.resultado >= 0
                                ? "border-[#3fb950] text-[#3fb950]"
                                : "border-[#f85149] text-[#f85149]"
                            }
                          >
                            {remessa.resultado >= 0 ? "LUCRO" : "PREJUIZO"}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          remessa • D: R$ {formatCurrency(remessa.deposito)} • S: R${" "}
                          {formatCurrency(remessa.saque)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span
                        className={`text-lg font-mono font-bold ${
                          remessa.resultado >= 0
                            ? "text-[#3fb950]"
                            : "text-[#f85149]"
                        }`}
                      >
                        {remessa.resultado >= 0 ? "+" : ""}R${" "}
                        {formatCurrency(remessa.resultado)}
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0 text-[#f85149] hover:bg-[#f85149]/10"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleExcluirRemessa(remessa.id);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Detalhes expandidos */}
                  {expandedRemessa === remessa.id && (
                    <div className="px-4 pb-4 pt-2 border-t border-[#21262d] bg-[#161b22]">
                      <div className="grid grid-cols-5 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Contas</p>
                          <p className="font-mono">{remessa.contas}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Deposito</p>
                          <p className="font-mono">
                            R$ {formatCurrency(remessa.deposito)}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Saque</p>
                          <p className="font-mono">
                            R$ {formatCurrency(remessa.saque)}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Bau</p>
                          <p className="font-mono">
                            R$ {formatCurrency(remessa.bau)}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Horario</p>
                          <p className="font-mono">{remessa.time}</p>
                        </div>
                      </div>
                      {remessa.notas && (
                        <div className="mt-3 pt-3 border-t border-[#30363d]">
                          <p className="text-sm text-muted-foreground">
                            Notas: {remessa.notas}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
