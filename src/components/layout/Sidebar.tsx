import React, { useState, useMemo } from 'react';
import { COMPONENT_CATALOG } from '../catalog/componentDefinitions';
import {
  Search,
  Cpu,
  Zap,
  Activity,
  RotateCw,
  Tv,
  BatteryCharging,
  Layers,
  Plus,
} from 'lucide-react';

interface SidebarProps {
  onAddComponent: (type: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onAddComponent }) => {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const categories = [
    { id: 'all', label: 'All Parts', icon: Layers },
    { id: 'microcontrollers', label: 'MCUs & Dev', icon: Cpu },
    { id: 'sensors', label: 'Sensors', icon: Activity },
    { id: 'actuators', label: 'Motors & Audio', icon: RotateCw },
    { id: 'displays', label: 'Displays', icon: Tv },
    { id: 'passives', label: 'Passives', icon: Zap },
    { id: 'power', label: 'Power', icon: BatteryCharging },
  ];

  const filteredComponents = useMemo(() => {
    return Object.values(COMPONENT_CATALOG).filter((item) => {
      const matchCat = activeCategory === 'all' || item.category === activeCategory;
      const matchSearch =
        search === '' ||
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.description.toLowerCase().includes(search.toLowerCase()) ||
        item.type.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [search, activeCategory]);

  return (
    <aside className="w-72 bg-[#161616] border-r border-gray-800 flex flex-col h-full select-none z-20 text-gray-200">
      {/* Sidebar Header & Search */}
      <div className="p-3.5 border-b border-gray-800 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
            COMPONENTS
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#222] text-gray-400 border border-gray-700">
            {Object.keys(COMPONENT_CATALOG).length} AVAILABLE
          </span>
        </div>

        {/* Search input */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Arduino, ESP32, BME280, Motor..."
            className="w-full pl-8 pr-3 py-1.5 bg-[#0F0F0F] border border-gray-700 rounded text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-1">
          {categories.map((c) => {
            const Icon = c.icon;
            const isSelected = activeCategory === c.id;
            return (
              <button
                key={c.id}
                onClick={() => setActiveCategory(c.id)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-semibold tracking-wide uppercase transition-colors ${
                  isSelected
                    ? 'bg-blue-600/20 text-blue-400 border border-blue-500'
                    : 'bg-[#222] text-gray-400 hover:text-gray-200 border border-gray-700/60 hover:border-gray-600'
                }`}
              >
                <Icon className="w-3 h-3" />
                <span>{c.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Component Grid */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filteredComponents.map((item) => {
          let CompIcon = Cpu;
          if (item.category === 'sensors') CompIcon = Activity;
          else if (item.category === 'actuators') CompIcon = RotateCw;
          else if (item.category === 'displays') CompIcon = Tv;
          else if (item.category === 'passives') CompIcon = Zap;
          else if (item.category === 'power') CompIcon = BatteryCharging;

          return (
            <div
              key={item.type}
              onClick={() => onAddComponent(item.type)}
              className="group flex items-center justify-between p-2.5 bg-[#222] hover:bg-[#282828] border border-gray-700/80 hover:border-blue-500 rounded cursor-pointer transition-all shadow-sm"
            >
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded bg-[#161616] group-hover:bg-blue-600/10 border border-gray-700 flex items-center justify-center text-gray-400 group-hover:text-blue-400 shrink-0 transition-colors">
                  <CompIcon className="w-4 h-4" />
                </div>
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-gray-200 group-hover:text-blue-400 transition-colors">
                    {item.name}
                  </div>
                  <div className="text-[11px] text-gray-400 line-clamp-1 leading-tight">
                    {item.description}
                  </div>
                  <div className="text-[10px] text-gray-500 font-mono uppercase">
                    {item.pins.length} Pins • {item.category}
                  </div>
                </div>
              </div>

              <button
                title="Add to Canvas"
                className="p-1.5 rounded bg-[#161616] group-hover:bg-blue-600 text-gray-400 group-hover:text-white transition-colors shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}

        {filteredComponents.length === 0 && (
          <div className="text-center py-10 text-gray-500 text-xs">
            No electronic components match your search.
          </div>
        )}
      </div>
    </aside>
  );
};
