import { Layout } from "@/components/Layout";
import AssistantPage from "@/pages/AssistantPage";
import DeviceScanPage from "@/pages/DeviceScanPage";
import PricingPage from "@/pages/PricingPage";
import SpeedTestPage from "@/pages/SpeedTestPage";
import TweaksPage from "@/pages/TweaksPage";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";

const rootRoute = createRootRoute({
  component: () => (
    <Layout>
      <Outlet />
    </Layout>
  ),
});

const tweaksRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  validateSearch: (
    search: Record<string, unknown>,
  ): { q?: string; category?: string } => ({
    q: typeof search.q === "string" ? search.q : undefined,
    category: typeof search.category === "string" ? search.category : undefined,
  }),
  component: TweaksPage,
});

const speedTestRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/speed-test",
  component: SpeedTestPage,
});

const deviceScanRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/device-scan",
  component: DeviceScanPage,
});

const assistantRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/assistant",
  component: AssistantPage,
});

const pricingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/pricing",
  component: PricingPage,
});

const routeTree = rootRoute.addChildren([
  tweaksRoute,
  speedTestRoute,
  deviceScanRoute,
  assistantRoute,
  pricingRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
