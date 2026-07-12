//C:\projects\Collab\frontend\src\components\editor\OutputConsole.jsx
const OutputConsole = ({ output }) => {
  return (
    <div className="bg-black text-green-400 p-4 h-60 overflow-auto border-t border-gray-700">
      <pre className="whitespace-pre-wrap font-mono text-sm">
        {output || "Run code to see output..."}
      </pre>
    </div>
  );
};

export default OutputConsole;