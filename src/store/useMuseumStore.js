import { create } from 'zustand';

export const useMuseumStore = create((set) => ({
  activeCongressId: null,
  isWalking: false,
  interactionHint: null,
  activeRoomIndex: 0,
  isRoomLoading: false, 
  visitedRoomIndices: [0], // Gian 1 mặc định đã tải xong
  setActiveCongressId: (id) => set({ activeCongressId: id }),
  setIsWalking: (status) => set({ isWalking: status }),
  setInteractionHint: (hint) => set({ interactionHint: hint }),
  setActiveRoomIndex: (index) => set({ activeRoomIndex: index }),
  setIsRoomLoading: (status) => set({ isRoomLoading: status }),
  markRoomAsVisited: (index) => set((state) => ({ 
    visitedRoomIndices: state.visitedRoomIndices.includes(index) 
      ? state.visitedRoomIndices 
      : [...state.visitedRoomIndices, index] 
  })),
}));
