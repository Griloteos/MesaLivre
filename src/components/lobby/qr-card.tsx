"use client";

import * as React from "react";
import { QrCode, Copy, Check, Smartphone } from "lucide-react";

interface QrCardProps {
  roomCode: string;
  gameId: string;
}

export function QrCard({ roomCode, gameId }: QrCardProps) {
  const [copied, setCopied] = React.useState(false);
  const [roomUrl, setRoomUrl] = React.useState("");

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      setRoomUrl(`${window.location.origin}/room/${roomCode}?game=${gameId}`);
    }
  }, [roomCode, gameId]);

  const handleCopy = () => {
    navigator.clipboard.writeText(roomUrl || roomCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // URL para imagem de QR Code ultra leve e legível
  const qrImageSrc = roomUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
        roomUrl
      )}&bgcolor=FFFFFF&color=1C1917&margin=2`
    : "";

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6 p-6 rounded-3xl bg-white dark:bg-[#1A1D27] border-2 border-[#E6E1D6] dark:border-[#292E3E]">
      {/* Imagem do QR Code com Borda Tátil */}
      <div className="p-3 rounded-2xl bg-white border-2 border-[#E6E1D6] shadow-md shrink-0">
        {qrImageSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={qrImageSrc}
            alt={`QR Code para entrar na sala ${roomCode}`}
            width={160}
            height={160}
            className="rounded-xl"
          />
        ) : (
          <div className="w-40 h-40 rounded-xl bg-neutral-100 flex items-center justify-center text-neutral-400">
            <QrCode className="w-10 h-10 animate-pulse" />
          </div>
        )}
      </div>

      {/* Instruções de Entrada */}
      <div className="space-y-3 text-center sm:text-left">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-brand-indigo dark:bg-blue-950/60 dark:text-blue-300 border border-blue-300 dark:border-blue-900">
          <Smartphone className="w-3.5 h-3.5" />
          Aponte a Câmera do Celular
        </div>

        <h3 className="text-lg font-black text-[#1C1917] dark:text-[#F8FAFC]">
          Entre pelo QR Code ou Código
        </h3>

        <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
          Peça para os outros jogadores conectarem no mesmo Wi-Fi e escanearem o
          código acima, ou digitarem o código da sala.
        </p>

        {/* Campo do Código com Botão Copiar */}
        <div className="flex items-center justify-center sm:justify-start gap-2 pt-1">
          <span className="px-4 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 border-2 border-neutral-300 dark:border-neutral-700 font-mono font-black text-xl tracking-widest text-[#1C1917] dark:text-[#F8FAFC]">
            {roomCode}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="btn-tactile p-2.5 rounded-xl bg-brand-indigo text-white font-bold border-2 border-blue-700 hover:brightness-105"
            title="Copiar link da sala"
          >
            {copied ? (
              <Check className="w-5 h-5 text-emerald-300" />
            ) : (
              <Copy className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
