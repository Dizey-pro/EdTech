import React, { useCallback, useEffect, useState } from 'react';
import { BookOpen, Download, MessageSquare, Plus, Send } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Input, Select, Textarea } from '../../components/common/Input';
import { Modal } from '../../components/common/Modal';
import { useAuth } from '../../hooks/useAuth';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { useSchool } from '../../hooks/useSchool';
import { getCachedResourcesOffline } from '../../offline/db';
import { seedSampleSchoolWorkspace } from '../../services/schoolService';
import type { DiscussionThread, ResourceType, StemResource } from '../../types/gradflow';
import { LEVELS } from '../../utils/constants';
import { formatFileSize } from '../../utils/formatters';
import { CircuitSimulator } from './simulations/CircuitSimulator';
import {
  addDiscussionReply,
  createDiscussionThread,
  createStemResource,
  fetchDiscussions,
  fetchStemResources,
  toggleResourceOfflineCache,
} from './stemService';

export const StemHubWorkspace: React.FC<{ initialTab?: 'library' | 'simulator' | 'discussions' }> = ({
  initialTab = 'library',
}) => {
  const { user, profile } = useAuth();
  const { activeSchool, activeRole, reloadSchoolData, pushNotification } = useSchool();
  const isOnline = useOnlineStatus();
  const isStaff = activeRole === 'admin' || activeRole === 'teacher';

  const [tab, setTab] = useState<'library' | 'simulator' | 'discussions'>(initialTab);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);
  const [resources, setResources] = useState<StemResource[]>([]);
  const [cachedIds, setCachedIds] = useState<Set<string>>(new Set());
  const [threads, setThreads] = useState<DiscussionThread[]>([]);
  const [selectedResource, setSelectedResource] = useState<StemResource | null>(null);

  // Add Resource modal
  const [resModalOpen, setResModalOpen] = useState(false);
  const [resTitle, setResTitle] = useState('');
  const [resSubject, setResSubject] = useState('Physics');
  const [resLevel, setResLevel] = useState('Form 4');
  const [resTopic, setResTopic] = useState('');
  const [resType, setResType] = useState<ResourceType>('notes');
  const [resSummary, setResSummary] = useState('');
  const [resBody, setResBody] = useState('');

  // Discussions
  const [threadModalOpen, setThreadModalOpen] = useState(false);
  const [threadSubject, setThreadSubject] = useState('Physics');
  const [threadTitle, setThreadTitle] = useState('');
  const [threadBody, setThreadBody] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const loadAll = useCallback(async () => {
    if (!activeSchool) return;
    const [resList, cachedList] = await Promise.all([
      fetchStemResources(activeSchool.id, isOnline),
      getCachedResourcesOffline(activeSchool.id),
    ]);
    setResources(resList);
    setCachedIds(new Set(cachedList.map((c) => c.id)));
    if (isOnline) {
      const disc = await fetchDiscussions(activeSchool.id);
      setThreads(disc);
    }
  }, [activeSchool, isOnline]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleToggleCache = async (res: StemResource) => {
    const nextCache = !cachedIds.has(res.id);
    await toggleResourceOfflineCache(res, nextCache);
    await loadAll();
    pushNotification({
      title: nextCache ? 'Saved for Offline Study' : 'Removed from Offline Cache',
      message: `${res.title} (${formatFileSize(res.sizeKb)})`,
      variant: 'success',
    });
  };

  const handleCreateResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSchool || !user) return;
    const sizeKb = Math.max(12, Math.round((resBody.length + resSummary.length) / 24));
    try {
      await createStemResource(
        activeSchool.id,
        user.uid,
        profile?.displayName || user.displayName || 'Teacher',
        {
          subjectName: resSubject,
          level: resLevel,
          topic: resTopic,
          type: resType,
          title: resTitle,
          summary: resSummary,
          contentBody: resBody,
          sizeKb,
          published: true,
        }
      );
      setResModalOpen(false);
      setResTitle('');
      setResSummary('');
      setResBody('');
      await loadAll();
      pushNotification({ title: 'STEM Resource Published', message: resTitle, variant: 'success' });
    } catch (err) {
      pushNotification({
        title: 'Publish Failed',
        message: err instanceof Error ? err.message : 'Unable to publish material.',
        variant: 'error',
      });
    }
  };

  const handleCreateThread = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSchool || !user) return;
    try {
      await createDiscussionThread(activeSchool.id, {
        authorUid: user.uid,
        authorName: profile?.displayName || user.displayName || 'Member',
        authorRole: activeRole,
        subjectName: threadSubject,
        title: threadTitle,
        body: threadBody,
      });
      setThreadModalOpen(false);
      setThreadTitle('');
      setThreadBody('');
      await loadAll();
      pushNotification({ title: 'Discussion Posted', message: threadTitle, variant: 'success' });
    } catch (err) {
      pushNotification({
        title: 'Post Failed',
        message: err instanceof Error ? err.message : 'Unable to post question.',
        variant: 'error',
      });
    }
  };

  const handleReply = async (thread: DiscussionThread) => {
    if (!activeSchool || !user) return;
    const text = (replyDrafts[thread.id] || '').trim();
    if (!text) return;
    try {
      await addDiscussionReply(activeSchool.id, thread, {
        authorUid: user.uid,
        authorName: profile?.displayName || user.displayName || 'Member',
        authorRole: activeRole,
        body: text,
      });
      setReplyDrafts((prev) => ({ ...prev, [thread.id]: '' }));
      await loadAll();
    } catch (err) {
      pushNotification({
        title: 'Reply Failed',
        message: err instanceof Error ? err.message : 'Unable to send reply.',
        variant: 'error',
      });
    }
  };

  const handleSeedFromStem = async () => {
    if (!user) return;
    setSeeding(true);
    try {
      await seedSampleSchoolWorkspace(
        user.uid,
        profile?.displayName || user.displayName || 'Principal'
      );
      await reloadSchoolData();
      pushNotification({
        title: 'Sample School Loaded',
        message: 'Zambezi Heritage College STEM resources & threads are ready.',
        variant: 'success',
      });
    } catch (err) {
      pushNotification({
        title: 'Setup Failed',
        message: err instanceof Error ? err.message : 'Unable to load sample school.',
        variant: 'error',
      });
    } finally {
      setSeeding(false);
    }
  };

  if (!activeSchool) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#E5E5E5] bg-white p-5">
          <div>
            <p className="text-xs text-[#737373]">Virtual STEM Lab · Preview Mode</p>
            <h2 className="mt-1 font-display text-lg font-semibold text-[#111111]">
              Interactive DC Circuit Simulator & Study Packets
            </h2>
            <p className="mt-0.5 text-xs text-[#525252]">
              Test Ohm&apos;s Law circuits immediately below, or load a school workspace to publish and cache study packets.
            </p>
          </div>
          <Button size="sm" loading={seeding} onClick={handleSeedFromStem}>
            Load Sample School Data
          </Button>
        </div>
        <CircuitSimulator />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#E5E5E5] bg-white p-5">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F7F7F7] p-1 border border-[#E5E5E5]">
          <button
            type="button"
            onClick={() => setTab('library')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              tab === 'library' ? 'bg-[#111111] text-white' : 'text-[#525252] hover:text-[#111111]'
            }`}
          >
            Resource Library ({resources.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('simulator')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              tab === 'simulator' ? 'bg-[#111111] text-white' : 'text-[#525252] hover:text-[#111111]'
            }`}
          >
            DC Circuit Simulator
          </button>
          <button
            type="button"
            onClick={() => setTab('discussions')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              tab === 'discussions' ? 'bg-[#111111] text-white' : 'text-[#525252] hover:text-[#111111]'
            }`}
          >
            Tele-Teaching Q&A ({threads.length})
          </button>
        </div>

        <div className="flex gap-2">
          {tab === 'library' && isStaff && (
            <Button size="sm" onClick={() => setResModalOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              <span>Publish Study Material</span>
            </Button>
          )}
          {tab === 'discussions' && (
            <Button size="sm" onClick={() => setThreadModalOpen(true)}>
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Ask Question</span>
            </Button>
          )}
        </div>
      </div>

      {tab === 'simulator' ? (
        <CircuitSimulator />
      ) : tab === 'library' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {resources.length === 0 ? (
            <div className="md:col-span-2 rounded-xl border border-[#E5E5E5] bg-white p-10 text-center text-sm text-[#737373]">
              No STEM materials published yet.
            </div>
          ) : (
            resources.map((res) => {
              const isCached = cachedIds.has(res.id);
              return (
                <div key={res.id} className="rounded-xl border border-[#E5E5E5] bg-white p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#737373]">
                      <span>
                        {res.subjectName} · {res.level} · {res.type.toUpperCase()}
                      </span>
                      <span className="font-mono">{formatFileSize(res.sizeKb)}</span>
                    </div>
                    <h3 className="mt-2 font-display text-base font-semibold text-[#111111]">{res.title}</h3>
                    <p className="mt-1.5 text-xs text-[#525252] leading-relaxed">{res.summary}</p>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-[#E5E5E5] flex items-center justify-between gap-2">
                    <Button
                      size="sm"
                      variant={isCached ? 'primary' : 'secondary'}
                      onClick={() => handleToggleCache(res)}
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>{isCached ? 'Cached Offline' : 'Save Offline'}</span>
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setSelectedResource(res)}>
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>Open Packet</span>
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {threads.length === 0 ? (
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-10 text-center text-sm text-[#737373]">
              No discussion threads yet. Start a topic question for teacher guidance.
            </div>
          ) : (
            threads.map((th) => (
              <div key={th.id} className="rounded-xl border border-[#E5E5E5] bg-white p-5">
                <div className="flex items-center justify-between text-xs text-[#737373]">
                  <span>
                    {th.subjectName} · {th.authorName} ({th.authorRole})
                  </span>
                  <span className="font-mono">{th.replies.length} replies</span>
                </div>
                <h3 className="mt-2 text-base font-semibold text-[#111111]">{th.title}</h3>
                <p className="mt-1 text-sm text-[#525252]">{th.body}</p>

                {th.replies.length > 0 && (
                  <div className="mt-4 space-y-2 border-t border-[#E5E5E5] pt-3">
                    {th.replies.map((rep) => (
                      <div key={rep.id} className="rounded-lg bg-[#F7F7F7] px-3.5 py-2.5 text-xs">
                        <p className="font-semibold text-[#111111]">
                          {rep.authorName} · <span className="font-normal text-[#737373] capitalize">{rep.authorRole}</span>
                        </p>
                        <p className="mt-1 text-[#262626]">{rep.body}</p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-4 flex gap-2">
                  <input
                    type="text"
                    value={replyDrafts[th.id] || ''}
                    onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [th.id]: e.target.value }))}
                    placeholder="Write a helpful response..."
                    className="flex-1 rounded-lg border border-[#E5E5E5] px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                  />
                  <Button size="sm" onClick={() => handleReply(th)}>
                    <Send className="h-3.5 w-3.5" />
                    <span>Reply</span>
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      <Modal
        open={Boolean(selectedResource)}
        onClose={() => setSelectedResource(null)}
        title={selectedResource?.title || 'Study Material'}
        subtitle={
          selectedResource
            ? `${selectedResource.subjectName} · ${selectedResource.level} · ${formatFileSize(selectedResource.sizeKb)}`
            : undefined
        }
        maxWidthClass="max-w-2xl"
      >
        {selectedResource && (
          <div className="space-y-4">
            <p className="text-xs text-[#737373]">Topic: {selectedResource.topic}</p>
            <div className="rounded-lg border border-[#E5E5E5] bg-[#F7F7F7] p-4 text-sm text-[#111111] whitespace-pre-line font-mono leading-relaxed">
              {selectedResource.contentBody}
            </div>
            <div className="flex justify-end">
              <Button onClick={() => setSelectedResource(null)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={resModalOpen}
        onClose={() => setResModalOpen(false)}
        title="Publish Low-Bandwidth Study Material"
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleCreateResource} className="space-y-4">
          <Input label="Title" value={resTitle} onChange={(e) => setResTitle(e.target.value)} required />
          <div className="grid grid-cols-3 gap-3">
            <Input label="Subject" value={resSubject} onChange={(e) => setResSubject(e.target.value)} required />
            <Select
              label="Level"
              value={resLevel}
              onChange={(e) => setResLevel(e.target.value)}
              options={LEVELS.map((l) => ({ label: l, value: l }))}
            />
            <Select
              label="Format"
              value={resType}
              onChange={(e) => setResType(e.target.value as ResourceType)}
              options={[
                { label: 'Notes', value: 'notes' },
                { label: 'Slides', value: 'slides' },
                { label: 'Audio', value: 'audio' },
                { label: 'Video', value: 'video' },
              ]}
            />
          </div>
          <Input label="Topic" value={resTopic} onChange={(e) => setResTopic(e.target.value)} required />
          <Input label="Summary" value={resSummary} onChange={(e) => setResSummary(e.target.value)} required />
          <Textarea label="Study Notes / Packet Body" rows={5} value={resBody} onChange={(e) => setResBody(e.target.value)} required />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setResModalOpen(false)}>Cancel</Button>
            <Button type="submit">Publish Resource</Button>
          </div>
        </form>
      </Modal>

      <Modal open={threadModalOpen} onClose={() => setThreadModalOpen(false)} title="New Tele-Teaching Question">
        <form onSubmit={handleCreateThread} className="space-y-4">
          <Input label="Subject" value={threadSubject} onChange={(e) => setThreadSubject(e.target.value)} required />
          <Input label="Question Title" value={threadTitle} onChange={(e) => setThreadTitle(e.target.value)} required />
          <Textarea label="Details" rows={4} value={threadBody} onChange={(e) => setThreadBody(e.target.value)} required />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setThreadModalOpen(false)}>Cancel</Button>
            <Button type="submit">Post Thread</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
