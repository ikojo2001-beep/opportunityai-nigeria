import React, { useState, useEffect } from "react";
import { 
  Activity, 
  CheckCircle2, 
  AlertCircle, 
  Zap, 
  Server, 
  Cpu, 
  RefreshCw, 
  Layers, 
  Terminal, 
  ShieldCheck, 
  RotateCcw,
  Sparkles,
  Loader2,
  Check,
  AlertTriangle,
  Key
} from "lucide-react";
import { DiagnosticData, ApiLogEntry } from "../types";

interface DiagnosticsPageProps {
  onResetAllData: () => void;
}

export const DiagnosticsPage: React.FC<DiagnosticsPageProps> = ({ onResetAllData }) => {
  const [data, setData] = useState<DiagnosticData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  
  // Meta Llama live test state
  const [isTestingLlama, setIsTestingLlama] = useState<boolean>(false);
  const [llamaTestResult, setLlamaTestResult] = useState<{
    tested: boolean;
    success: boolean;
    provider?: string;
    model?: string;
    response?: string;
    error?: string;
    hint?: string;
    latencyMs?: number;
  } | null>(null);

  // Secondary Gemini Ping state
  const [isPingingGemini, setIsPingingGemini] = useState<boolean>(false);
  const [geminiPingResult, setGeminiPingResult] = useState<{
    success: boolean;
    model?: string;
    latencyMs?: number;
    message?: string;
    error?: string;
  } | null>(null);

  const [lastRefreshed, setLastRefreshed] = useState<string>("");
  const [diagnosticsNotice, setDiagnosticsNotice] = useState<string | null>(null);

  const fetchDiagnostics = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/diagnostics");
      if (res.status === 401 || res.status === 403) {
        const body = await res.json().catch(() => ({}));
        setDiagnosticsNotice(
          body?.error || "System diagnostics and provider test endpoints are restricted in production."
        );
        setData(null);
      } else if (res.ok) {
        const json = await res.json();
        setDiagnosticsNotice(null);
        setData(json);
      }
    } catch (err) {
      console.error("Failed to load diagnostics", err);
    } finally {
      setIsLoading(false);
      setLastRefreshed(new Date().toLocaleTimeString());
    }
  };

  useEffect(() => {
    fetchDiagnostics();
    const interval = setInterval(fetchDiagnostics, 15000);
    return () => clearInterval(interval);
  }, []);

  // Real Meta Llama server-side inference test
  const handleTestLlama = async () => {
    setIsTestingLlama(true);
    setLlamaTestResult(null);
    try {
      const res = await fetch("/api/test-llama", {
        method: "POST",
        headers: {
          "Accept": "application/json",
        },
      });

      let json: any = null;
      const contentType = res.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        json = await res.json();
      } else {
        const text = await res.text();
        try {
          json = JSON.parse(text);
        } catch {
          throw new Error(`Server returned non-JSON response (${res.status}): ${text.slice(0, 120)}`);
        }
      }

      if (res.ok && json.success) {
        setLlamaTestResult({
          tested: true,
          success: true,
          provider: json.provider || "Meta Llama (Groq)",
          model: json.model || "llama-3.3-70b-versatile",
          response: json.response || "Live response verified.",
          latencyMs: json.latencyMs,
        });
      } else {
        setLlamaTestResult({
          tested: true,
          success: false,
          provider: json.provider || "Meta Llama (Groq)",
          model: json.model || "llama-3.3-70b-versatile",
          error: json.error || json.response || "Meta Llama live test failed.",
          hint: json.hint,
          latencyMs: json.latencyMs,
        });
      }
      fetchDiagnostics();
    } catch (err: any) {
      setLlamaTestResult({
        tested: true,
        success: false,
        error: err?.message || "Failed to reach backend /api/test-llama endpoint.",
      });
    } finally {
      setIsTestingLlama(false);
    }
  };

  // Secondary Gemini ping
  const handlePingGemini = async () => {
    setIsPingingGemini(true);
    setGeminiPingResult(null);
    try {
      const res = await fetch("/api/diagnostics/ping-gemini", {
        method: "POST",
        headers: {
          "Accept": "application/json",
        },
      });

      let json: any = null;
      const contentType = res.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        json = await res.json();
      } else {
        const text = await res.text();
        try {
          json = JSON.parse(text);
        } catch {
          throw new Error(`Server returned non-JSON response (${res.status}): ${text.slice(0, 120)}`);
        }
      }

      if (res.ok && json.success) {
        setGeminiPingResult({
          success: true,
          model: json.model,
          latencyMs: json.latencyMs,
          message: json.message,
        });
      } else {
        setGeminiPingResult({
          success: false,
          error: json.error || "Gemini ping failed",
        });
      }
      fetchDiagnostics();
    } catch (err: any) {
      setGeminiPingResult({
        success: false,
        error: err?.message || "Failed to reach backend endpoint",
      });
    } finally {
      setIsPingingGemini(false);
    }
  };

  return (
    <div className="space-y-8 pb-16 max-w-5xl mx-auto">
      {/* Top Banner */}
      <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <Activity className="w-6 h-6 text-emerald-400" />
            <span>OpportunityAI System Diagnostics & Telemetry</span>
          </h1>
          <p className="text-xs sm:text-sm text-stone-400 mt-1">
            Real-time telemetry for Meta Llama (llama-3.3-70b-versatile) on Groq inference architecture and Express server.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] text-stone-400">
            Updated: <strong className="text-stone-300">{lastRefreshed || "Just now"}</strong>
          </span>
          <button
            id="btn-refresh-diagnostics"
            onClick={fetchDiagnostics}
            disabled={isLoading}
            className="p-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white border border-stone-700 transition-colors"
            title="Refresh Diagnostics"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Production Restriction Notice */}
      {diagnosticsNotice && (
        <div className="bg-amber-950/70 border border-amber-700/70 text-amber-200 rounded-xl p-4 flex items-start gap-3 text-xs sm:text-sm">
          <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-amber-300">Diagnostics Protected in Production</p>
            <p className="text-stone-300 mt-0.5">{diagnosticsNotice}</p>
          </div>
        </div>
      )}

      {/* Meta AI Engine Primary Status Banner */}
      <div className="bg-gradient-to-r from-emerald-950/80 via-stone-900 to-stone-900 border border-emerald-700/60 rounded-2xl p-6 space-y-4 shadow-xl shadow-emerald-950/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-900/80 border border-emerald-600/80 flex items-center justify-center text-emerald-300 font-bold text-lg">
              🦙
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Primary AI Engine
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                  Meta Llama Active
                </span>
              </div>
              <h2 className="text-xl font-extrabold text-white tracking-tight">
                Meta Llama 3.3 70B (llama-3.3-70b-versatile)
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-test-llama"
              onClick={handleTestLlama}
              disabled={isTestingLlama}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-xs shadow-md transition-all"
            >
              {isTestingLlama ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Executing Meta Llama Inference...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 text-emerald-200" />
                  <span>Test Meta Llama</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Real Test Result Output */}
        {llamaTestResult && (
          <div
            className={`p-4 rounded-xl text-xs border transition-all ${
              llamaTestResult.success
                ? "bg-emerald-950/80 border-emerald-700 text-emerald-200"
                : "bg-amber-950/80 border-amber-700 text-amber-200"
            }`}
          >
            <div className="flex items-center justify-between font-bold">
              <span className="flex items-center gap-2">
                {llamaTestResult.success ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Meta Llama Live Inference Verified ({llamaTestResult.latencyMs}ms Latency)</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    <span>Meta Llama Live Test Result</span>
                  </>
                )}
              </span>
              <span className="font-mono text-[11px] opacity-80">{llamaTestResult.model}</span>
            </div>

            {llamaTestResult.success ? (
              <div className="mt-2 text-stone-200 bg-stone-950/60 p-3 rounded-lg border border-emerald-900/60 font-mono text-xs">
                "{llamaTestResult.response}"
              </div>
            ) : (
              <div className="mt-2 space-y-1.5 text-stone-300">
                <p className="font-semibold text-amber-300">{llamaTestResult.error}</p>
                {llamaTestResult.hint && (
                  <p className="text-[11px] text-stone-400 bg-stone-950/60 p-2.5 rounded border border-stone-800">
                    💡 <strong>Setup Instruction:</strong> {llamaTestResult.hint}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* System Status Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: AI Provider */}
        <div className="bg-stone-900 border border-stone-800 rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-400">
            <span>AI Provider</span>
            <span className="text-emerald-400 font-bold">Meta AI</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
            <p className="text-base font-bold text-white">Meta Llama</p>
          </div>
          <p className="text-[11px] text-stone-400 truncate">
            Host: <strong className="text-stone-300">{data?.llamaProviderHost || "Groq"}</strong>
          </p>
        </div>

        {/* Card 2: Model & Status */}
        <div className="bg-stone-900 border border-stone-800 rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-400">
            <span>Configured Model</span>
            <Cpu className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-sm font-bold text-white truncate font-mono">
            {data?.llamaModel || "llama-3.3-70b-versatile"}
          </p>
          <p className="text-[11px] text-stone-400">
            {data?.llamaConfigured ? (
              <span className="text-emerald-400 flex items-center gap-1 font-semibold">
                <Check className="w-3 h-3" /> Key Configured (Server-Side)
              </span>
            ) : (
              <span className="text-amber-400 flex items-center gap-1 font-semibold">
                <Key className="w-3 h-3" /> Key Missing (Set META_LLAMA_API_KEY)
              </span>
            )}
          </p>
        </div>

        {/* Card 3: Live Connection & Last Model */}
        <div className="bg-stone-900 border border-stone-800 rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-400">
            <span>Last Successful Engine</span>
            <Sparkles className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-sm font-bold text-emerald-400 truncate">
            {data?.lastSuccessfulModel || "llama-3.3-70b-versatile"}
          </p>
          <p className="text-[11px] text-stone-400 truncate" title={data?.lastAnalysisStatus}>
            {data?.lastSuccessfulProvider || "Meta Llama"}
          </p>
        </div>

        {/* Card 4: Total Executions */}
        <div className="bg-stone-900 border border-stone-800 rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-400">
            <span>Analyses Run</span>
            <Layers className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-lg font-bold text-emerald-400">
            {data?.totalAnalysesRun ?? 0} Completed
          </p>
          <p className="text-[11px] text-stone-400">
            Real server-side executions
          </p>
        </div>
      </div>

      {/* Architecture & Provider Breakdown Table */}
      <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-stone-800 pb-3">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <span>Multi-Tier AI Provider & Inference Architecture</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="bg-stone-950 border border-emerald-900/60 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-emerald-400 uppercase tracking-wider text-[11px]">Primary Engine Tier</span>
              <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-semibold">Priority 1 (Active)</span>
            </div>
            <p className="text-sm font-bold text-white">Meta Llama 3.3 70B (llama-3.3-70b-versatile)</p>
            <div className="space-y-1 text-stone-400 text-[11px] leading-relaxed">
              <p>• <strong>Inference Host:</strong> Groq High-Speed LPU Cloud</p>
              <p>• <strong>Endpoint:</strong> https://api.groq.com/openai/v1/chat/completions</p>
              <p>• <strong>Credential:</strong> META_LLAMA_API_KEY (Server-side secret)</p>
            </div>
          </div>

          <div className="bg-stone-950 border border-stone-800 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-stone-300 uppercase tracking-wider text-[11px]">Secondary Failover Tier</span>
              <span className="px-2 py-0.5 rounded bg-stone-800 text-stone-300 border border-stone-700 text-[10px] font-semibold">Backup Failover</span>
            </div>
            <p className="text-sm font-bold text-white">Google Gemini Models</p>
            <div className="space-y-1 text-stone-400 text-[11px] leading-relaxed">
              <p>• <strong>Failover Chain:</strong> {data?.fallbackModels?.join(", ") || "gemini-4-hydrogen, gemini-3.5-flash-lite"}</p>
              <p>• <strong>Trigger:</strong> Active only when Gemini is selected or explicitly authorized as failover</p>
              <div className="pt-1">
                <button
                  id="btn-ping-gemini"
                  onClick={handlePingGemini}
                  disabled={isPingingGemini}
                  className="px-3 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 text-[11px] transition-colors"
                >
                  {isPingingGemini ? "Testing Gemini..." : "Ping Gemini Backup"}
                </button>
                {geminiPingResult && (
                  <span className="ml-2 text-[10px] text-stone-300">
                    {geminiPingResult.success
                      ? `✓ OK via ${geminiPingResult.model} (${geminiPingResult.latencyMs}ms)`
                      : `✗ Failed: ${geminiPingResult.error || "Error"}`}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Telemetry & API Logs Stream */}
      <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-stone-800 pb-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Terminal className="w-4 h-4 text-emerald-400" />
            <span>Server Request & Telemetry Logs</span>
          </h2>
          <span className="text-xs text-stone-400">
            Real-time HTTP and inference activity stream
          </span>
        </div>

        <div className="bg-stone-950 border border-stone-800 rounded-xl p-4 overflow-x-auto max-h-72 overflow-y-auto">
          {(!data?.recentApiLogs || data.recentApiLogs.length === 0) ? (
            <div className="text-center py-6 text-stone-500 text-xs">
              No API requests logged yet. Perform an opportunity analysis or run "Test Meta Llama" to see live telemetry.
            </div>
          ) : (
            <div className="space-y-2 font-mono text-xs">
              {data.recentApiLogs.map((log: ApiLogEntry) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between py-1.5 px-2 rounded hover:bg-stone-900/80 transition-colors border-b border-stone-900 last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        log.statusCode >= 200 && log.statusCode < 300
                          ? "bg-emerald-950 text-emerald-300 border border-emerald-800"
                          : "bg-red-950 text-red-300 border border-red-800"
                      }`}
                    >
                      {log.statusCode}
                    </span>
                    <span className="text-stone-400 font-semibold">{log.method}</span>
                    <span className="text-stone-200">{log.endpoint}</span>
                    {log.message && (
                      <span className="text-stone-400 text-[11px] truncate max-w-xs hidden sm:inline">
                        — {log.message}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-4 text-stone-400 text-[11px] shrink-0">
                    <span className="text-emerald-400">{log.durationMs}ms</span>
                    <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* System Maintenance & Data Reset */}
      <div className="bg-stone-900/40 border border-stone-800 rounded-xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="font-bold text-sm text-white">Reset Local Workspace State</h3>
          <p className="text-xs text-stone-400">
            Clears cached opportunity analyses and reloads default Nigerian sample configurations.
          </p>
        </div>

        <button
          id="btn-reset-data"
          type="button"
          onClick={onResetAllData}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-stone-800 hover:bg-red-950/80 text-stone-300 hover:text-red-300 text-xs font-semibold border border-stone-700 hover:border-red-800 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Demo Workspace</span>
        </button>
      </div>
    </div>
  );
};
