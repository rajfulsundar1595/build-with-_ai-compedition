import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Governance from "./pages/Governance";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import PlannerDashboard from "./pages/PlannerDashboard";
import SubmitRequest from "./pages/SubmitRequest";
import TrackRequest from "./pages/TrackRequest";
import EvidenceDashboard from "./pages/EvidenceDashboard";
import VoiceRequest from "./pages/VoiceRequest";
import DeploymentConfig from "./pages/DeploymentConfig";
import { Route, Switch } from "wouter";

function Router() { return <Switch><Route path="/" component={Home} /><Route path="/submit" component={SubmitRequest} /><Route path="/voice" component={VoiceRequest} /><Route path="/track" component={TrackRequest} /><Route path="/dashboard" component={PlannerDashboard} /><Route path="/evidence" component={EvidenceDashboard} /><Route path="/configuration" component={DeploymentConfig} /><Route path="/governance" component={Governance} /><Route path="/404" component={NotFound} /><Route component={NotFound} /></Switch>; }

export default function App() { return <ErrorBoundary><ThemeProvider defaultTheme="light"><TooltipProvider><Toaster /><Router /></TooltipProvider></ThemeProvider></ErrorBoundary>; }
