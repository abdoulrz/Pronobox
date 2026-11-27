import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';

interface CommunitySuggestionBoxProps {
  context?: 'home' | 'channels' | 'dashboard';
  targetChannelId?: string;
  targetChannelName?: string;
  className?: string;
}

export const CommunitySuggestionBox: React.FC<CommunitySuggestionBoxProps> = ({
  context = 'dashboard',
  targetChannelId,
  targetChannelName,
  className = ''
}) => {
  const { user, isTipster, isAdmin } = useAuth();
  const [category, setCategory] = useState<string>('crud_matches');
  const [title, setTitle] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  // The recommendation input system is strictly focused on Tipsters for now
  const canAccess = isTipster || isAdmin || user?.accountType === 'tipster' || user?.isPro;
  if (!canAccess) {
    return null;
  }

  const tipsterCategories = [
    { id: 'crud_matches', label: '🛠️ CRUD Pronos & Matchs', desc: 'Gestion, modification, annulation ou édition des pronostics' },
    { id: 'betting_markets', label: '📊 Marchés & Cotes', desc: 'Over/Under buts, BTTS, handicaps, nouvelles ligues' },
    { id: 'bettor_expectations', label: '👥 Attentes Abonnés', desc: 'Besoins exprimés par vos parieurs et outils d\'interaction' },
    { id: 'tipster_tools', label: '💡 Outils & Dashboard', desc: 'Fonctionnalités pour optimiser la publication et le suivi' },
    { id: 'bug', label: '🐞 Signaler un Bug', desc: 'Problème technique sur l\'APK ou l\'interface' }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      setErrorMsg('Veuillez saisir votre recommandation.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const token = localStorage.getItem('token');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch('/api/community/suggestions', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          category,
          title: title.trim() || undefined,
          message: message.trim(),
          targetChannelId: targetChannelId || undefined,
          targetChannelName: targetChannelName || undefined,
          userEmail: user?.email || undefined
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Erreur lors de l\'envoi');
      }

      setSubmitted(true);
      setMessage('');
      setTitle('');
      setTimeout(() => {
        setSubmitted(false);
      }, 5000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Impossible d\'envoyer votre recommandation.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`glass-panel rounded-3xl p-5 sm:p-6 relative overflow-hidden border border-brand-green/20 ${className}`}>
      {/* Decorative gradient glow */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-brand-green/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none" />

      <div className="relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-amber-500/15 text-amber-500 dark:text-amber-400 flex items-center justify-center font-black text-lg border border-amber-500/30 shrink-0">
              🎯
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-tight">
                {context === 'channels' 
                  ? (targetChannelName ? `Recommandations pour ${targetChannelName}` : 'Recommandations & Retours Tipster') 
                  : 'Boîte à Recommandations Tipster'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Guidez l'équipe sur les options CRUD, marchés et outils pour piloter vos canaux et répondre aux attentes des parieurs.
              </p>
            </div>
          </div>
          <span className="self-start sm:self-center text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
            Espace Tipster
          </span>
        </div>

        {submitted ? (
          <div className="p-4 rounded-2xl bg-green-500/10 border border-green-500/25 text-center space-y-1.5 animate-fadeIn">
            <div className="text-2xl">🎉</div>
            <h4 className="text-sm font-black text-green-600 dark:text-green-400">
              Merci pour votre recommandation !
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Elle a été transmise directement à l'équipe d'administration dans la section <strong>Support</strong>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3 mt-3">
            {/* Category selection */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                Thématique
              </label>
              <div className="flex flex-wrap gap-1.5">
                {tipsterCategories.map((cat) => (
                  <button
                    type="button"
                    key={cat.id}
                    onClick={() => setCategory(cat.id)}
                    title={cat.desc}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      category === cat.id
                        ? 'bg-brand-green text-white shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Input message */}
            <div className="space-y-1">
              <div className="relative">
                <textarea
                  rows={3}
                  maxLength={500}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ex: Pour mieux répondre aux attentes de mes abonnés, il serait utile de pouvoir modifier l'intitulé d'un prono avant le coup d'envoi et d'intégrer le marché 'Les 2 équipes marquent'..."
                  className="w-full bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 rounded-2xl p-3 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-brand-green focus:ring-1 focus:ring-brand-green resize-none transition-all"
                  required
                />
                <span className="absolute right-3 bottom-2 text-[10px] text-slate-400 font-medium">
                  {message.length}/500
                </span>
              </div>
              {errorMsg && (
                <p className="text-xs text-red-500 font-semibold">{errorMsg}</p>
              )}
            </div>

            {/* Submit button */}
            <div className="flex justify-between items-center pt-1">
              <span className="text-[11px] text-slate-400">
                {user ? `Posté en tant que @${user.username}` : 'Tipster certifié'}
              </span>
              <button
                type="submit"
                disabled={isSubmitting || !message.trim()}
                className="px-4 py-2 bg-brand-green hover:bg-emerald-600 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-green/20 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Envoi...</span>
                  </>
                ) : (
                  <>
                    <span>Transmettre à l'Admin</span>
                    <span>→</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
