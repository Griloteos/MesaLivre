"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { usePlayerStore, AVATARS } from "@/stores/use-player-store";
import { Edit3, Check, X } from "lucide-react";

export function PlayerProfileBadge() {
  const { nickname, avatarId, isLoaded, setNickname, setAvatarId, initialize } =
    usePlayerStore();
  const [isOpen, setIsOpen] = React.useState(false);
  const [tempName, setTempName] = React.useState("");
  const [selectedAvatar, setSelectedAvatar] = React.useState(avatarId);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    initialize();
    setMounted(true);
  }, [initialize]);

  React.useEffect(() => {
    if (avatarId) {
      setSelectedAvatar(avatarId);
    }
  }, [avatarId]);

  const currentAvatar =
    AVATARS.find((a) => a.id === avatarId) || AVATARS[0];

  const handleOpen = () => {
    setTempName(nickname || "");
    setSelectedAvatar(avatarId || "fox");
    setIsOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (tempName.trim()) {
      setNickname(tempName.trim());
    }
    if (selectedAvatar) {
      setAvatarId(selectedAvatar);
    }
    setIsOpen(false);
  };

  if (!isLoaded) {
    return (
      <div className="h-10 w-28 rounded-2xl bg-neutral-200 dark:bg-neutral-800 animate-pulse" />
    );
  }

  const modalContent = isOpen ? (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsOpen(false);
      }}
    >
      <div className="w-full max-w-lg p-5 sm:p-7 rounded-3xl bg-white dark:bg-[#1A1D27] border-2 border-[#E6E1D6] dark:border-[#292E3E] shadow-2xl max-h-[92vh] overflow-y-auto space-y-5">
        {/* Topo do Modal */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-black text-[#1C1917] dark:text-[#F8FAFC]">
              Personalizar Perfil
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Escolha como você quer ser visto nas partidas. Sem cadastro!
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="p-1.5 rounded-xl text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          {/* Campo de Apelido */}
          <div>
            <label
              htmlFor="nickname-input"
              className="block text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300 mb-2"
            >
              Seu Apelido na Mesa:
            </label>
            <input
              id="nickname-input"
              type="text"
              maxLength={20}
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              placeholder="Ex: Guga, Sofia, Vovô..."
              className="w-full px-4 py-3 rounded-2xl border-2 border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-[#1C1917] dark:text-[#F8FAFC] font-semibold text-sm focus:outline-none focus:border-brand-coral transition-colors"
              autoFocus
            />
          </div>

          {/* Grade de Seleção de Avatares (Todos os 8 visíveis) */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300 mb-2.5">
              Escolha seu Avatar ({AVATARS.length} opções disponíveis):
            </label>
            <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
              {AVATARS.map((av) => {
                const isSelected = selectedAvatar === av.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setSelectedAvatar(av.id)}
                    className={`btn-tactile flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all ${
                      isSelected
                        ? "border-brand-coral bg-orange-50 dark:bg-orange-950/40 shadow-sm scale-105 ring-2 ring-brand-coral/30"
                        : "border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/50 hover:border-neutral-300 dark:hover:border-neutral-700"
                    }`}
                  >
                    <span className="text-3xl sm:text-4xl filter drop-shadow-sm">
                      {av.emoji}
                    </span>
                    <span
                      className={`text-xs mt-1.5 font-bold ${
                        isSelected
                          ? "text-brand-coral"
                          : "text-neutral-600 dark:text-neutral-400"
                      }`}
                    >
                      {av.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Botões de Ação */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="btn-tactile flex-1 py-3 px-4 rounded-2xl border-2 border-neutral-200 dark:border-neutral-700 font-bold text-sm text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn-tactile flex-1 py-3 px-4 rounded-2xl bg-brand-coral text-white font-black text-sm border-2 border-orange-700 hover:brightness-105 flex items-center justify-center gap-2 shadow-md"
            >
              <Check className="w-4 h-4" />
              Salvar Alterações
            </button>
          </div>
        </form>
      </div>
    </div>
  ) : null;

  return (
    <>
      <button
        onClick={handleOpen}
        className="btn-tactile flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-2xl bg-white dark:bg-[#1A1D27] border-2 border-[#E6E1D6] dark:border-[#292E3E] hover:border-brand-coral transition-colors"
        title="Personalizar seu apelido e avatar"
      >
        <span className="text-xl sm:text-2xl" role="img" aria-label={currentAvatar.label}>
          {currentAvatar.emoji}
        </span>
        <span className="font-bold text-xs sm:text-sm text-[#1C1917] dark:text-[#F8FAFC] max-w-[110px] sm:max-w-[140px] truncate">
          {nickname ? nickname : "Seu Apelido"}
        </span>
        <Edit3 className="w-3.5 h-3.5 text-neutral-400" />
      </button>

      {/* Renderiza via React Portal diretamente no document.body para evitar contenção por backdrop-filter do header */}
      {mounted && typeof document !== "undefined"
        ? createPortal(modalContent, document.body)
        : null}
    </>
  );
}
