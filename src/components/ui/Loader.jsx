'use client';

import { useProgress } from '@react-three/drei';
import { useMuseumStore } from '@/store/useMuseumStore';

export default function Loader() {
  const { progress, active: dreiActive } = useProgress();
  const isRoomLoading = useMuseumStore((state) => state.isRoomLoading);
  
  // Hiển thị Loader nếu THREE đang render/tải, HOẶC nếu hệ thống đang chuyển phòng
  const active = dreiActive || isRoomLoading;
  
  if (!active) return null;
  
  const displayProgress = Math.round(progress);
  const loadingText = isRoomLoading && displayProgress === 100 ? "Đang dựng cảnh quan..." : `${displayProgress}% đang tải không gian...`;
  
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#1A1A1A] gap-4">
      <h1 className="text-3xl font-serif text-[#F4D03F]">Bảo tàng Lịch sử 3D</h1>
      <div className="w-64 h-2 bg-gray-800 rounded">
        <div 
          className="h-full bg-gradient-to-r from-red-600 to-[#F4D03F] transition-all duration-300"
          style={{ width: `${displayProgress}%` }}
        />
      </div>
      <p className="text-gray-400">{loadingText}</p>
    </div>
  );
}
