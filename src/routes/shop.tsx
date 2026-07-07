import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState } from "react";
import confetti from "canvas-confetti";
import { useGame } from "@/lib/game-store";
import { getCompanion } from "@/lib/game-data";
import { Companion } from "@/components/Companion";
import { HUD } from "@/components/HUD";
import { Sparkles } from "@/components/Sparkles";
import { BottomNav } from "@/components/BottomNav";
import { SHOP_ITEMS, type ShopSlot, type ShopItem } from "@/lib/shop-items";
import { sfx } from "@/lib/sfx";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "Companion Shop — FINNOVA" },
      { name: "description", content: "Customize your companion with hats, capes, and more!" },
    ],
  }),
  component: Shop,
});

type Tab = "hat" | "cape" | "glasses" | "bg";

const SLOT_META: Record<Tab, { emoji: string; label: string }> = {
  hat: { emoji: "🎩", label: "Hats" },
  cape: { emoji: "🦸", label: "Capes" },
  glasses: { emoji: "🕶️", label: "Glasses" },
  bg: { emoji: "✨", label: "Backgrounds" },
};

function Shop() {
  const { coins, ownedItems, equippedItems, buyItem, equipItem, isPremium, companion } = useGame();
  const c = getCompanion(companion?.id);
  const [tab, setTab] = useState<Tab>("hat");
  const [previewItem, setPreviewItem] = useState<ShopItem | null>(null);

  const items = SHOP_ITEMS.filter((i) => i.slot === tab);

  const handleBuy = (item: ShopItem) => {
    sfx.coin();
    const ok = buyItem(item.id, item.cost);
    if (ok) {
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.5 }, colors: ["#FFD166", "#06d6a0"] });
      equipItem(item.slot, item.id);
      setPreviewItem(item);
    }
  };

  const handleEquip = (item: ShopItem) => {
    sfx.click();
    equipItem(item.slot, item.id);
    setPreviewItem(item);
  };

  const handleUnequip = (slot: ShopSlot) => {
    sfx.pop();
    equipItem(slot, undefined);
    setPreviewItem(null);
  };

  return (
    <main className="min-h-screen pb-24" style={{ background: "linear-gradient(180deg,#fff8ec 0%,#e8f6ff 100%)" }}>
      <Sparkles count={14} />

      <header className="sticky top-0 z-20 backdrop-blur-md bg-white/80 border-b border-black/5">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <div className="font-display text-[10px] tracking-widest text-muted-foreground">COMPANION SHOP</div>
            <h1 className="font-display font-bold text-xl">🛍️ Dress Up</h1>
          </div>
          <HUD />
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-4">
        {/* Companion Preview */}
        <div className="chunky-card p-6 mb-4 text-center relative overflow-hidden" style={{ background: previewItem ? previewItem.rarityBg : "white" }}>
          <div className="font-display text-xs tracking-widest text-muted-foreground mb-2">
            PREVIEW · {c.name}
          </div>
          <div className="mx-auto" style={{ width: 120, height: 120 }}>
            {companion?.id && <Companion id={companion.id} size={120} bob />}
          </div>
          <div className="mt-2 flex items-center justify-center gap-2">
            {(["hat", "cape", "glasses", "bg"] as ShopSlot[]).map((slot) => {
              const equipped = equippedItems[slot];
              const item = equipped ? SHOP_ITEMS.find((i) => i.id === equipped) : null;
              return (
                <button
                  key={slot}
                  onClick={() => {
                    if (equipped) {
                      setTab(slot as Tab);
                      setPreviewItem(item || null);
                    } else {
                      setTab(slot as Tab);
                    }
                  }}
                  className="w-9 h-9 rounded-full grid place-items-center text-lg border-2 transition-all"
                  style={{
                    borderColor: item ? item.rarityBorder : "#e2e8f0",
                    background: item ? item.rarityBg : "white",
                    transform: equipped ? "scale(1.15)" : "scale(1)",
                  }}
                >
                  {item ? item.emoji : SLOT_META[slot as Tab].emoji}
                </button>
              );
            })}
          </div>
          {coins < 20 && (
            <div className="mt-2 text-xs font-display text-muted-foreground">
              Earn more coins by completing missions! 🪙
            </div>
          )}
        </div>

        {/* Slot Tabs */}
        <div className="flex gap-2 p-1.5 rounded-2xl mb-4" style={{ background: "rgba(0,0,0,0.05)" }}>
          {(Object.entries(SLOT_META) as [Tab, typeof SLOT_META[Tab]][]).map(([key, meta]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className="flex-1 py-2 rounded-xl font-display font-bold text-sm transition-all"
              style={{
                background: tab === key ? "white" : "transparent",
                color: tab === key ? "#ef476f" : "#94a3b8",
                boxShadow: tab === key ? "0 4px 12px rgba(0,0,0,0.08)" : "none",
              }}
            >
              {meta.emoji} {meta.label}
            </button>
          ))}
        </div>

        {/* Items Grid */}
        <div className="grid grid-cols-2 gap-3">
          {items.map((item, i) => {
            const owned = ownedItems.includes(item.id);
            const equipped = equippedItems[item.slot] === item.id;
            const canAfford = coins >= item.cost;
            const lockedByPremium = item.isPremium && !isPremium;

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="chunky-card p-4 text-center relative"
                style={{
                  borderColor: equipped ? item.rarityBorder : item.rarityBorder + "66",
                  background: equipped ? item.rarityBg : "white",
                }}
              >
                {equipped && (
                  <div
                    className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                    style={{ background: "#06d6a0" }}
                  >
                    ✓
                  </div>
                )}
                <div className="text-4xl mb-2">{item.emoji}</div>
                <div className="font-display font-bold text-xs">{item.name}</div>
                <div className="text-[10px] text-muted-foreground mt-0.5">{item.description}</div>
                <div className="mt-1">
                  <span
                    className="text-[9px] font-display font-bold uppercase px-1.5 py-0.5 rounded-full"
                    style={{ color: unlocked(item) ? item.rarityColor : "#94a3b8", background: unlocked(item) ? item.rarityBg : "#f1f5f9" }}
                  >
                    {item.rarity} {item.isPremium && "👑"}
                  </span>
                </div>

                {lockedByPremium ? (
                  <button
                    className="mt-2 w-full py-1.5 rounded-xl font-display font-bold text-[10px] text-white"
                    style={{ background: "linear-gradient(135deg,#6c4bf4,#ef476f)" }}
                  >
                    👑 Plus Only
                  </button>
                ) : owned ? (
                  equipped ? (
                    <button
                      onClick={() => handleUnequip(item.slot)}
                      className="mt-2 w-full py-1.5 rounded-xl font-display font-bold text-[10px] bg-gray-100 border"
                    >
                      Unequip
                    </button>
                  ) : (
                    <button
                      onClick={() => handleEquip(item)}
                      className="mt-2 w-full py-1.5 rounded-xl font-display font-bold text-[10px] text-white"
                      style={{ background: item.rarityColor }}
                    >
                      Equip
                    </button>
                  )
                ) : (
                  <button
                    onClick={() => (canAfford ? handleBuy(item) : sfx.wrong())}
                    disabled={!canAfford}
                    className="mt-2 w-full py-1.5 rounded-xl font-display font-bold text-[10px] disabled:opacity-40 text-white"
                    style={{ background: canAfford ? "linear-gradient(135deg,#ffd166,#ef476f)" : "#94a3b8" }}
                  >
                    🪙 {item.cost}
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      <BottomNav />
    </main>
  );
}

function unlocked(_item: ShopItem) {
  return true;
}
