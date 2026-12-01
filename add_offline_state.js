import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf8');

const offlineState = `
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);
`;

content = content.replace(
  "// State for active theme",
  offlineState + "\n  // State for active theme"
);

fs.writeFileSync('src/App.tsx', content);
console.log("Added offline state");
