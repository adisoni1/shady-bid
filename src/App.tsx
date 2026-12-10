import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Landing from "./pages/Landing";
import PartnerPage from "./pages/PartnerPage";
import ComingSoon from "./pages/ComingSoon";
import Admin from "./pages/Admin";
import Onboarding from "./pages/Onboarding";
import Deals from "./pages/Deals";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Landing />} />
        <Route path="onboarding" element={<Onboarding />} />
        <Route path="partners/:slug" element={<PartnerPage />} />
        <Route path="deals" element={<Deals />} />
        <Route
          path="auctions"
          element={<ComingSoon title="Live Auctions" blurb="Real-time, AI-assisted reverse auctions. Our model bids so you don't have to. Launching for beta cohort 1." />}
        />
        {/* Hidden: see who signed up (reads localStorage on this device) */}
        <Route path="admin" element={<Admin />} />
        <Route path="*" element={<ComingSoon title="404" blurb="Even our AI couldn't find this page. It's probably in stealth mode." />} />
      </Route>
    </Routes>
  );
}
