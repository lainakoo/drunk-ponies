import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Instagram,
  Music,
  Disc,
  Radio,
  ShoppingBag,
  Video,
  Youtube,
  Twitter,
  Mail,
  ExternalLink,
  Copy,
  Check,
  Edit2,
  RotateCcw,
  Plus,
  Trash2,
} from 'lucide-react';
import { DEFAULT_SOCIALS, SocialLink } from '../data/socials';

const ICON_MAP: Record<string, React.ElementType> = {
  Instagram,
  Music,
  Disc,
  Radio,
  ShoppingBag,
  Video,
  Youtube,
  Twitter,
  Mail,
};

export const SocialsList: React.FC = () => {
  const [socials, setSocials] = useState<SocialLink[]>(() => {
    const saved = localStorage.getItem('drunk_ponies_socials');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved socials', e);
      }
    }
    return DEFAULT_SOCIALS;
  });

  const [activeTab, setActiveTab] = useState<'all' | 'music' | 'social' | 'contact'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<{ handle: string; url: string }>({ handle: '', url: '' });
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSocial, setNewSocial] = useState<Omit<SocialLink, 'id'>>({
    name: '',
    handle: '',
    url: '',
    category: 'social',
    description: '',
    iconName: 'Instagram',
  });

  // Save changes to local storage
  const saveSocials = (updated: SocialLink[]) => {
    setSocials(updated);
    localStorage.setItem('drunk_ponies_socials', JSON.stringify(updated));
  };

  const handleCopyHandle = (item: SocialLink, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(item.handle);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleStartEdit = (item: SocialLink, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(item.id);
    setEditForm({ handle: item.handle, url: item.url });
  };

  const handleSaveEdit = (id: string, e: React.FormEvent) => {
    e.preventDefault();
    const updated = socials.map((s) => (s.id === id ? { ...s, handle: editForm.handle, url: editForm.url } : s));
    saveSocials(updated);
    setEditingId(null);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to remove this link?')) {
      const updated = socials.filter((s) => s.id !== id);
      saveSocials(updated);
    }
  };

  const handleResetDefaults = () => {
    if (confirm('Reset all social links back to default label handles?')) {
      saveSocials(DEFAULT_SOCIALS);
    }
  };

  const handleAddSocial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSocial.name || !newSocial.url) return;
    const item: SocialLink = {
      ...newSocial,
      id: `custom-${Date.now()}`,
    };
    saveSocials([...socials, item]);
    setShowAddModal(false);
    setNewSocial({
      name: '',
      handle: '',
      url: '',
      category: 'social',
      description: '',
      iconName: 'Instagram',
    });
  };

  const filteredSocials = socials.filter((item) => {
    if (activeTab === 'all') return true;
    return item.category === activeTab;
  });

  return (
    <section className="w-full max-w-xl mx-auto px-4 pb-16">
      {/* Category Filter Tabs */}
      <div className="flex items-center justify-center gap-1.5 sm:gap-2 mb-6 border-b-2 border-black dark:border-white pb-4 overflow-x-auto">
        {(['all', 'music', 'social', 'contact'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`text-xs font-mono font-bold uppercase tracking-wider px-3.5 py-1.5 border-2 border-black dark:border-white transition-all cursor-pointer whitespace-nowrap ${
              activeTab === tab
                ? 'bg-black dark:bg-white text-white dark:text-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)]'
                : 'bg-white dark:bg-black text-black dark:text-white hover:bg-black/5 dark:hover:bg-white/10'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Social Links List */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {filteredSocials.map((item, idx) => {
            const IconComponent = ICON_MAP[item.iconName] || ExternalLink;
            const isEditing = editingId === item.id;
            const isCopied = copiedId === item.id;

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2, delay: idx * 0.03 }}
                className="group relative bg-white dark:bg-black border-2 border-black dark:border-white text-black dark:text-white p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] dark:hover:shadow-[6px_6px_0px_0px_rgba(255,255,255,1)] transition-all duration-200"
              >
                {isEditing ? (
                  <form onSubmit={(e) => handleSaveEdit(item.id, e)} className="space-y-3">
                    <div className="flex items-center justify-between border-b border-black/20 dark:border-white/25 pb-2">
                      <span className="font-display font-bold uppercase text-sm">{item.name}</span>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="text-xs font-mono underline hover:no-underline cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono uppercase text-black/60 dark:text-white/70 mb-1">
                        Handle / Text
                      </label>
                      <input
                        type="text"
                        value={editForm.handle}
                        onChange={(e) => setEditForm({ ...editForm, handle: e.target.value })}
                        className="w-full text-xs font-mono p-2 border border-black dark:border-white bg-white dark:bg-black text-black dark:text-white focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white"
                        placeholder="@drunkponies"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono uppercase text-black/60 dark:text-white/70 mb-1">
                        URL Link
                      </label>
                      <input
                        type="url"
                        value={editForm.url}
                        onChange={(e) => setEditForm({ ...editForm, url: e.target.value })}
                        className="w-full text-xs font-mono p-2 border border-black dark:border-white bg-white dark:bg-black text-black dark:text-white focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white"
                        placeholder="https://..."
                      />
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="submit"
                        className="text-xs font-mono font-bold uppercase px-3 py-1 border border-black dark:border-white bg-black dark:bg-white text-white dark:text-black hover:bg-white hover:text-black dark:hover:bg-black dark:hover:text-white transition-colors cursor-pointer"
                      >
                        Save
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    {/* Left Icon & Title */}
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3.5 flex-1 min-w-0 group/link cursor-pointer"
                    >
                      <div className="w-10 h-10 border-2 border-black dark:border-white bg-black dark:bg-white text-white dark:text-black group-hover/link:bg-white group-hover/link:text-black dark:group-hover/link:bg-black dark:group-hover/link:text-white flex items-center justify-center shrink-0 transition-colors">
                        <IconComponent className="w-5 h-5" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h2 className="font-display font-extrabold text-base tracking-tight uppercase truncate group-hover/link:underline">
                            {item.name}
                          </h2>
                          <ExternalLink className="w-3.5 h-3.5 opacity-40 group-hover/link:opacity-100 transition-opacity shrink-0" />
                        </div>
                        <p className="text-xs font-mono text-black/70 dark:text-white/75 truncate">{item.handle}</p>
                      </div>
                    </a>

                    {/* Action Controls */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={(e) => handleCopyHandle(item, e)}
                        title="Copy Handle"
                        className="p-2 border border-black dark:border-white bg-white dark:bg-black text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer text-xs font-mono flex items-center gap-1"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline text-[10px] font-bold">COPIED</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>

                      <button
                        onClick={(e) => handleStartEdit(item, e)}
                        title="Edit link"
                        className="p-2 border border-black dark:border-white bg-white dark:bg-black text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer opacity-50 hover:opacity-100"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={(e) => handleDelete(item.id, e)}
                        title="Delete link"
                        className="p-2 border border-black dark:border-white bg-white dark:bg-black text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer opacity-40 hover:opacity-100"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredSocials.length === 0 && (
          <div className="text-center py-10 border-2 border-dashed border-black/30 dark:border-white/40 p-6">
            <p className="font-mono text-xs uppercase text-black/60 dark:text-white/70 mb-2">
              No links in this category
            </p>
            <button
              onClick={() => setActiveTab('all')}
              className="text-xs font-mono font-bold uppercase underline text-black dark:text-white"
            >
              Show all links
            </button>
          </div>
        )}
      </div>

      {/* Admin / Customize Toolbar */}
      <div className="mt-8 pt-4 border-t-2 border-black/10 dark:border-white/25 flex items-center justify-between text-xs font-mono text-black dark:text-white">
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 font-bold uppercase hover:underline cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Custom Link</span>
        </button>

        <button
          onClick={handleResetDefaults}
          className="flex items-center gap-1.5 opacity-60 hover:opacity-100 uppercase cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Defaults</span>
        </button>
      </div>

      {/* Add Link Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-black text-black dark:text-white border-2 border-black dark:border-white p-6 max-w-md w-full shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:shadow-[8px_8px_0px_0px_rgba(255,255,255,1)]"
            >
              <h3 className="font-display text-xl font-bold uppercase mb-4">Add Social Link</h3>
              <form onSubmit={handleAddSocial} className="space-y-4">
                <div>
                  <label className="block text-xs font-mono uppercase mb-1">Platform Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Twitch, Threads, Beatport"
                    value={newSocial.name}
                    onChange={(e) => setNewSocial({ ...newSocial, name: e.target.value })}
                    className="w-full text-xs font-mono p-2.5 border-2 border-black dark:border-white bg-white dark:bg-black text-black dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase mb-1">Handle / Username</label>
                  <input
                    type="text"
                    placeholder="e.g. @drunkponies"
                    value={newSocial.handle}
                    onChange={(e) => setNewSocial({ ...newSocial, handle: e.target.value })}
                    className="w-full text-xs font-mono p-2.5 border-2 border-black dark:border-white bg-white dark:bg-black text-black dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase mb-1">Destination URL *</label>
                  <input
                    type="url"
                    required
                    placeholder="https://..."
                    value={newSocial.url}
                    onChange={(e) => setNewSocial({ ...newSocial, url: e.target.value })}
                    className="w-full text-xs font-mono p-2.5 border-2 border-black dark:border-white bg-white dark:bg-black text-black dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase mb-1">Category</label>
                  <select
                    value={newSocial.category}
                    onChange={(e) =>
                      setNewSocial({
                        ...newSocial,
                        category: e.target.value as 'music' | 'social' | 'contact',
                      })
                    }
                    className="w-full text-xs font-mono p-2.5 border-2 border-black dark:border-white bg-white dark:bg-black text-black dark:text-white focus:outline-none"
                  >
                    <option value="social">Social Media</option>
                    <option value="music">Music / Streaming</option>
                    <option value="contact">Contact / Booking</option>
                  </select>
                </div>
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="text-xs font-mono uppercase px-4 py-2 border-2 border-black dark:border-white bg-white dark:bg-black text-black dark:text-white hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="text-xs font-mono font-bold uppercase px-4 py-2 border-2 border-black dark:border-white bg-black dark:bg-white text-white dark:text-black hover:bg-white hover:text-black dark:hover:bg-black dark:hover:text-white transition-colors cursor-pointer"
                  >
                    Add Link
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};
