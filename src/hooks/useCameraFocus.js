import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { useMuseumStore } from '@/store/useMuseumStore';

export function useCameraFocus() {
  const { camera } = useThree();
  const activeCongressId = useMuseumStore((state) => state.activeCongressId);

  useEffect(() => {
    if (activeCongressId) {
      // TODO: Logic GSAP / Framer Motion animate camera focus vào hiện vật / tranh
      console.log("Focusing camera to:", activeCongressId);
    }
  }, [activeCongressId, camera]);
}
