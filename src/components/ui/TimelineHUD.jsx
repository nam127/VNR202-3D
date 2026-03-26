'use client';

import { useMuseumStore } from '@/store/useMuseumStore';

export default function TimelineHUD() {
  const interactionHint = useMuseumStore((state) => state.interactionHint);
  const activeRoomIndex = useMuseumStore((state) => state.activeRoomIndex);
  const setActiveRoomIndex = useMuseumStore((state) => state.setActiveRoomIndex);
  const setIsRoomLoading = useMuseumStore((state) => state.setIsRoomLoading);

  const handleRoomClick = (index) => {
    if (activeRoomIndex === index) return;
    setIsRoomLoading(true); // Luôn hiện Loader để có hiệu ứng chuyển cảnh mượt mà
    setActiveRoomIndex(index);
  };

  const getStyle = (index) => 
    `cursor-pointer transition ${activeRoomIndex === index ? 'text-[#F4D03F] font-bold underline' : 'hover:text-[#F4D03F]'}`;

  return (
    <>
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40 bg-black/70 backdrop-blur-md px-6 py-2 border border-[#F4D03F] shadow-[0_0_15px_rgba(244,208,63,0.3)]">
        <div className="flex space-x-4 items-center overflow-x-auto text-white text-sm font-medium">
          <span className={getStyle(0)} onClick={() => handleRoomClick(0)}>Gian 1 (1935 - 1976)</span>
          <span className="text-gray-500">|</span>
          <span className={getStyle(1)} onClick={() => handleRoomClick(1)}>Gian 2 (1982 - 2006)</span>
          <span className="text-gray-500">|</span>
          <span className={getStyle(2)} onClick={() => handleRoomClick(2)}>Gian 3 (2011 - 2026)</span>
        </div>
      </div>
      
      {/* Interaction Hint (Center of Screen) */}
      {interactionHint && (
        <div className="fixed top-[55%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-white bg-black/50 px-4 py-2 rounded border border-white/20 animate-pulse pointer-events-none z-50">
          {interactionHint}
        </div>
      )}
      
      {/* Dot Crosshair */}
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-white rounded-full pointer-events-none z-50 mix-blend-difference" />
    </>
  );
}
