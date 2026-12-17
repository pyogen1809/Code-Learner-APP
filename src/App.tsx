import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, getStoredGeminiKey } from './api';
import { BinaryBackdrop } from './components/BinaryBackdrop';
import { CenterEditorPane } from './components/CenterEditorPane';
import { HomeView } from './components/HomeView';
import { LeftSpecPane } from './components/LeftSpecPane';
import { NotesModal } from './components/NotesModal';
import { RightReviewPane } from './components/RightReviewPane';
import { SettingsModal } from './components/SettingsModal';
import { SplashScreen } from './components/SplashScreen';
import { TermsModal } from './components/TermsModal';
import { WorkbenchHeader } from './components/WorkbenchHeader';
import {
  buildTopicsFromStore,
  computeRecentWork,
  loadPersistedState,
  parseImportedState,
  savePersistedState,
  taskKey,
  type GlossaryEntry,
  type PersistedState,
  type RawTopic,
} from './store';
import type { RecentWork, RunResult } from './types';

export default function App() {
  const [view, setView] = useState<'splash' | 'home' | 'workbench'>('splash');
  const [rawTopics, setRawTopics] = useState<RawTopic[]>([]);
  const [glossary, setGlossary] = useState<GlossaryEntry[]>([]);
  const [persisted, setPersisted] = useState<PersistedState>(() => loadPersistedState());

  const [activeTopicIndex, setActiveTopicIndex] = useState(0);
  const [activeTaskIndex, setActiveTaskIndex] = useState(0);

  const [code, setCode] = useState('');
  const [selectedCode, setSelectedCode] = useState('');
  const [stdin, setStdin] = useState('');
  const [lastRunCode, setLastRunCode] = useState<string | null>(null);
  const [runResult, setRunResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [practicing, setPracticing] = useState(false);

  const [compilerDetail, setCompilerDetail] = useState('detecting...');
  const [isVercel, setIsVercel] = useState(false);
  const [hasServerGeminiKey, setHasServerGeminiKey] = useState(false);
  const [clientKeySet, setClientKeySet] = useState(() => Boolean(getStoredGeminiKey()));

  const [showNotes, setShowNotes] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showTerms, setShowTerms] = useState(false);

  const updatePersisted = useCallback((updater: (prev: PersistedState) => PersistedState) => {
    setPersisted((prev) => {
      const next = updater(prev);
      savePersistedState(next);
      return next;
    });
  }, []);

  const { topics, specializationUnlocked } = useMemo(
    () => buildTopicsFromStore(rawTopics, glossary, persisted),
    [rawTopics, glossary, persisted]
  );

  const { hasStarted, recentWork } = useMemo(
    () => computeRecentWork(topics, persisted),
    [topics, persisted]
  );

  useEffect(() => {
    Promise.all([api.health(), api.getCurriculum()])
      .then(([health, curr]) => {
        setCompilerDetail(health.compiler.detail);
        setIsVercel(health.isVercel);
        setHasServerGeminiKey(health.hasServerGeminiKey);
        setRawTopics(curr.topics);
        setGlossary(curr.glossary);

        const built = buildTopicsFromStore(curr.topics, curr.glossary, loadPersistedState());
        const recent = computeRecentWork(built.topics, loadPersistedState());
        if (recent.recentWork) {
          const tIdx = built.topics.findIndex((tp) => tp.id === recent.recentWork?.topicId);
          if (tIdx >= 0) {
            const dIdx = built.topics[tIdx].tasks.findIndex(
              (tk) => tk.id === recent.recentWork?.taskId
            );
            const task = built.topics[tIdx].tasks[dIdx >= 0 ? dIdx : 0];
            setActiveTopicIndex(tIdx);
            setActiveTaskIndex(dIdx >= 0 ? dIdx : 0);
            if (task) {
              setCode(task.progress.currentCode || task.starterCode);
              setStdin(task.sampleTestCases[0]?.stdin ?? '');
            }
            return;
          }
        }
        const firstTask = built.topics[0]?.tasks[0];
        if (firstTask) {
          setCode(firstTask.progress.currentCode || firstTask.starterCode);
          setStdin(firstTask.sampleTestCases[0]?.stdin ?? '');
        }
      })
      .catch(console.error);
  }, []);

  const currentTopic = topics[activeTopicIndex] ?? null;
  const currentTask = currentTopic?.tasks[activeTaskIndex] ?? null;

  const syncEditorToTask = useCallback((task: typeof currentTask) => {
    if (!task) return;
    setCode(task.progress.currentCode || task.starterCode);
    setStdin(task.sampleTestCases[0]?.stdin ?? '');
    setLastRunCode(null);
    setRunResult(null);
    setSelectedCode('');
  }, []);

  const handleSelectTopic = (topicIdx: number) => {
    const tp = topics[topicIdx];
    if (!tp || tp.locked) return;
    setActiveTopicIndex(topicIdx);
    const firstUnpassed = tp.tasks.findIndex(
      (tk) => tk.progress.status !== 'PASS_OPTIMAL' && tk.progress.status !== 'PASS_SUBOPTIMAL'
    );
    const dIdx = firstUnpassed >= 0 ? firstUnpassed : Math.max(0, tp.tasks.length - 1);
    setActiveTaskIndex(dIdx);
    syncEditorToTask(tp.tasks[dIdx]);
  };

  const handleNextDrill = () => {
    if (!currentTopic) return;
    const nextIdx = activeTaskIndex + 1;
    if (nextIdx < currentTopic.tasks.length) {
      handleSelectDrill(nextIdx);
    }
  };

  const handleSelectDrill = (taskIdx: number) => {
    if (!currentTopic) return;
    setActiveTaskIndex(taskIdx);
    syncEditorToTask(currentTopic.tasks[taskIdx]);
  };

  // Debounced draft persistence in localStorage
  useEffect(() => {
    if (!currentTopic || !currentTask || view !== 'workbench') return;
    const key = taskKey(currentTopic.orderIndex, currentTask.variantIndex);
    const timer = setTimeout(() => {
      updatePersisted((prev) => {
        const cur = prev.progress[key];
        if ((cur?.currentCode ?? currentTask.starterCode) === code) return prev;
        return {
          ...prev,
          progress: {
            ...prev.progress,
            [key]: {
              status: cur?.status ?? 'READY',
              attempts: cur?.attempts ?? 0,
              optimizeAttempts: cur?.optimizeAttempts ?? 0,
              stuckLevel: cur?.stuckLevel ?? 0,
              currentCode: code,
              lastFeedback: cur?.lastFeedback ?? null,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    }, 400);
    return () => clearTimeout(timer);
  }, [code, currentTopic, currentTask, view, updatePersisted]);

  const handleRunLocal = useCallback(async () => {
    if (!currentTask || running || submitting) return;
    setRunning(true);
    setRunResult(null);
    try {
      const res = await api.runCode(code, stdin);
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
      const res = await api.submitCode({
        topicOrderIndex: currentTopic.orderIndex,
        title: currentTask.title,
        taskPrompt: currentTask.taskPrompt,
        testCases: currentTask.testCases,
        workingSolution: currentTask.workingSolution,
        optimalSolution: currentTask.optimalSolution,
        optimalRationale: currentTask.optimalRationale,
        progress: {
          status: currentTask.progress.status,
          attempts: currentTask.progress.attempts,
          optimizeAttempts: currentTask.progress.optimizeAttempts,
        },
        code,
      });

      const key = taskKey(currentTopic.orderIndex, currentTask.variantIndex);
      updatePersisted((prev) => {
        const nextMastery = { ...prev.toolMastery };
        if (res.outcome.canProceed) {
          for (const k of res.matchedTools) {
            nextMastery[k] = (nextMastery[k] ?? 0) + 1;
          }
        }
        return {
          ...prev,
          clearedTopics: res.outcome.canProceed
            ? { ...prev.clearedTopics, [currentTopic.orderIndex]: true }
            : prev.clearedTopics,
          toolMastery: nextMastery,
          progress: {
            ...prev.progress,
            [key]: {
              status: res.outcome.status,
              attempts: res.outcome.attempts,
              optimizeAttempts: res.outcome.optimizeAttempts,
              stuckLevel: prev.progress[key]?.stuckLevel ?? 0,
              currentCode: code,
              lastFeedback: res.outcome,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    } finally {
      setSubmitting(false);
    }
  }, [currentTask, currentTopic, code, running, submitting, lastRunCode, updatePersisted]);

  const handleRevealHint = () => {
    if (!currentTopic || !currentTask) return;
    const key = taskKey(currentTopic.orderIndex, currentTask.variantIndex);
    updatePersisted((prev) => {
      const cur = prev.progress[key];
      const nextLevel = Math.min(3, (cur?.stuckLevel ?? 0) + 1);
      return {
        ...prev,
        progress: {
          ...prev.progress,
          [key]: {
            status: cur?.status ?? 'READY',
            attempts: cur?.attempts ?? 0,
            optimizeAttempts: cur?.optimizeAttempts ?? 0,
            stuckLevel: nextLevel,
            currentCode: cur?.currentCode ?? code,
            lastFeedback: cur?.lastFeedback ?? null,
            updatedAt: new Date().toISOString(),
          },
        },
      };
    });
  };

  const handlePracticeAnother = async () => {
    if (!currentTopic || practicing) return;
    setPracticing(true);
    try {
      const nextVariant = currentTopic.tasks.length + 1;
      const res = await api.practiceAnother({
        orderIndex: currentTopic.orderIndex,
        topicTitle: currentTopic.title,
        howItWorks: currentTopic.howItWorks,
        tools: currentTopic.tools,
        variantIndex: nextVariant,
      });
      updatePersisted((prev) => ({
        ...prev,
        extraDrills: {
          ...prev.extraDrills,
          [currentTopic.orderIndex]: [
            ...(prev.extraDrills[currentTopic.orderIndex] ?? []),
            res.challenge,
          ],
        },
      }));
      setActiveTaskIndex(nextVariant - 1);
      setCode(res.challenge.starterCode);
      setStdin(res.challenge.testCases[0]?.stdin ?? '');
      setLastRunCode(null);
      setRunResult(null);
      setSelectedCode('');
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

  const handleResetTask = () => {
    if (!currentTask || !currentTopic) return;
    const key = taskKey(currentTopic.orderIndex, currentTask.variantIndex);
    updatePersisted((prev) => {
      const nextProg = { ...prev.progress };
      delete nextProg[key];
      return { ...prev, progress: nextProg };
    });
    setCode(currentTask.starterCode);
    setLastRunCode(null);
    setRunResult(null);
  };

  const handleClearEditor = () => {
    setCode('');
    setLastRunCode(null);
    setRunResult(null);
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

  const handleExportProgress = () => {
    const blob = new Blob([JSON.stringify(persisted, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `workbench-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportProgress = (fileText: string) => {
    const restored = parseImportedState(fileText);
    savePersistedState(restored);
    setPersisted(restored);
  };

  const aiEnabled = hasServerGeminiKey || clientKeySet;
  const nextTopic = topics[activeTopicIndex + 1];

  return (
    <>
      {view === 'splash' ? (
        <SplashScreen
          onContinue={() => setView('home')}
          onOpenTerms={() => setShowTerms(true)}
        />
      ) : view === 'home' ? (
        <HomeView
          hasStarted={hasStarted}
          recentWork={recentWork}
          compilerDetail={compilerDetail}
          aiEnabled={aiEnabled}
          onStartC={() => setView('workbench')}
          onResume={handleResume}
          onOpenAiSetup={() => setShowSettings(true)}
          onOpenTerms={() => setShowTerms(true)}
          onExportProgress={handleExportProgress}
          onImportProgress={handleImportProgress}
        />
      ) : (
        <div className="relative flex h-screen flex-col overflow-hidden bg-[#030303] text-[#e0e0e0]">
          <BinaryBackdrop subtle />
          <WorkbenchHeader
            topics={topics}
            activeTopicIndex={activeTopicIndex}
            activeTaskIndex={activeTaskIndex}
            specializationUnlocked={specializationUnlocked}
            onGoHome={() => setView('home')}
            onSelectTopic={handleSelectTopic}
            onSelectDrill={handleSelectDrill}
            compilerDetail={compilerDetail}
            aiEnabled={aiEnabled}
            notesCount={persisted.notes.length}
            onOpenNotes={() => setShowNotes(true)}
            onOpenAiSetup={() => setShowSettings(true)}
          />

          {currentTopic && currentTask ? (
            <div className="relative z-10 flex flex-1 flex-col overflow-hidden lg:flex-row">
              <LeftSpecPane
                topic={currentTopic}
                task={currentTask}
                onRevealHint={handleRevealHint}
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
                hasNextDrill={activeTaskIndex + 1 < currentTopic.tasks.length}
                nextDrillLabel={`Next Drill (${activeTaskIndex + 2}/${currentTopic.tasks.length})`}
                hasNextTopic={Boolean(nextTopic)}
                nextTopicLocked={Boolean(nextTopic?.locked)}
                practicing={practicing}
                onNextDrill={handleNextDrill}
                onPracticeAnother={handlePracticeAnother}
                onNextTopic={handleNextTopic}
                onClearForRewrite={handleClearEditor}
                onSaveCrashNote={async (noteText) => {
                  updatePersisted((prev) => ({
                    ...prev,
                    notes: [
                      {
                        id: Date.now(),
                        task_id: currentTask.id,
                        task_title: `${currentTopic.title} (#${currentTask.variantIndex})`,
                        note: noteText,
                        created_at: new Date().toISOString().slice(0, 19).replace('T', ' '),
                      },
                      ...prev.notes,
                    ],
                  }));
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
          notes={persisted.notes}
          currentTaskId={currentTask?.id ?? null}
          currentTaskTitle={
            currentTask ? `${currentTopic?.title} (#${currentTask.variantIndex})` : 'General'
          }
          onAdd={async (payload) => {
            updatePersisted((prev) => ({
              ...prev,
              notes: [
                {
                  id: Date.now(),
                  task_id: payload.taskId ?? null,
                  task_title: payload.taskTitle,
                  note: payload.note,
                  created_at: new Date().toISOString().slice(0, 19).replace('T', ' '),
                },
                ...prev.notes,
              ],
            }));
          }}
          onDelete={async (id) => {
            updatePersisted((prev) => ({
              ...prev,
              notes: prev.notes.filter((n) => n.id !== id),
            }));
          }}
          onClose={() => setShowNotes(false)}
        />
      )}

      {showSettings && (
        <SettingsModal
          compilerDetail={compilerDetail}
          isVercel={isVercel}
          hasServerGeminiKey={hasServerGeminiKey}
          onSaved={(serverKeyActive) => {
            setHasServerGeminiKey(serverKeyActive);
            setClientKeySet(Boolean(getStoredGeminiKey()));
          }}
          onClose={() => setShowSettings(false)}
        />
      )}

      {showTerms && <TermsModal onClose={() => setShowTerms(false)} />}
    </>
  );
}
