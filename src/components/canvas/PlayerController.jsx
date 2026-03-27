import { useState, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useMuseumStore } from '@/store/useMuseumStore';
import congresses from '@/data/congresses.json';

export default function PlayerController({ controlsRef }) {
  const [keys, setKeys] = useState({ w: false, a: false, s: false, d: false });

  const activeRoomIndex = useMuseumStore((state) => state.activeRoomIndex);

  const roomLimits = useMemo(() => {
    // Tự động tính toán số lượng tranh trong mỗi phòng dựa vào JSON như GalleryRoom (Đồng bộ số liệu)
    const roomDataDict = [
      { data: congresses.slice(0, 4) },  // Gian 1 mới (I -> IV)
      { data: congresses.slice(4, 10) }, // Gian 2 mới (V -> X) 
      { data: congresses.slice(10, 14) } // Gian 3 mới (XI -> XIV)
    ];
    
    // Đảm bảo không bị văng lỗi nếu lỡ index phòng ngoài giới hạn
    const currentRoom = roomDataDict[activeRoomIndex] || roomDataDict[0];
    const itemCount = currentRoom.data.length;
    
    // Phải khớp với công thức Phân mảng (Section) roomLength trong GalleryRoom
    const zSpacing = 5.5;
    const halfPoint = Math.ceil(itemCount / 2);
    const roomLength = (Math.max(0, halfPoint - 1) * zSpacing) + 8.5;
    
    return {
      minX: -3.5,
      maxX: 3.5,
      minZ: -roomLength + 0.5,
      maxZ: -0.5
    };
  }, [activeRoomIndex]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase();
      if (['w', 'a', 's', 'd'].includes(key)) {
        setKeys((prev) => ({ ...prev, [key]: true }));
      }
    };
    const handleKeyUp = (e) => {
      const key = e.key.toLowerCase();
      if (['w', 'a', 's', 'd'].includes(key)) {
        setKeys((prev) => ({ ...prev, [key]: false }));
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  useFrame((_, delta) => {
    if (!controlsRef.current || !controlsRef.current.isLocked) return;

    const MOVEMENT_SPEED = 5.0; // m/s
    const distance = MOVEMENT_SPEED * delta;

    // moveForward moves along the camera's true forward vector (ignoring Y pitch)
    // moveRight moves along the true right vector
    if (keys.w) controlsRef.current.moveForward(distance);
    if (keys.s) controlsRef.current.moveForward(-distance);
    if (keys.a) controlsRef.current.moveRight(-distance);
    if (keys.d) controlsRef.current.moveRight(distance);

    const pos = controlsRef.current.getObject().position;
    
    // Apply Boundaries (Collisions with walls)
    pos.x = Math.max(roomLimits.minX, Math.min(roomLimits.maxX, pos.x));
    pos.y = Math.max(1.0, Math.min(3.0, pos.y)); // Keep height between 1m and 3m
    pos.z = Math.max(roomLimits.minZ, Math.min(roomLimits.maxZ, pos.z));
  });

  return null;
}
