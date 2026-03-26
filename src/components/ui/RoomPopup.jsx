'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMuseumStore } from '@/store/useMuseumStore';
import { useProgress } from '@react-three/drei';

export default function RoomPopup() {
  const activeRoomIndex = useMuseumStore((state) => state.activeRoomIndex);
  const isRoomLoading = useMuseumStore((state) => state.isRoomLoading);
  const { active: isSceneLoading } = useProgress();
  
  const [isVisible, setIsVisible] = useState(false);
  const [lastShownRoom, setLastShownRoom] = useState(null);

  // Hệ thống đang tải màn nếu R3F đang load texture HOẶC nếu React đang xử lý chuyển đổi phòng (chưa render xong)
  const isCurrentlyLoading = isRoomLoading || isSceneLoading;

  const roomData = [
    { title: "Gian 1: Kháng chiến & Thống nhất", years: "(1930 - 1976)", subtitle: "Đại hội I và II" },
    { title: "Gian 2: Thời kỳ Đổi mới & Hội nhập", years: "(1982 – 2006)", subtitle: "Đại hội V, VI, VII, VIII, IX, X" },
    { title: "Gian 3: Công nghiệp hóa & Kỷ nguyên vươn mình", years: "(2011 – 2026)", subtitle: "Đại hội XI, XII, XIII, XIV" }
  ];

  const currentRoom = roomData[activeRoomIndex];

  useEffect(() => {
    // Nếu cảnh quan đang trong trạng thái tải TRÊN TOÀN HỆ THỐNG, ẩn popup và đợi
    if (isCurrentlyLoading) {
      setIsVisible(false);
      return;
    }

    // Khi load HOÀN TẤT xong toàn bộ, lúc này Canvas đã hết màu đen
    if (!isCurrentlyLoading && activeRoomIndex !== lastShownRoom) {
      setIsVisible(true);
      
      const timer = setTimeout(() => {
        setIsVisible(false);
        setLastShownRoom(activeRoomIndex); // Đánh dấu phòng đã show thành công
      }, 5000);

      return () => clearTimeout(timer); // Xoá timer nếu có event ngắt ngang
    }
  }, [activeRoomIndex, isCurrentlyLoading, lastShownRoom]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: "-50%" }}
          animate={{ opacity: 1, scale: 1, y: "-50%" }}
          exit={{ opacity: 0, scale: 1.1, y: "-50%", transition: { duration: 0.8 } }}
          className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[60] pointer-events-none w-full max-w-[600px] px-4"
        >
          <div className="bg-[#1a0f0a]/90 backdrop-blur-xl border border-[#F4D03F]/50 p-8 shadow-[0_0_50px_rgba(0,0,0,0.8)] text-center rounded-2xl relative overflow-hidden" 
               style={{ fontFamily: "'Montserrat', sans-serif" }}>
            
            {/* Trang trí phía trên */}
            <div className="text-[#F4D03F] text-xs font-bold tracking-[0.3em] uppercase mb-4 opacity-70">
              Chào mừng bạn đến với
            </div>

            <h2 className="text-[#F4D03F] text-2xl md:text-3xl font-extrabold mb-1 leading-tight">
              {currentRoom.title}
            </h2>
            <div className="text-[#F4D03F] text-xl font-medium mb-4 opacity-90 italic">
              {currentRoom.years}
            </div>

            <div className="h-[2px] bg-gradient-to-r from-transparent via-[#F4D03F] to-transparent w-full mb-6 opacity-30" />
            
            <p className="text-[#FFFDF5] text-lg font-serif tracking-wide italic opacity-80">
              Trưng bày: <span className="font-bold border-b border-[#F4D03F]/40">{currentRoom.subtitle}</span>
            </p>
            
            {/* Hiệu ứng Progress Bar ở đáy */}
            <motion.div 
              initial={{ width: "100%" }}
              animate={{ width: "0%" }}
              transition={{ duration: 5, ease: "linear" }}
              className="absolute bottom-0 left-0 h-[3px] bg-gradient-to-r from-[#8A1515] via-[#F4D03F] to-[#8A1515]"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
