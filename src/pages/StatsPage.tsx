import usePageTitle from "@hooks/usePageTitle";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import Layout from "@components/Layout";
import PageHeader from "@components/PageHeader";
import StaggerSection from "@components/StaggerSection";
import MountWhenVisible from "@components/MountWhenVisible";
import Skeleton from "@components/Skeleton";
import StatCard from "@components/StatCard";
import { DashboardStatsSkeleton } from "@components/Skeleton";
import { useStats, useFilteredDeepDive } from "@queries/useStats";
import { PREP_CATEGORIES, CATEGORY_LABEL, SOURCE_LABEL } from "@api/types";
import type { PrepCategory } from "@api/types";
import { CheckCircle, ListTodo, BarChart3, Loader2, Percent } from "lucide-react";
import { categoryShort } from "@components/stats/constants";
import { SectionHeader } from "@components/stats/shared";
import Heatmap, { buildHeatmapWeeks, buildHeatmapSummary, HeatmapSummaryLine } from "@components/stats/Heatmap";
import Streaks from "@components/stats/Streaks";

// Lazy-load chart-heavy components (recharts is 386KB)
// Chart sections mount only when scrolled near, so their chunks are preloaded on idle.
const loadActivityCharts = () => import("@components/stats/ActivityCharts");
const loadBreakdownCharts = () => import("@components/stats/BreakdownCharts");
const ActivityCharts = lazy(loadActivityCharts);
const BreakdownCharts = lazy(loadBreakdownCharts);
const DetailCharts = lazy(() => loadBreakdownCharts().then((m) => ({ default: m.DetailCharts })));
const InsightsSection = lazy(() => import("@components/stats/Insights"));

const ChartSkeleton = () => (
  <div className="mb-6 grid gap-6 md:grid-cols-3">
    {Array.from({ length: 3 }).map((_, i) => (
      <div
        key={i}
        className="glass-card rounded-2xl p-5 animate-list-in"
        style={{ animationDelay: `${i * 60}ms` }}
      >
        <Skeleton className="h-4 w-28 mb-4" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    ))}
  </div>
);

const StatsPage = () => {
  usePageTitle("Stats & Insights");

  useEffect(() => {
    const preload = () => {
      void loadActivityCharts();
      void loadBreakdownCharts();
    };
    if ("requestIdleCallback" in window) {
      const handle = requestIdleCallback(preload, { timeout: 3000 });
      return () => cancelIdleCallback(handle);
    }
    const timer = setTimeout(preload, 1500);
    return () => clearTimeout(timer);
  }, []);
  const [activityCategory, setActivityCategory] = useState<PrepCategory | undefined>();
  const { data: batch, isLoading } = useStats();
  const { data: filtered } = useFilteredDeepDive(activityCategory);

  const overview = batch?.overview;
  const categoryBreakdown = batch?.categories;
  const difficultyBreakdown = batch?.difficulties;
  const progressData = batch?.progress;
  const weeklyData = batch?.weeklyProgress;
  const cumulativeData = batch?.cumulativeProgress;
  const topicBreakdown = batch?.topics;
  const sourceBreakdown = batch?.sources;
  const dailyByCategory = activityCategory ? filtered?.dailyByCategory : batch?.dailyByCategory;
  const weeklyProgress = activityCategory ? filtered?.weeklyProgress : batch?.weeklyProgress;
  const companyBreakdown = batch?.companyTags;
  const heatmapData = batch?.heatmap;
  const diffByCategory = batch?.difficultyByCategory;
  const streaks = batch?.streaks;
  const insights = batch?.insights;

  const solved = overview?.totalSolved ?? 0;
  const backlog = overview?.backlogCount ?? 0;
  const total = solved + backlog;
  const solveRate = total > 0 ? Math.round((solved / total) * 100) : 0;

  const {
    categoryData,
    diffData,
    dailyData,
    weeklyChartData,
    cumulativeChartData,
    topicData,
    sourceData,
    companyData,
    diffByCatData,
    deepDiveDiffData,
    heatmapWeeks,
    heatmapSummary,
    solvedTrend,
  } = useMemo(() => {
    const categoryData = (categoryBreakdown ?? [])
      .filter((c) => c.count > 0)
      .map((c) => ({
        name: CATEGORY_LABEL[c.category as keyof typeof CATEGORY_LABEL] || c.category,
        short: categoryShort(c.category),
        count: c.count,
        key: c.category,
      }));

    const diffData = (difficultyBreakdown ?? []).map((d) => ({
      name: d.difficulty.charAt(0).toUpperCase() + d.difficulty.slice(1),
      count: d.count,
    }));

    const dailyData = (progressData ?? []).map((d) => ({
      date: new Date(d.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      solved: d.solved,
    }));

    const weeklyChartData = (weeklyData ?? []).map((w) => ({
      week: new Date(w.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      solved: w.solved,
    }));

    const cumulativeChartData = (cumulativeData ?? []).map((c) => ({
      date: new Date(c.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      total: c.total,
    }));

    const topicData = (topicBreakdown ?? [])
      .filter((t) => t.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
      .map((t) => ({ name: t.topic, count: t.count }));

    const sourceData = (sourceBreakdown ?? [])
      .filter((s) => s.count > 0)
      .sort((a, b) => b.count - a.count)
      .map((s) => ({ name: SOURCE_LABEL[s.source] || s.source, count: s.count, key: s.source }));

    const companyData = (companyBreakdown ?? [])
      .filter((c) => c.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
      .map((c) => ({ name: c.companyTag, count: c.count }));

    const diffByCatData = (diffByCategory ?? [])
      .filter((d) => d.total > 0)
      .map((d) => ({ name: categoryShort(d.category), Easy: d.easy, Medium: d.medium, Hard: d.hard }));

    let deepDiveDiffData = diffData;
    if (activityCategory) {
      const catEntry = (diffByCategory ?? []).find((d) => d.category === activityCategory);
      deepDiveDiffData = catEntry
        ? [
            { name: "Easy", count: catEntry.easy },
            { name: "Medium", count: catEntry.medium },
            { name: "Hard", count: catEntry.hard },
          ]
        : [
            { name: "Easy", count: 0 },
            { name: "Medium", count: 0 },
            { name: "Hard", count: 0 },
          ];
    }

    const heatmapWeeks = buildHeatmapWeeks(heatmapData ?? {});
    const heatmapSummary = buildHeatmapSummary(heatmapWeeks);

    const progressDays = progressData ?? [];
    const last7 = progressDays.slice(-7);
    const prev7 = progressDays.slice(-14, -7);
    const solvedTrend = last7.reduce((a, d) => a + d.solved, 0) - prev7.reduce((a, d) => a + d.solved, 0);

    return {
      categoryData,
      diffData,
      dailyData,
      weeklyChartData,
      cumulativeChartData,
      topicData,
      sourceData,
      companyData,
      diffByCatData,
      deepDiveDiffData,
      heatmapWeeks,
      heatmapSummary,
      solvedTrend,
    };
  }, [
    categoryBreakdown,
    difficultyBreakdown,
    progressData,
    weeklyData,
    cumulativeData,
    topicBreakdown,
    sourceBreakdown,
    companyBreakdown,
    diffByCategory,
    activityCategory,
    heatmapData,
  ]);

  return (
    <Layout>
      <StaggerSection index={0}>
        <PageHeader
          icon={BarChart3}
          iconColor="bg-stat-purple/15 text-stat-purple"
          title="Stats & Insights"
          subtitle="Track your interview prep progress"
        />
      </StaggerSection>

      {isLoading ? (
        <>
          <DashboardStatsSkeleton />
          <Skeleton className="h-12 w-full rounded-2xl mb-8" />
          <ChartSkeleton />
        </>
      ) : (
        <>
          <StaggerSection index={1}>
            <div className="mb-3 grid grid-cols-3 gap-3">
              <StatCard
                label="Solved"
                value={solved || "—"}
                icon={CheckCircle}
                color="bg-stat-green/10 text-stat-green"
                trend={solvedTrend !== 0 ? solvedTrend : undefined}
              />
              <StatCard label="Backlog" value={backlog || "—"} icon={ListTodo} color="bg-stat-purple/10 text-stat-purple" />
              <StatCard label="Solve Rate" value={total > 0 ? `${solveRate}%` : "—"} icon={Percent} color="bg-stat-sky/10 text-stat-sky" />
            </div>
          </StaggerSection>

          {streaks && (
            <StaggerSection index={2}>
              <Streaks data={streaks} />
            </StaggerSection>
          )}

          <StaggerSection index={3}>
            <SectionHeader title="Activity" />
          </StaggerSection>

          <StaggerSection index={4}>
            <div className="glass-card mb-6 rounded-2xl p-4 md:p-5">
            <div className="mb-4 flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <h3 className="font-display text-sm font-semibold shrink-0">Activity Heatmap</h3>
              {Object.keys(heatmapData ?? {}).length > 0 && (
                <HeatmapSummaryLine summary={heatmapSummary} className="sm:text-right" />
              )}
            </div>
            {Object.keys(heatmapData ?? {}).length > 0 ? (
              <Heatmap weeks={heatmapWeeks} />
            ) : (
              <div className="py-8 text-center">
                <p className="text-sm text-muted-foreground">Solve some questions and your heatmap will appear here</p>
              </div>
            )}

          </div>
          </StaggerSection>

          <StaggerSection index={5}>
            <SectionHeader title="Progress" />
          </StaggerSection>
          <StaggerSection index={6}>
          <MountWhenVisible fallback={<ChartSkeleton />}>
          <Suspense fallback={<ChartSkeleton />}>
            <ActivityCharts dailyData={dailyData} weeklyData={weeklyChartData} cumulativeData={cumulativeChartData} />
          </Suspense>
          </MountWhenVisible>
          </StaggerSection>

          <StaggerSection index={7}>
            <SectionHeader title="Breakdowns" />
          </StaggerSection>
          <StaggerSection index={8}>
          <MountWhenVisible fallback={<ChartSkeleton />}>
          <Suspense fallback={<ChartSkeleton />}>
            <BreakdownCharts
              categoryData={categoryData}
              diffData={diffData}
              diffByCatData={diffByCatData}
              topicData={topicData}
              sourceData={sourceData}
              companyData={companyData}
            />
          </Suspense>
          </MountWhenVisible>
          </StaggerSection>

          <StaggerSection index={9}>
            <SectionHeader title="Deep Dive" />
          </StaggerSection>
          <StaggerSection index={10}>
          <div className="sticky top-0 z-20 -mx-1 mb-4 border-b border-border/40 bg-background/60 px-1 py-2.5 backdrop-blur-md">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setActivityCategory(undefined)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  !activityCategory
                    ? "bg-primary text-primary-foreground shadow-sm shadow-primary/25"
                    : "bg-muted/80 text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                All
              </button>
              {PREP_CATEGORIES.map((c) => (
                <button
                  key={c.value}
                  onClick={() => setActivityCategory(activityCategory === c.value ? undefined : c.value)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    activityCategory === c.value
                      ? "bg-primary text-primary-foreground shadow-sm shadow-primary/25"
                      : "bg-muted/80 text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
          </StaggerSection>
          <StaggerSection index={11}>
          <MountWhenVisible fallback={<ChartSkeleton />}>
          <Suspense fallback={<ChartSkeleton />}>
            <DetailCharts
              dailyByCategoryData={dailyByCategory}
              diffData={deepDiveDiffData}
              weeklyProgressData={weeklyProgress}
            />
          </Suspense>
          </MountWhenVisible>
          </StaggerSection>

          <StaggerSection index={12}>
          <Suspense fallback={
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          }>
            {insights && <InsightsSection insights={insights} />}
          </Suspense>
          </StaggerSection>
        </>
      )}
    </Layout>
  );
};

export default StatsPage;
