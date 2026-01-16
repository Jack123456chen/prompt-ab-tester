import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Loader2, Copy, Check } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Streamdown } from "streamdown";
import { toast } from "sonner";

export default function TestPage() {
  const [promptA, setPromptA] = useState("");
  const [promptB, setPromptB] = useState("");
  const [testName, setTestName] = useState("");
  const [results, setResults] = useState<{ resultA: string; resultB: string } | null>(null);
  const [copiedA, setCopiedA] = useState(false);
  const [copiedB, setCopiedB] = useState(false);

  const runTestMutation = trpc.tests.runTest.useMutation();

  const handleRunTest = async () => {
    if (!promptA.trim() || !promptB.trim()) {
      toast.error("请输入两个提示词");
      return;
    }

    try {
      const result = await runTestMutation.mutateAsync({
        promptA,
        promptB,
        testName: testName || undefined,
      });
      setResults({
        resultA: typeof result.resultA === "string" ? result.resultA : JSON.stringify(result.resultA),
        resultB: typeof result.resultB === "string" ? result.resultB : JSON.stringify(result.resultB),
      });
      toast.success("测试完成！");
    } catch (error) {
      toast.error("测试失败，请重试");
    }
  };

  const copyToClipboard = (text: string, type: "A" | "B") => {
    navigator.clipboard.writeText(text);
    if (type === "A") {
      setCopiedA(true);
      setTimeout(() => setCopiedA(false), 2000);
    } else {
      setCopiedB(true);
      setTimeout(() => setCopiedB(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 py-8">
      <div className="container max-w-7xl">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Prompt A/B Tester</h1>
          <p className="text-lg text-slate-600">对比不同提示词的效果，优化您的 AI 提示词</p>
        </div>

        {/* Input Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Prompt A */}
          <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="text-slate-900">提示词 A</CardTitle>
              <CardDescription>输入第一个提示词</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="在这里输入提示词 A..."
                value={promptA}
                onChange={(e) => setPromptA(e.target.value)}
                className="min-h-32 resize-none border-slate-200"
              />
            </CardContent>
          </Card>

          {/* Prompt B */}
          <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="text-slate-900">提示词 B</CardTitle>
              <CardDescription>输入第二个提示词</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="在这里输入提示词 B..."
                value={promptB}
                onChange={(e) => setPromptB(e.target.value)}
                className="min-h-32 resize-none border-slate-200"
              />
            </CardContent>
          </Card>
        </div>

        {/* Test Name and Action */}
        <div className="mb-8 space-y-4">
          <Input
            placeholder="测试名称（可选）"
            value={testName}
            onChange={(e) => setTestName(e.target.value)}
            className="border-slate-200"
          />
          <Button
            onClick={handleRunTest}
            disabled={runTestMutation.isPending || !promptA.trim() || !promptB.trim()}
            className="w-full h-12 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all"
          >
            {runTestMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                执行测试中...
              </>
            ) : (
              "执行 A/B 测试"
            )}
          </Button>
        </div>

        {/* Results Section */}
        {results && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in fade-in duration-300">
            {/* Result A */}
            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <div>
                  <CardTitle className="text-slate-900">结果 A</CardTitle>
                  <CardDescription>提示词 A 的输出结果</CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(results.resultA, "A")}
                  className="text-slate-600 hover:text-slate-900"
                >
                  {copiedA ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm max-w-none text-slate-700 bg-slate-50 rounded-lg p-4 max-h-96 overflow-y-auto">
                  <Streamdown>{results.resultA}</Streamdown>
                </div>
              </CardContent>
            </Card>

            {/* Result B */}
            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <div>
                  <CardTitle className="text-slate-900">结果 B</CardTitle>
                  <CardDescription>提示词 B 的输出结果</CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(results.resultB, "B")}
                  className="text-slate-600 hover:text-slate-900"
                >
                  {copiedB ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm max-w-none text-slate-700 bg-slate-50 rounded-lg p-4 max-h-96 overflow-y-auto">
                  <Streamdown>{results.resultB}</Streamdown>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Empty State */}
        {!results && (
          <div className="text-center py-16">
            <div className="inline-block p-8 bg-slate-100 rounded-full mb-4">
              <svg
                className="w-12 h-12 text-slate-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <p className="text-slate-600">输入两个提示词并点击"执行 A/B 测试"来查看结果</p>
          </div>
        )}
      </div>
    </div>
  );
}
