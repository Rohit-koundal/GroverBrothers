export default function SizeChartModal({ open, onClose }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-xl bg-white p-5 shadow-2xl md:rounded-3xl md:p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black">Phone Buying Guide</h2>
          <button onClick={onClose} className="rounded-full bg-slate-100 px-4 py-2 text-sm font-black">Close</button>
        </div>
        <table className="mt-5 w-full text-left text-sm">
          <tbody className="[&>tr>td]:border-b [&>tr>td]:border-slate-100 [&>tr>td]:py-3">
            <tr><td className="font-black">64GB</td><td>Calls, chat and light apps</td></tr>
            <tr><td className="font-black">128GB</td><td>Best for most users</td></tr>
            <tr><td className="font-black">256GB+</td><td>Photos, games and 4K video</td></tr>
            <tr><td className="font-black">Superb</td><td>Like-new appearance</td></tr>
            <tr><td className="font-black">Good</td><td>Light signs of use</td></tr>
            <tr><td className="font-black">Fair</td><td>Visible signs of use, fully functional</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
