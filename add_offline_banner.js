import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf8');

const offlineBanner = `
      {/* Offline Mode Banner */}
      <AnimatePresence>
        {isOffline && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-0 left-0 right-0 z-50 bg-amber-500/90 backdrop-blur-md text-white text-xs font-bold uppercase tracking-wider py-2 text-center shadow-lg flex items-center justify-center gap-2"
          >
            <CloudOff className="w-4 h-4" />
            Offline Mode Active
          </motion.div>
        )}
      </AnimatePresence>
`;

content = content.replace(
  "{/* Dynamic SEO Metadata using react-helmet-async */}",
  offlineBanner + "\n      {/* Dynamic SEO Metadata using react-helmet-async */}"
);

// We also need to import CloudOff icon
if (!content.includes('CloudOff')) {
  content = content.replace(
    "import { ",
    "import { CloudOff, "
  );
}

fs.writeFileSync('src/App.tsx', content);
console.log("Added offline banner");
