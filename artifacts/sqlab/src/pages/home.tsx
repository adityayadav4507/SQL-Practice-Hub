import { useState, useMemo } from "react";
import { Link } from "wouter";
import { useListQuestions, useGetStats, useResetProgress } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getListQuestionsQueryKey, getGetStatsQueryKey } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/navbar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Lock, CheckCircle2, Circle, Search, RotateCcw } from "lucide-react";

export default function Home() {
  const queryClient = useQueryClient();
  const { data: questions, isLoading: isLoadingQuestions } = useListQuestions();
  const { data: stats, isLoading: isLoadingStats } = useGetStats();
  const resetMutation = useResetProgress();

  const [search, setSearch] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("all");

  const filteredQuestions = useMemo(() => {
    if (!questions) return [];
    return questions.filter((q) => {
      const matchesSearch = q.title.toLowerCase().includes(search.toLowerCase()) || 
                           q.topic.toLowerCase().includes(search.toLowerCase());
      const matchesDifficulty = difficultyFilter === "all" || q.difficulty === difficultyFilter;
      return matchesSearch && matchesDifficulty;
    });
  }, [questions, search, difficultyFilter]);

  const handleReset = () => {
    if (confirm("Are you sure you want to reset all your progress? This cannot be undone.")) {
      resetMutation.mutate(undefined, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListQuestionsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
        }
      });
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="flex-1 container max-w-5xl mx-auto py-8 px-4">
        <div className="grid gap-6 md:grid-cols-4 mb-8">
          <Card className="md:col-span-4 bg-card/50 border-border/50">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl">Top SQL 50</CardTitle>
                  <CardDescription>Master the most important SQL concepts</CardDescription>
                </div>
                {stats && stats.solved > 0 && (
                  <Button variant="outline" size="sm" onClick={handleReset} disabled={resetMutation.isPending}>
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Reset Progress
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {isLoadingStats ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <div className="flex justify-between">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                </div>
              ) : stats ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{stats.solved} / {stats.total} Solved</span>
                    <span className="text-muted-foreground">{Math.round((stats.solved / stats.total) * 100)}%</span>
                  </div>
                  <Progress value={(stats.solved / stats.total) * 100} className="h-2" />
                  <div className="flex gap-4 pt-2 text-xs">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-emerald-500/80"></div>
                      <span className="text-muted-foreground">Easy: {stats.easySolved}/{stats.easyTotal}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-amber-500/80"></div>
                      <span className="text-muted-foreground">Med: {stats.mediumSolved}/{stats.mediumTotal}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-red-500/80"></div>
                      <span className="text-muted-foreground">Hard: {stats.hardSolved}/{stats.hardTotal}</span>
                    </div>
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <Tabs defaultValue="all" value={difficultyFilter} onValueChange={setDifficultyFilter} className="w-full sm:w-auto">
              <TabsList className="grid w-full grid-cols-4 sm:w-[400px]">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="easy" className="data-[state=active]:text-emerald-400">Easy</TabsTrigger>
                <TabsTrigger value="medium" className="data-[state=active]:text-amber-400">Medium</TabsTrigger>
                <TabsTrigger value="hard" className="data-[state=active]:text-red-400">Hard</TabsTrigger>
              </TabsList>
            </Tabs>
            
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search questions or topics..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="rounded-md border bg-card">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-12 text-center">Status</TableHead>
                  <TableHead className="w-16 text-center">#</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead className="w-32">Topic</TableHead>
                  <TableHead className="w-24 text-center">Difficulty</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoadingQuestions ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-5 w-5 rounded-full mx-auto" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-6 mx-auto" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-64" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-16 mx-auto rounded-full" /></TableCell>
                    </TableRow>
                  ))
                ) : filteredQuestions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                      No questions found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredQuestions.map((q) => {
                    const isLocked = q.status === "locked";
                    const isSolved = q.status === "solved";
                    
                    const DifficultyColor = {
                      easy: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
                      medium: "text-amber-400 bg-amber-400/10 border-amber-400/20",
                      hard: "text-red-400 bg-red-400/10 border-red-400/20"
                    }[q.difficulty];

                    return (
                      <TableRow 
                        key={q.id} 
                        className={isLocked ? "opacity-50 hover:bg-transparent" : "cursor-pointer"}
                      >
                        <TableCell className="text-center">
                          {isLocked ? (
                            <Lock className="w-4 h-4 mx-auto text-muted-foreground" />
                          ) : isSolved ? (
                            <CheckCircle2 className="w-4 h-4 mx-auto text-emerald-500" />
                          ) : (
                            <Circle className="w-4 h-4 mx-auto text-muted-foreground" />
                          )}
                        </TableCell>
                        <TableCell className="text-center font-mono text-muted-foreground">{q.orderNum}</TableCell>
                        <TableCell className="font-medium">
                          {isLocked ? (
                            <span>{q.title}</span>
                          ) : (
                            <Link href={`/question/${q.id}`} className="hover:underline">
                              {q.title}
                            </Link>
                          )}
                        </TableCell>
                        <TableCell>
                          <span className="text-xs text-muted-foreground">{q.topic}</span>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant="outline" className={`font-normal ${DifficultyColor}`}>
                            {q.difficulty.charAt(0).toUpperCase() + q.difficulty.slice(1)}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </main>
    </div>
  );
}
