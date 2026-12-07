import { Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Home from "./pages/Home";
import Footer from "./components/Footer";
import PrayerTimes from "./pages/PrayerTimes";
import KeyDates from "./pages/KeyDates";
import Names from "./pages/99Names";
import Learn from "./pages/Learn";
import AboutUs from "./pages/AboutUs";
import Committee from "./pages/Committee";
import OtherEvents from "./pages/OtherEvents";
import Donate from "./pages/Donate";
import Install from "./components/Install";
import AdminDashboard from "./pages/AdminDashboard";
import { syncPushSubscription } from "./utils/pushNotifications";
import { useEffect } from "react";

function App() {
  useEffect(() => {
    syncPushSubscription().catch(console.error);
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Install />
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about-us" element={<AboutUs />} />
          <Route path="/committee-members" element={<Committee />} />
          <Route path="/other-events" element={<OtherEvents />} />
          <Route path="/prayer-timetable" element={<PrayerTimes />} />
          <Route path="/key-dates" element={<KeyDates />} />
          <Route path="/99-names" element={<Names />} />
          <Route path="/learn" element={<Learn />} />
          <Route path="/donate" element={<Donate />} />

          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
