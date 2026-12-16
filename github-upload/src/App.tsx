import { useCallback, useEffect, useState } from 'react';
import { api, getStoredGeminiKey } from './api';
import { CenterEditorPane } from './components/CenterEditorPane';
import { HomeView } from './components/HomeView';
import { LeftSpecPane } from './components/LeftSpecPane';
import { NotesModal } from './components/NotesModal';
import { RightReviewPane } from './components/RightReviewPane';
import { SettingsModal } from './components/SettingsModal';
import { WorkbenchHeader } from './components/WorkbenchHeader';
import type { CrashNote, RecentWork, RunResult, TaskData, TopicData } from './types';

export default function App() {
  const [view, setView] = useState<'home' | 'workbench'>('home');
  const [hasStarted, setHasStarted] = useState(false);
  const [recentWork, setRecentWork] = useState<RecentWork | null>(null);

  const [topics, setTopics] = useState<TopicData[]>([]);
  const [activeTopicIndex, setActiveTopicIndex] = useState(0);
  const [activeTaskIndex, setActiveTaskIndex] = useState(0);
  const [specializationUnlocked, setSpecializationUnlocked] = useState(false);

  const [code, setCode] = useState('');
  const [selectedCode, setSelectedCode] = useState('');
  const [stdin, setStdin] = useState('');
  const [lastRunCode, setLastRunCode] = useState<string | null>(null);
  const [runResult, setRunResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [practicing, setPracticing] = useState(false);

  const [compilerDetail, setCompilerDetail] = useState('detecting...');
  const [hasServerGeminiKey, setHasServerGeminiKey] = useState(false);
  const [clientKeySet, setClientKeySet] = useState(() => Boolean(getStoredGeminiKey()));

  const [notes, setNotes] = useState<CrashNote[]>([]);
  const [showNotes, setShowNotes] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const syncEditorToTask = useCallback((task: TaskData | undefined) => {
    if (!task) return;
    setCode(task.progress.currentCode || task.starterCode);
    setStdin(task.sampleTestCases[0]?.stdin ?? '');
    setLastRunCode(null);
    setRunResult(null);
  }, []);

  const refreshHome = useCallback(async () => {
    const home = await api.getHome();
    setHasStarted(home.hasStarted);
    setRecentWork(home.recentWork);
  }, []);

  const loadAll = useCallback(async () => {
    const [health, home, tracksRes, notesRes] = await Promise.all([
      api.health(),
      api.getHome(),
      api.listTracks(),
      api.listNotes(),
    ]);
    setCompilerDetail(health.compiler.detail);
    setHasServerGeminiKey(health.hasServerGeminiKey);
    setHasStarted(home.hasStarted);
    setRecentWork(home.recentWork);
    setNotes(notesRes.notes);

    const primary = tracksRes.tracks[0];
    if (primary) {
      const detail = await api.getTrack(primary.id);
      setTopics(detail.topics);
      setSpecializationUnlocked(detail.specializationUnlocked);

      if (home.recentWork) {
        const tIdx = detail.topics.findIndex((tp) => tp.id === home.recentWork?.topicId);
        if (tIdx >= 0) {
          const dIdx = detail.topics[tIdx].tasks.findIndex((tk) => tk.id === home.recentWork?.taskId);
          setActiveTopicIndex(tIdx);
          setActiveTaskIndex(dIdx >= 0 ? dIdx : 0);
          syncEditorToTask(detail.topics[tIdx].tasks[dIdx >= 0 ? dIdx : 0]);
          return;
        }
      }

      const firstUncleared = detail.topics.findIndex((tp) => !tp.cleared && !tp.locked);
      const tIdx = firstUncleared >= 0 ? firstUncleared : 0;
      setActiveTopicIndex(tIdx);
      const topic = detail.topics[tIdx];
      const dIdx = topic ? Math.max(0, topic.tasks.length - 1) : 0;
      setActiveTaskIndex(dIdx);
      syncEditorToTask(topic?.tasks[dIdx]);
    }
  }, [syncEditorToTask]);

  useEffect(() => {
    loadAll().catch(console.error);
  }, [loadAll]);

  const currentTopic = topics[activeTopicIndex] ?? null;
  const currentTask = currentTopic?.tasks[activeTaskIndex] ?? null;

  const handleSelectTopic = (topicIdx: number) => {
    const tp = topics[topicIdx];
    if (!tp || tp.locked) return;
    setActiveTopicIndex(topicIdx);
    const dIdx = Math.max(0, tp.tasks.length - 1);
    setActiveTaskIndex(dIdx);
    syncEditorToTask(tp.tasks[dIdx]);
  };

  const handleSelectDrill = (taskIdx: number) => {
    if (!currentTopic) return;
    setActiveTaskIndex(taskIdx);
    syncEditorToTask(currentTopic.tasks[taskIdx]);
  };

  useEffect(() => {
    if (!currentTask || view !== 'workbench') return;
    const timer = setTimeout(() => {
      api.saveDraft(currentTask.id, code).catch(() => {});
    }, 500);
    const handleTaskUpdated = (updated: TaskData) => {
    setTopics((prev) =>
      prev.map((tp) =>
        tp.id === updated.topicId
          ? { ...tp, tasks: tp.tasks.map((tk) => (tk.id === updated.id ? updated : tk)) }
          : tp
      )
    );
  };

  return () => clearTimeout(timer);
  }, [code, currentTask?.id, view]);

  const handleRunLocal = useCallback(async () => {
    if (!currentTask || running || submitting) return;
    setRunning(true);
    setRunResult(null);
    try {
      const res = await api.runCode(currentTask.id, code, stdin);
      setRunResult(res);
      setLastRunCode(code);
    } catch (err) {
      setRunResult({
        backend: 'error',
        compiled: false,
        exitCode: 1,
        stdout: '',
        stderr: err instanceof Error ? err.message : 'Execution error',
        warnings: '',
        beginnerTip: null,
        timedOut: false,
        durationMs: 0,
      });
    } finally {
      setRunning(false);
    }
  }, [currentTask, code, stdin, running, submitting]);

  const handleSubmit = useCallback(async () => {
    if (!currentTask || !currentTopic || running || submitting || lastRunCode !== code) return;
    setSubmitting(true);
    try {
      const res = await api.submitCode(currentTask.id, code);
      setSpecializationUnlocked(res.specializationUnlocked);
      // Reload track so toolHints reflect updated mastery counts immediately
      const detail = await api.getTrack(currentTopic.trackId);
      setTopics(detail.topics);
      setSpecializationUnlocked(detail.specializationUnlocked);
    } finally {
      setSubmitting(false);
    }
  }, [currentTask, currentTopic, code, running, submitting, lastRunCode]);

  const handlePracticeAnother = async () => {
    if (!currentTopic || practicing) return;
    setPracticing(true);
    try {
      const res = await api.practiceAnother(currentTopic.id);
      const nextIdx = currentTopic.tasks.length;
      setTopics((prev) =>
        prev.map((tp) =>
          tp.id === currentTopic.id ? { ...tp, tasks: [...tp.tasks, res.task] } : tp
        )
      );
      setActiveTaskIndex(nextIdx);
      syncEditorToTask(res.task);
    } finally {
      setPracticing(false);
    }
  };

  const handleNextTopic = () => {
    const nextIdx = activeTopicIndex + 1;
    if (nextIdx < topics.length && !topics[nextIdx].locked) {
      handleSelectTopic(nextIdx);
    }
  };

  const handleResetTask = async () => {
    if (!currentTask || !currentTopic) return;
    const res = await api.resetTask(currentTask.id);
    setTopics((prev) =>
      prev.map((tp) =>
        tp.id === currentTopic.id
          ? { ...tp, tasks: tp.tasks.map((tk) => (tk.id === res.task.id ? res.task : tk)) }
          : tp
      )
    );
    syncEditorToTask(res.task);
  };

  const handleClearEditor = () => {
    setCode('');
    setLastRunCode(null);
    setRunResult(null);
  };

  const handleGoHome = async () => {
    await refreshHome().catch(() => {});
    setView('home');
  };

  const handleResume = (recent: RecentWork) => {
    const tIdx = topics.findIndex((tp) => tp.id === recent.topicId);
    if (tIdx >= 0) {
      const dIdx = topics[tIdx].tasks.findIndex((tk) => tk.id === recent.taskId);
      setActiveTopicIndex(tIdx);
      setActiveTaskIndex(dIdx >= 0 ? dIdx : 0);
      syncEditorToTask(topics[tIdx].tasks[dIdx >= 0 ? dIdx : 0]);
    }
    setView('workbench');
  };

  const aiEnabled = hasServerGeminiKey || clientKeySet;
  const nextTopic = topics[activeTopicIndex + 1];

  const handleTaskUpdated = (updated: TaskData) => {
    setTopics((prev) =>
      prev.map((tp) =>
        tp.id === updated.topicId
          ? { ...tp, tasks: tp.tasks.map((tk) => (tk.id === updated.id ? updated : tk)) }
          : tp
      )
    );
  };

  return (
    <>
      {view === 'home' ? (
        <HomeView
          hasStarted={hasStarted}
          recentWork={recentWork}
          compilerDetail={compilerDetail}
          aiEnabled={aiEnabled}
          onStartC={() => setView('workbench')}
          onResume={handleResume}
          onOpenAiSetup={() => setShowSettings(true)}
        />
      ) : (
        <div className="flex h-screen flex-col overflow-hidden bg-[#0b0d11] text-zinc-100">
          <WorkbenchHeader
            topics={topics}
            activeTopicIndex={activeTopicIndex}
            activeTaskIndex={activeTaskIndex}
            specializationUnlocked={specializationUnlocked}
            onGoHome={handleGoHome}
            onSelectTopic={handleSelectTopic}
            onSelectDrill={handleSelectDrill}
            compilerDetail={compilerDetail}
            aiEnabled={aiEnabled}
            notesCount={notes.length}
            onOpenNotes={() => setShowNotes(true)}
            onOpenAiSetup={() => setShowSettings(true)}
          />

          {currentTopic && currentTask ? (
            <div className="flex flex-1 flex-col overflow-hidden lg:flex-row">
              <LeftSpecPane
                topic={currentTopic}
                task={currentTask}
                onTaskUpdated={handleTaskUpdated}
              />

              <CenterEditorPane
                code={code}
                onChangeCode={setCode}
                onSelectionChange={setSelectedCode}
                needsStdin={currentTask.needsStdin}
                stdin={stdin}
                onChangeStdin={setStdin}
                hasRunCurrentCode={lastRunCode === code}
                running={running}
                submitting={submitting}
                status={currentTask.progress.status}
                runResult={runResult}
                onRunLocal={handleRunLocal}
                onSubmit={handleSubmit}
                onClearEditor={handleClearEditor}
                onResetTask={handleResetTask}
              />

              <RightReviewPane
                task={currentTask}
                userCode={code}
                selectedCode={selectedCode}
                hasNextTopic={Boolean(nextTopic)}
                nextTopicLocked={Boolean(nextTopic?.locked)}
                practicing={practicing}
                onPracticeAnother={handlePracticeAnother}
                onNextTopic={handleNextTopic}
                onClearForRewrite={handleClearEditor}
                onSaveCrashNote={async (noteText) => {
                  await api.addNote({
                    taskId: currentTask.id,
                    taskTitle: `${currentTopic.title} (#${currentTask.variantIndex})`,
                    note: noteText,
                  });
                  const r = await api.listNotes();
                  setNotes(r.notes);
                }}
              />
            </div>
          ) : (
            <div className="flex flex-1 items-center justify-center font-mono text-xs text-zinc-500">
              Loading Engineering Code Workbench...
            </div>
          )}
        </div>
      )}

      {showNotes && (
        <NotesModal
          notes={notes}
          currentTaskId={currentTask?.id ?? null}
          currentTaskTitle={currentTask ? `${currentTopic?.title} (#${currentTask.variantIndex})` : 'General'}
          onAdd={async (payload) => {
            await api.addNote(payload);
            const r = await api.listNotes();
            setNotes(r.notes);
          }}
          onDelete={async (id) => {
            await api.deleteNote(id);
            const r = await api.listNotes();
            setNotes(r.notes);
          }}
          onClose={() => setShowNotes(false)}
        />
      )}

      {showSettings && (
        <SettingsModal
          compilerDetail={compilerDetail}
          hasServerGeminiKey={hasServerGeminiKey}
          onSaved={(serverKeyActive) => {
            setHasServerGeminiKey(serverKeyActive);
            setClientKeySet(Boolean(getStoredGeminiKey()));
          }}
          onClose={() => setShowSettings(false)}
        />
      )}
    </>
  );
}
