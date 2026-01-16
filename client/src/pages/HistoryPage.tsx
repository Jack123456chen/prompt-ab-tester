import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Trash2, Download, Eye, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Streamdown } from "streamdown";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale";

export default function HistoryPage() {
  const [selectedTest, setSelectedTest] = useState<number | null>(null);
  const [exportFormat, setExportFormat] = useState<"json" | "pdf">("json");

  const historyQuery = trpc.tests.getHistory.useQuery();
  const deleteTestMutation = trpc.tests.deleteTest.useMutation();
  const exportJsonQuery = trpc.tests.exportAsJson.useQuery(
    { testIds: selectedTest ? [selectedTest] : undefined },
    { enabled: false }
  );
  const exportPdfQuery = trpc.tests.exportAsPdf.useQuery(
    { testIds: selectedTest ? [selectedTest] : undefined },
    { enabled: false }
  );

  const selectedRecord = historyQuery.data?.find((r) => r.id === selectedTest);

  const handleDelete = async (id: number) => {
    if (!confirm("确定要删除这条记录吗？")) return;
    try {
      await deleteTestMutation.mutateAsync({ id });
      historyQuery.refetch();
      toast.success("记录已删除");
    } catch (error) {
      toast.error("删除失败");
    }
  };

  const handleExport = async () => {
    try {
      if (exportFormat === "json") {
        const result = await exportJsonQuery.refetch();
        if (result.data?.content) {
          const blob = new Blob([result.data.content], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = result.data.filename;
          a.click();
          URL.revokeObjectURL(url);
          toast.success("导出成功");
        }
      } else {
        const result = await exportPdfQuery.refetch();
        if (result.data?.buffer) {
          const bufferData = result.data.buffer as any;
          const blob = new Blob([bufferData], { type: "application/pdf" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = result.data.filename;
          a.click();
          URL.revokeObjectURL(url);
          toast.success("导出成功");
        }
      }
    } catch (error) {
      toast.error("导出失败");
    }
  };

  if (historyQuery.isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 py-8 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const records = historyQuery.data || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 py-8">
      <div className="container max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">测试历史</h1>
          <p className="text-slate-600">查看和管理您的所有 A/B 测试记录</p>
        </div>

        {/* Records List */}
        {records.length === 0 ? (
          <Card className="border-slate-200 text-center py-12">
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
            <p className="text-slate-600">暂无测试记录</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {records.map((record) => (
              <Card key={record.id} className="border-slate-200 hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-900 mb-1">
                        {record.testName || "未命名测试"}
                      </h3>
                      <p className="text-sm text-slate-600 mb-3">
                        {formatDistanceToNow(new Date(record.createdAt), {
                          addSuffix: true,
                          locale: zhCN,
                        })}
                      </p>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-slate-500 mb-1">提示词 A</p>
                          <p className="text-slate-700 line-clamp-2">{record.promptA}</p>
                        </div>
                        <div>
                          <p className="text-slate-500 mb-1">提示词 B</p>
                          <p className="text-slate-700 line-clamp-2">{record.promptB}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedTest(record.id)}
                        className="border-slate-200"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(record.id)}
                        className="border-slate-200 text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Detail Dialog */}
      <Dialog open={selectedTest !== null} onOpenChange={(open) => !open && setSelectedTest(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedRecord?.testName || "测试详情"}</DialogTitle>
            <DialogDescription>
              {selectedRecord &&
                formatDistanceToNow(new Date(selectedRecord.createdAt), {
                  addSuffix: true,
                  locale: zhCN,
                })}
            </DialogDescription>
          </DialogHeader>

          {selectedRecord && (
            <div className="space-y-6">
              {/* Prompts */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold text-slate-900 mb-2">提示词 A</h4>
                  <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-lg">
                    {selectedRecord.promptA}
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900 mb-2">提示词 B</h4>
                  <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-lg">
                    {selectedRecord.promptB}
                  </p>
                </div>
              </div>

              {/* Results */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold text-slate-900 mb-2">结果 A</h4>
                  <div className="prose prose-sm max-w-none text-slate-700 bg-slate-50 rounded-lg p-3 max-h-48 overflow-y-auto">
                    <Streamdown>{selectedRecord.resultA}</Streamdown>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900 mb-2">结果 B</h4>
                  <div className="prose prose-sm max-w-none text-slate-700 bg-slate-50 rounded-lg p-3 max-h-48 overflow-y-auto">
                    <Streamdown>{selectedRecord.resultB}</Streamdown>
                  </div>
                </div>
              </div>

              {/* Export */}
              <div className="flex gap-2">
                <select
                  value={exportFormat}
                  onChange={(e) => setExportFormat(e.target.value as "json" | "pdf")}
                  className="px-3 py-2 border border-slate-200 rounded-lg text-sm"
                >
                  <option value="json">JSON</option>
                  <option value="pdf">PDF</option>
                </select>
                <Button
                  onClick={handleExport}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <Download className="h-4 w-4 mr-2" />
                  导出
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
