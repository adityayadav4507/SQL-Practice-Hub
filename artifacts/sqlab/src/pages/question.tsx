import { useState, useEffect } from "react";
import { useParams, Link, useLocation } from "wouter";
import { 
  useGetQuestion, 
  useRunQuery, 
  useSubmitQuery,
  getGetQuestionQueryKey,
  getListQuestionsQueryKey,
  getGetStatsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Navbar } from "@/components/layout/navbar";
import { CodeEditor } from "@/components/ui/code-editor";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Play, Send, ChevronLeft, AlertCircle, CheckCircle2, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

function ResultTable({ columns, rows, className }: { columns: string[], rows: string[][], className?: string }) {
  if (!columns || columns.length === 0) return null;
  
  return (
    <div className={cn("rounded-md border border-border overflow-auto max-h-[300px]", className)}>
      <Table>
        <TableHeader className="bg-muted/50 sticky top-0">
          <TableRow>
            {columns.map((col, i) => (
              <TableHead key={i} className="font-mono text-xs whitespace-nowrap">{col}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="text-center text-muted-foreground text-xs py-4">
                No rows returned
              </TableCell>
            </TableRow>
          ) : (
            rows.slice(0, 100).map((row, i) => (
              <TableRow key={i}>
                {row.map((cell, j) => (
                  <TableCell key={j} className="font-mono text-xs py-2 whitespace-nowrap">{cell}</TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      {rows.length > 100 && (
        <div className="text-center text-xs text-muted-foreground p-2 border-t bg-muted/20">
          Showing 100 of {rows.length} rows
        </div>
      )}
    </div>
  );
}

export default function QuestionPage() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  
  const questionId = parseInt(id || "0", 10);
  
  const { data: question, isLoading, error } = useGetQuestion(questionId, { 
    query: { 
      enabled: !!questionId, 
      queryKey: getGetQuestionQueryKey(questionId) 
    } 
  });
  
  const runMutation = useRunQuery();
  const submitMutation = useSubmitQuery();

  const [sql, setSql] = useState("");
  const [activeTab, setActiveTab] = useState<"result" | "expected">("result");
  const [runResult, setRunResult] = useState<any>(null);
  const [submitResult, setSubmitResult] = useState<any>(null);

  const handleRun = () => {
    if (!sql.trim()) return;
    
    setSubmitResult(null);
    setActiveTab("result");
    
    runMutation.mutate(
      { id: questionId, data: { sql } },
      {
        onSuccess: (data) => {
          setRunResult(data);
        }
      }
    );
  };

  const handleSubmit = () => {
    if (!sql.trim()) return;
    
    setRunResult(null);
    setActiveTab("result");
    
    submitMutation.mutate(
      { id: questionId, data: { sql } },
      {
        onSuccess: (data) => {
          setSubmitResult(data);
          if (data.correct) {
            queryClient.invalidateQueries({ queryKey: getListQuestionsQueryKey() });
            queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
            queryClient.invalidateQueries({ queryKey: getGetQuestionQueryKey(questionId) });
          }
        }
      }
    );
  };

  if (error) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-bold mb-2">Question not found or access denied</h2>
            <Button onClick={() => setLocation("/")} variant="outline">Back to Questions</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      <Navbar />
      
      <div className="bg-card border-b border-border/50 py-2 px-4 flex items-center gap-4 text-sm">
        <Link href="/" className="text-muted-foreground hover:text-foreground flex items-center transition-colors">
          <ChevronLeft className="w-4 h-4 mr-1" />
          List
        </Link>
        
        {isLoading ? (
          <Skeleton className="h-5 w-48" />
        ) : question ? (
          <>
            <div className="w-px h-4 bg-border"></div>
            <span className="font-mono text-muted-foreground">{question.orderNum}.</span>
            <span className="font-medium">{question.title}</span>
            <Badge 
              variant="outline" 
              className={cn("ml-2 font-normal", 
                question.difficulty === 'easy' && "text-emerald-400 border-emerald-400/20 bg-emerald-400/10",
                question.difficulty === 'medium' && "text-amber-400 border-amber-400/20 bg-amber-400/10",
                question.difficulty === 'hard' && "text-red-400 border-red-400/20 bg-red-400/10"
              )}
            >
              {question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1)}
            </Badge>
            {question.status === 'solved' && (
              <Badge variant="outline" className="text-emerald-500 border-emerald-500/20 bg-emerald-500/10 ml-auto">
                <CheckCircle2 className="w-3 h-3 mr-1" /> Solved
              </Badge>
            )}
          </>
        ) : null}
      </div>

      <div className="flex-1 overflow-hidden">
        <ResizablePanelGroup direction="horizontal">
          <ResizablePanel defaultSize={40} minSize={30}>
            <div className="h-full overflow-y-auto p-6 scrollbar-thin">
              {isLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-8 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                  <div className="pt-8 space-y-2">
                    <Skeleton className="h-6 w-32" />
                    <Skeleton className="h-32 w-full" />
                  </div>
                </div>
              ) : question ? (
                <div className="space-y-8 pb-10">
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <div dangerouslySetClassName={{ __html: question.description || question.description.replace(/\n/g, '<br/>') }}>
                      {/* Very simple text rendering since it might be plain text */}
                      {question.description.split('\n').map((line, i) => (
                        <p key={i} className="mb-2">{line}</p>
                      ))}
                    </div>
                  </div>

                  {question.tables && question.tables.length > 0 && (
                    <div className="space-y-6">
                      <h3 className="text-lg font-medium text-foreground">Schema</h3>
                      {question.tables.map((table, idx) => (
                        <div key={idx} className="space-y-3">
                          <div className="font-mono text-sm font-semibold text-primary">
                            Table: <span className="text-emerald-400">{table.tableName}</span>
                          </div>
                          <div className="rounded-md border border-border overflow-hidden">
                            <Table>
                              <TableHeader className="bg-muted/30">
                                <TableRow>
                                  <TableHead className="w-[50%] h-8 text-xs font-mono">Column Name</TableHead>
                                  <TableHead className="w-[50%] h-8 text-xs font-mono">Type</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {table.columns.map((col, colIdx) => (
                                  <TableRow key={colIdx}>
                                    <TableCell className="py-2 text-xs font-mono">{col.name}</TableCell>
                                    <TableCell className="py-2 text-xs font-mono text-muted-foreground">{col.type}</TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </div>
                          
                          {table.rows && table.rows.length > 0 && (
                            <div className="mt-4">
                              <div className="text-xs text-muted-foreground mb-2 font-medium">Sample Data:</div>
                              <ResultTable columns={table.columns.map(c => c.name)} rows={table.rows} />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          </ResizablePanel>
          
          <ResizableHandle withHandle />
          
          <ResizablePanel defaultSize={60}>
            <ResizablePanelGroup direction="vertical">
              <ResizablePanel defaultSize={60} minSize={20}>
                <div className="h-full flex flex-col bg-card/30">
                  <div className="flex-1 p-4 relative">
                    <CodeEditor 
                      value={sql} 
                      onChange={setSql} 
                      placeholder="-- Write your SQL query here&#10;SELECT * FROM..."
                      className="h-full border-border/40 focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/20 transition-all"
                    />
                  </div>
                  <div className="border-t border-border/50 p-3 bg-card flex justify-between items-center">
                    <div className="text-xs text-muted-foreground flex items-center gap-2">
                      {question && typeof question.attempts !== 'undefined' && (
                        <span>Attempts: {question.attempts}</span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="secondary" 
                        size="sm" 
                        onClick={handleRun}
                        disabled={runMutation.isPending || submitMutation.isPending}
                      >
                        {runMutation.isPending ? <div className="w-4 h-4 mr-2 border-2 border-current border-t-transparent rounded-full animate-spin" /> : <Play className="w-4 h-4 mr-2" />}
                        Run
                      </Button>
                      <Button 
                        variant="default" 
                        size="sm"
                        onClick={handleSubmit}
                        disabled={runMutation.isPending || submitMutation.isPending}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        {submitMutation.isPending ? <div className="w-4 h-4 mr-2 border-2 border-current border-t-transparent rounded-full animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                        Submit
                      </Button>
                    </div>
                  </div>
                </div>
              </ResizablePanel>
              
              <ResizableHandle withHandle />
              
              <ResizablePanel defaultSize={40} minSize={20}>
                <div className="h-full bg-card/50 flex flex-col border-t border-border/50">
                  <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="h-full flex flex-col">
                    <div className="border-b border-border/50 px-4 py-2 flex items-center justify-between">
                      <TabsList className="h-8 bg-transparent p-0">
                        <TabsTrigger 
                          value="result" 
                          className="data-[state=active]:bg-muted data-[state=active]:shadow-none h-8 px-4 text-xs rounded-md"
                        >
                          Output
                        </TabsTrigger>
                        {submitResult && !submitResult.correct && submitResult.expectedResult && (
                          <TabsTrigger 
                            value="expected" 
                            className="data-[state=active]:bg-muted data-[state=active]:shadow-none h-8 px-4 text-xs rounded-md"
                          >
                            Expected Output
                          </TabsTrigger>
                        )}
                      </TabsList>
                      
                      {submitResult && (
                        <div className={cn("text-xs font-medium px-3 py-1 rounded-full flex items-center", 
                          submitResult.correct ? "bg-emerald-500/20 text-emerald-500" : "bg-red-500/20 text-red-500"
                        )}>
                          {submitResult.correct ? (
                            <><CheckCircle2 className="w-3.5 h-3.5 mr-1.5" /> Accepted</>
                          ) : (
                            <><AlertCircle className="w-3.5 h-3.5 mr-1.5" /> Wrong Answer</>
                          )}
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1 overflow-auto p-4">
                      <TabsContent value="result" className="h-full m-0 mt-0 data-[state=inactive]:hidden block">
                        {!runResult && !submitResult ? (
                          <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                            Run a query to see results
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {/* Run Error */}
                            {runResult?.error && (
                              <div className="bg-red-500/10 border border-red-500/20 rounded-md p-4 text-red-400 font-mono text-sm whitespace-pre-wrap">
                                {runResult.error}
                              </div>
                            )}
                            
                            {/* Submit Error */}
                            {submitResult?.userResult?.error && (
                              <div className="bg-red-500/10 border border-red-500/20 rounded-md p-4 text-red-400 font-mono text-sm whitespace-pre-wrap">
                                {submitResult.userResult.error}
                              </div>
                            )}
                            
                            {/* Message from submit */}
                            {submitResult?.message && !submitResult.correct && !submitResult?.userResult?.error && (
                              <div className="text-red-400 text-sm font-medium mb-2">{submitResult.message}</div>
                            )}
                            
                            {/* Correct message + next button */}
                            {submitResult?.correct && (
                              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-md p-6 text-center space-y-4">
                                <h3 className="text-emerald-400 font-medium text-lg">Correct!</h3>
                                <p className="text-muted-foreground text-sm">{submitResult.message}</p>
                                <Button 
                                  className="mt-4 bg-emerald-600 hover:bg-emerald-700 text-white"
                                  onClick={() => setLocation("/")}
                                >
                                  Next Question <ArrowRight className="w-4 h-4 ml-2" />
                                </Button>
                              </div>
                            )}

                            {/* Run Results Data */}
                            {runResult?.success && runResult.columns && runResult.rows && (
                              <ResultTable columns={runResult.columns} rows={runResult.rows} />
                            )}
                            
                            {/* Submit Results Data (if not error) */}
                            {submitResult?.userResult?.success && submitResult.userResult.columns && submitResult.userResult.rows && !submitResult.correct && (
                              <ResultTable columns={submitResult.userResult.columns} rows={submitResult.userResult.rows} />
                            )}
                          </div>
                        )}
                      </TabsContent>
                      
                      {submitResult && !submitResult.correct && submitResult.expectedResult && (
                        <TabsContent value="expected" className="h-full m-0 mt-0 data-[state=inactive]:hidden block">
                          {submitResult.expectedResult.error ? (
                            <div className="bg-red-500/10 border border-red-500/20 rounded-md p-4 text-red-400 font-mono text-sm whitespace-pre-wrap">
                              {submitResult.expectedResult.error}
                            </div>
                          ) : (
                            <ResultTable 
                              columns={submitResult.expectedResult.columns} 
                              rows={submitResult.expectedResult.rows} 
                            />
                          )}
                        </TabsContent>
                      )}
                    </div>
                  </Tabs>
                </div>
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  );
}
