'use client';

import { useMuseumStore } from '@/store/useMuseumStore';
import { motion, AnimatePresence } from 'framer-motion';
import congresses from '@/data/congresses.json';

export default function InfoModal() {
  const activeCongressId = useMuseumStore((state) => state.activeCongressId);
  const setActiveCongressId = useMuseumStore((state) => state.setActiveCongressId);

  const congress = congresses.find((c) => c.id === activeCongressId);

  // Hiện nay assets đã ở trong /public, nên dùng trực tiếp path tuyệt đối
  const getImageUrl = (asset) => asset || null;

  if (!congress) return null;

  // Helper component to render sections only if data exists
  const InfoSection = ({ title, content, isList = false }) => {
    if (!content || (Array.isArray(content) && content.length === 0)) return null;
    
    // Nếu là mảng nhưng chỉ có 1 phần tử, coi như là text thường
    const items = Array.isArray(content) ? content : [content];
    const shouldShowAsList = isList && items.length > 1;

    return (
      <div className="mb-6">
        <h3 className="flex items-center text-[#3E2723] font-bold uppercase text-xs tracking-wider mb-2">
          <span className="w-6 h-[1px] bg-[#8A1515] mr-2"></span> {title}
        </h3>
        {shouldShowAsList ? (
          <ul className="pl-12 list-disc space-y-2">
            {items.map((item, i) => (
              <li key={i} className="text-gray-700 leading-relaxed text-sm md:text-base">{item}</li>
            ))}
          </ul>
        ) : (
          <div className="pl-8 text-gray-700 leading-relaxed text-sm md:text-base">
            {items[0]}
          </div>
        )}
      </div>
    );
  };

  return (
    <AnimatePresence>
      {activeCongressId && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 sm:p-8"
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className="bg-[#FFFDF5] border-t-4 border-[#8A1515] max-w-5xl w-full max-h-[90vh] overflow-hidden shadow-2xl relative flex flex-col md:flex-row rounded-lg"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            {/* Nút đóng */}
            <button
              onClick={() => setActiveCongressId(null)}
              className="absolute top-4 right-4 z-10 p-2 bg-white/80 hover:bg-red-600 hover:text-white rounded-full transition-all shadow-md"
              aria-label="Đóng"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>

            {/* Bên trái: Ảnh bức tranh */}
            <div className="w-full md:w-1/2 bg-[#2d1a11] flex items-center justify-center p-4">
              <img
                src={getImageUrl(congress.artifacts[0]?.imageAsset)}
                alt={congress.name}
                className="max-w-full max-h-full object-contain shadow-2xl border-4 border-[#3E2723]"
              />
            </div>

            {/* Bên phải: Thông tin chi tiết */}
            <div className="w-full md:w-1/2 p-6 md:p-10 overflow-y-auto bg-white/50 scrollbar-thin scrollbar-thumb-[#8A1515]">
              <div className="mb-6">
                {congress.organization && (
                  <span className="inline-block px-3 py-1 bg-[#8A1515] text-white text-xs font-bold uppercase tracking-widest mb-2 rounded">
                    {congress.organization}
                  </span>
                )}
                <h2 className="text-2xl md:text-3xl font-extrabold text-[#8A1515] leading-tight mb-2" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                  {congress.name}
                </h2>
                <p className="text-[#8A1515] font-semibold italic text-lg">{congress.year ? `Năm ${congress.year}` : `Phòng ${activeCongressId.split('-')[1]}`}</p>
              </div>

              <div className="text-gray-800">
                <InfoSection title="Bối cảnh lịch sử" content={congress.context} />
                
                {/* Các trường đặc thù từ dữ liệu JSON */}
                <InfoSection title="Khẩu hiệu hành động" content={congress.slogan} />
                <InfoSection title="Trọng tâm công tác" content={congress.focus} />
                <InfoSection title="Định hướng kinh tế" content={congress.economy} />
                <InfoSection title="Dấu ấn đổi mới" content={congress.innovationMark} />
                <InfoSection title="Nhiệm vụ chiến lược" content={congress.strategicTasks} />
                <InfoSection title="Kế hoạch 5 năm" content={congress.fiveYearPlan} />
                <InfoSection title="Dấu ấn lịch sử" content={congress.historicalMark} />
                <InfoSection title="Mục tiêu trọng tâm" content={congress.goals || congress.importantGoals} />
                <InfoSection title="Chủ đề chính" content={congress.centralTheme || congress.theme} />
                <InfoSection title="Văn kiện quan trọng" content={congress.historicalDocument} />
                <InfoSection title="Tư tưởng & Kim chỉ nam" content={congress.ideology} />
                <InfoSection title="Quan hệ đối ngoại" content={congress.foreignRelations} />
                <InfoSection title="Tầm nhìn dài hạn" content={congress.longTermVision || congress.strategicVision} />

                {/* Quyết sách quan trọng */}
                <InfoSection title="Quyết sách quan trọng" content={congress.decisions || congress.breakthroughDecisions || congress.strategicGoals} isList={true} />

                <InfoSection title="Ý nghĩa lịch sử" content={congress.significance} />
                
                {congress.personnel && (
                  <div className="mb-6">
                    <h3 className="flex items-center text-[#3E2723] font-bold uppercase text-xs tracking-wider mb-2">
                      <span className="w-6 h-[1px] bg-[#8A1515] mr-2"></span> Nhân sự lãnh đạo
                    </h3>
                    <p className="pl-8 text-gray-700 leading-relaxed text-sm md:text-base italic">
                      {congress.personnel}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
