
import Nav from "./components/Nav";
import { SongLibraryProvider } from "./context/SongLibraryContext";
import { BackNavigationProvider } from "./context/BackNavigationContext";

export default function App() {
  return (
    <SongLibraryProvider>
      <BackNavigationProvider>
        <div className="min-h-screen bg-[f5f6f7] text-gray-900">
          <Nav />
        </div>
      </BackNavigationProvider>
    </SongLibraryProvider>
  );
}
