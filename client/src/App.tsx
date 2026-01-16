import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, Link } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import TestPage from "./pages/TestPage";
import HistoryPage from "./pages/HistoryPage";
import { useAuth } from "./_core/hooks/useAuth";
import { getLoginUrl } from "./const";
import { Button } from "./components/ui/button";

function Router() {
  const { isAuthenticated } = useAuth();

  return (
    <Switch>
      <Route path={"\u002F"} component={Home} />
      {isAuthenticated && (
        <>
          <Route path={"\u002Ftest"} component={TestPage} />
          <Route path={"\u002Fhistory"} component={HistoryPage} />
        </>
      )}
      <Route path={"\u002F404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function Navigation() {
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <nav className="border-b border-slate-200 bg-white shadow-sm">
      <div className="container max-w-7xl flex items-center justify-between h-16">
        <Link href="\u002F" className="flex items-center gap-2">
          <h1 className="text-xl font-bold text-blue-600">Prompt A/B Tester</h1>
        </Link>
        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <>
              <Link href="\u002Ftest" className="text-slate-600 hover:text-slate-900 font-medium">
                新建测试
              </Link>
              <Link href="\u002Fhistory" className="text-slate-600 hover:text-slate-900 font-medium">
                历史记录
              </Link>
              <div className="flex items-center gap-2 pl-4 border-l border-slate-200">
                <span className="text-sm text-slate-600">{user?.name}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => logout()}
                  className="border-slate-200"
                >
                  退出
                </Button>
              </div>
            </>
          ) : (
            <Button
              asChild
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <a href={getLoginUrl()}>登录</a>
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Navigation />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
