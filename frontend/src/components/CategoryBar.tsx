"use client";

import { useState } from "react";
import {
  Castle,
  Home,
  House,
  Mountain,
  Palmtree,
  Waves,
  Trees,
  TentTree,
  Building2,
} from "lucide-react";

const categories = [
  { name: "All stays", icon: Home },
  { name: "Amazing pools", icon: Waves },
  { name: "Beachfront", icon: Palmtree },
  { name: "Cabins", icon: House },
  { name: "Countryside", icon: Trees },
  { name: "Design", icon: Building2 },
  { name: "Historical homes", icon: Castle },
  { name: "Mountains", icon: Mountain },
  { name: "Camping", icon: TentTree },
];

interface CategoryBarProps {
  onSelect: (category: string) => void;
}

export default function CategoryBar({ onSelect }: CategoryBarProps) {
  const [activeCategory, setActiveCategory] = useState("All stays");

  function selectCategory(category: string) {
    setActiveCategory(category);
    onSelect(category);
  }

  return (
    <div className="sticky top-20 z-40 border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-[1600px] gap-8 overflow-x-auto px-6 py-4 scrollbar-hide lg:px-10">
        {categories.map(({ name, icon: Icon }) => (
          <button
            key={name}
            type="button"
            onClick={() => selectCategory(name)}
            className={`group flex min-w-fit flex-col items-center gap-2 border-b-2 pb-2 text-xs font-semibold transition ${
              activeCategory === name
                ? "border-[#222222] text-[#222222]"
                : "border-transparent text-gray-500 hover:border-gray-300 hover:text-black"
            }`}
          >
            <Icon
              size={23}
              strokeWidth={1.6}
              className="transition group-hover:-translate-y-0.5"
            />
            <span>{name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
