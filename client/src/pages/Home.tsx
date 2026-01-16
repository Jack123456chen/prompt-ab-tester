import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Zap, BarChart3, Download, Upload } from "lucide-react";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container max-w-6xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6">
            优化您的 AI 提示词
          </h1>
          <p className="text-xl text-slate-600 mb-8 max-w-2xl mx-auto">
            通过 A/B 测试对比不同提示词的效果，找到最优的 AI 交互方式
          </p>
          {!isAuthenticated ? (
            <Button
              asChild
              size="lg"
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold h-12 px-8 rounded-lg shadow-lg hover:shadow-xl transition-all"
            >
              <a href={getLoginUrl()}>立即开始</a>
            </Button>
          ) : (
            <Button
              asChild
              size="lg"
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold h-12 px-8 rounded-lg shadow-lg hover:shadow-xl transition-all"
            >
              <Link href="/test">开始测试</Link>
            </Button>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4">
        <div className="container max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-slate-900 mb-12 text-center">核心功能</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Feature 1 */}
            <Card className="border-slate-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <Zap className="w-6 h-6 text-blue-600" />
                </div>
                <CardTitle className="text-slate-900">快速对比</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">输入两个提示词，立即看到 LLM 的对比输出结果</p>
              </CardContent>
            </Card>

            {/* Feature 2 */}
            <Card className="border-slate-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <BarChart3 className="w-6 h-6 text-green-600" />
                </div>
                <CardTitle className="text-slate-900">历史记录</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">保存所有测试记录，随时查看和对比历史数据</p>
              </CardContent>
            </Card>

            {/* Feature 3 */}
            <Card className="border-slate-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <Download className="w-6 h-6 text-purple-600" />
                </div>
                <CardTitle className="text-slate-900">导出报告</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">支持导出为 JSON 或 PDF 格式，方便分享和存档</p>
              </CardContent>
            </Card>

            {/* Feature 4 */}
            <Card className="border-slate-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                  <Upload className="w-6 h-6 text-orange-600" />
                </div>
                <CardTitle className="text-slate-900">批量测试</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">上传 CSV 文件进行批量 A/B 测试，生成汇总报告</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!isAuthenticated && (
        <section className="py-16 px-4 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="container max-w-6xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">准备好优化您的提示词了吗？</h2>
            <p className="text-lg text-slate-600 mb-8">免费开始使用 Prompt A/B Tester，立即提升您的 AI 交互效果</p>
            <Button
              asChild
              size="lg"
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold h-12 px-8 rounded-lg shadow-lg hover:shadow-xl transition-all"
            >
              <a href={getLoginUrl()}>免费开始</a>
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
