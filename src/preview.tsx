import { createRoot } from "react-dom/client";
import { usePathname } from "next/navigation";
import HomePage from "./app/page";
import LocalWardrobe from "./components/LocalWardrobe";
import LocalCheckin from "./components/LocalCheckin";
import BottomNav from "./components/ui/BottomNav";

function PreviewApp() {
  const path=usePathname();
  const page=path==="/wardrobe"? <LocalWardrobe />:path==="/checkin"? <LocalCheckin />:<HomePage />;
  return <>
    <main className="app-main">{page}</main>
    <BottomNav />
  </>;
}

createRoot(document.getElementById("root")!).render(<PreviewApp />);
