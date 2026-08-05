'use client';

import React, { useState } from 'react';
import { X, User, Camera, Save, CheckCircle, AlertCircle } from 'lucide-react';
import { Profile } from '@/types/chat';
import { supabase } from '@/lib/supabase/client';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: Profile;
  onProfileUpdated: (updated: Profile) => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  profile,
  onProfileUpdated,
}) => {
  const [displayName, setDisplayName] = useState(profile.display_name || '');
  const [statusMessage, setStatusMessage] = useState(profile.status_message || '');
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url || '');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({
          display_name: displayName.trim() || profile.username,
          status_message: statusMessage.trim(),
          avatar_url: avatarUrl.trim() || profile.avatar_url,
          updated_at: new Date().toISOString(),
        })
        .eq('id', profile.id)
        .select()
        .single();

      if (error) throw error;

      setMessage({ type: 'success', text: 'Perfil atualizado com sucesso!' });
      onProfileUpdated(data as Profile);
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Erro ao atualizar perfil' });
    } finally {
      setLoading(false);
    }
  };

  const generateNewAvatar = () => {
    const seed = Math.random().toString(36).substring(7);
    setAvatarUrl(`https://api.dicebear.com/7.x/bottts/svg?seed=${seed}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md glass-panel rounded-2xl overflow-hidden shadow-2xl border border-white/10">
        {/* Modal Header */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <User className="w-5 h-5 text-brand-400" />
            <h3 className="font-bold text-white text-base">Editar Perfil</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-6 space-y-4">
          {message && (
            <div
              className={`p-3 rounded-xl text-xs flex items-center space-x-2 ${
                message.type === 'success'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-red-500/20 text-red-300 border border-red-500/30'
              }`}
            >
              {message.type === 'success' ? (
                <CheckCircle className="w-4 h-4" />
              ) : (
                <AlertCircle className="w-4 h-4" />
              )}
              <span>{message.text}</span>
            </div>
          )}

          {/* Avatar Preview & Change */}
          <div className="flex flex-col items-center justify-center space-y-3">
            <div className="relative group">
              <img
                src={avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${profile.id}`}
                alt={profile.username}
                className="w-20 h-20 rounded-full object-cover ring-4 ring-brand-500/40 border border-white/10"
              />
              <button
                type="button"
                onClick={generateNewAvatar}
                className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white text-xs font-semibold"
                title="Gerar Avatar Aleatório"
              >
                <Camera className="w-5 h-5" />
              </button>
            </div>
            <button
              type="button"
              onClick={generateNewAvatar}
              className="text-xs text-brand-400 hover:underline"
            >
              Gerar novo avatar aleatório
            </button>
          </div>

          {/* Username (Disabled) */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 mb-1">
              Nome de Usuário (Username)
            </label>
            <input
              type="text"
              value={`@${profile.username}`}
              disabled
              className="w-full py-2.5 px-3 rounded-xl glass-input text-xs text-gray-400 opacity-60 cursor-not-allowed"
            />
          </div>

          {/* Display Name */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1">
              Nome de Exibição
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Ex: Deymon Silva"
              required
              className="w-full py-2.5 px-3 rounded-xl glass-input text-xs"
            />
          </div>

          {/* Status Message */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1">
              Recado / Bio / Status
            </label>
            <input
              type="text"
              value={statusMessage}
              onChange={(e) => setStatusMessage(e.target.value)}
              placeholder="Ex: Programando no Belmont Chat! 🚀"
              className="w-full py-2.5 px-3 rounded-xl glass-input text-xs"
            />
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-gray-300 text-xs font-medium transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-lg shadow-brand-500/20 transition-all flex items-center justify-center space-x-1.5"
            >
              <Save className="w-4 h-4" />
              <span>{loading ? 'Salvando...' : 'Salvar Alterações'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
