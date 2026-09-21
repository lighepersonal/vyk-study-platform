'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FolderKanban, Plus, Folder, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog } from '@/components/ui/dialog';

export function FoldersClient({ initialFolders }: { initialFolders: any[] }) {
  const router = useRouter();
  const [folders, setFolders] = useState<any[]>(initialFolders);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    setIsLoading(true);

    try {
      const res = await fetch('/api/folders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to create folder');

      setIsModalOpen(false);
      setName('');
      setDescription('');
      router.refresh();
    } catch (err) {
      console.error('Folder create error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteFolder = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      await fetch(`/api/folders/${id}`, { method: 'DELETE' });
      router.refresh();
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Subject Decks & Folders</h1>
          <p className="text-sm text-slate-400">Organize your lessons, study decks, quizzes, and homework by subject</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} size="sm" className="gap-2 self-start sm:self-auto bg-blue-600 hover:bg-blue-500 text-white">
          <Plus className="w-4 h-4" />
          Create Deck / Folder
        </Button>
      </div>

      {folders.length === 0 ? (
        <Card className="p-12 text-center space-y-4 border-dashed border-white/10 bg-[#13141b]">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center mx-auto">
            <FolderKanban className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">No folders created yet</h3>
            <p className="text-xs text-slate-400 mt-1">Organize your study material into subject folders like Psychopathology, Biology, or History.</p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {folders.map((f) => (
            <Link key={f.id} href={`/folders/${f.id}`}>
              <Card className="p-6 bg-[#13141b] border-white/10 hover:border-blue-500/40 hover:shadow-xl transition-all h-full flex flex-col justify-between group text-white">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center border border-blue-500/20">
                      <Folder className="w-5 h-5 fill-current" />
                    </div>
                    <button
                      onClick={(e) => handleDeleteFolder(f.id, e)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                      title="Delete folder"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <h3 className="font-bold text-white text-lg group-hover:text-blue-400 transition-colors">
                    📁 {f.name}
                  </h3>
                  {f.description && <p className="text-xs text-slate-400 line-clamp-2">{f.description}</p>}
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                  <span>{f._count.documents + f._count.lessons + f._count.quizzes} Items</span>
                  <span className="font-semibold text-blue-400 group-hover:translate-x-0.5 transition-transform">Open Deck →</span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {/* Create Folder Dialog */}
      <Dialog isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New Folder">
        <form onSubmit={handleCreateFolder} className="space-y-4">
          <Input label="Folder Name" placeholder="e.g. 📁 Psychopathology & Mental Disorders" value={name} onChange={(e) => setName(e.target.value)} required />
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">Description (Optional)</label>
            <textarea
              rows={3}
              placeholder="Deck notes or course description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-3 bg-[#181924] border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isLoading} size="sm">
              Create Folder
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
