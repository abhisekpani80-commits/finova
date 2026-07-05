import { motion } from "framer-motion";
import { getCompanion } from "@/lib/game-data";
import type { CompanionId } from "@/lib/game-store";
import { useGame } from "@/lib/game-store";
import { getShopItem } from "@/lib/shop-items";

type Props = {
  id: CompanionId;
  size?: number;
  bob?: boolean;
  className?: string;
};

export function Companion({ id, size = 160, bob = true, className = "" }: Props) {
  const c = getCompanion(id);
  const equippedItems = useGame((s) => s.equippedItems);

  const hatItem = equippedItems.hat ? getShopItem(equippedItems.hat) : null;
  const glassesItem = equippedItems.glasses ? getShopItem(equippedItems.glasses) : null;
  const bgItem = equippedItems.bg ? getShopItem(equippedItems.bg) : null;

  return (
    <motion.div
      className={`relative ${className}`}
      style={{ width: size, height: size }}
      animate={bob ? { y: [0, -8, 0], rotate: [-1.5, 1.5, -1.5] } : undefined}
      transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
    >
      {/* Background aura */}
      {bgItem && (
        <motion.div
          className="absolute inset-0 rounded-full grid place-items-center"
          animate={{ scale: [1, 1.08, 1], opacity: [0.6, 0.9, 0.6] }}
          transition={{ duration: 3, repeat: Infinity }}
          style={{ fontSize: size * 0.9 }}
        >
          {bgItem.emoji}
        </motion.div>
      )}

      {/* Shadow */}
      <div
        className="absolute left-1/2 -translate-x-1/2 rounded-[50%] blur-md"
        style={{
          bottom: -size * 0.04,
          width: size * 0.7,
          height: size * 0.12,
          background: `radial-gradient(ellipse, ${c.color}55, transparent 70%)`,
        }}
      />

      {/* Mascot image */}
      <img
        src={c.img}
        alt={c.name}
        className="absolute inset-0 w-full h-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.15)]"
        draggable={false}
      />

      {/* Hat overlay */}
      {hatItem && (
        <div
          className="absolute left-1/2 -translate-x-1/2 grid place-items-center"
          style={{ top: -size * 0.05, fontSize: size * 0.35, zIndex: 10, filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.2))" }}
        >
          {hatItem.emoji}
        </div>
      )}

      {/* Glasses overlay */}
      {glassesItem && (
        <div
          className="absolute left-1/2 -translate-x-1/2 grid place-items-center"
          style={{ top: size * 0.32, fontSize: size * 0.25, zIndex: 10, filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.2))" }}
        >
          {glassesItem.emoji}
        </div>
      )}
    </motion.div>
  );
}
