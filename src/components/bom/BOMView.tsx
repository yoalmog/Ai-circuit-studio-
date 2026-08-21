import React, { useMemo } from 'react';
import { CircuitComponent, BOMItem } from '../../types/circuit';
import { COMPONENT_CATALOG } from '../catalog/componentDefinitions';
import { Download, ShoppingCart, DollarSign, ExternalLink, PackageCheck } from 'lucide-react';

interface BOMViewProps {
  isOpen: boolean;
  onClose: () => void;
  components: CircuitComponent[];
  projectName?: string;
}

export const BOMView: React.FC<BOMViewProps> = ({
  isOpen,
  onClose,
  components,
  projectName = 'Tinkered Project',
}) => {
  if (!isOpen) return null;

  // Aggregate components into BOM line items
  const bomItems: BOMItem[] = useMemo(() => {
    const map = new Map<string, { comp: CircuitComponent; count: number; designators: string[] }>();

    components.forEach((comp, idx) => {
      const key = `${comp.type}_${comp.properties?.value || ''}_${comp.properties?.color || ''}`;
      const prefix = comp.type.startsWith('arduino') || comp.type.startsWith('esp') ? 'U' : comp.type.startsWith('res') ? 'R' : comp.type.startsWith('led') ? 'D' : 'J';
      const desig = `${prefix}${idx + 1}`;

      if (map.has(key)) {
        const item = map.get(key)!;
        item.count += 1;
        item.designators.push(desig);
      } else {
        map.set(key, { comp, count: 1, designators: [desig] });
      }
    });

    const items: BOMItem[] = [];
    const costMap: Record<string, { cost: number; pkg: string; partNum: string }> = {
      'arduino-uno': { cost: 4.50, pkg: 'DIP-28 / Module', partNum: 'A000066' },
      'esp32': { cost: 3.80, pkg: 'SMD / 30-Pin DevKit', partNum: 'ESP32-WROOM-32' },
      'pico': { cost: 4.00, pkg: 'QFN-56 Module', partNum: 'SC0915' },
      'attiny85': { cost: 1.20, pkg: 'DIP-8', partNum: 'ATTINY85-20PU' },
      'breadboard': { cost: 2.50, pkg: 'Solderless 400-Point', partNum: 'BB-400' },
      'led': { cost: 0.05, pkg: 'Through-Hole 5mm', partNum: 'LED-5MM-STD' },
      'rgb-led': { cost: 0.30, pkg: '5mm 4-Pin Diffused', partNum: 'RGB-5MM-CC' },
      'neopixel-ring': { cost: 2.20, pkg: 'Circular PCB 8xWS2812B', partNum: 'WS2812B-RING8' },
      'resistor': { cost: 0.02, pkg: 'Through-Hole Axial 1/4W', partNum: 'CF1/4W-RES' },
      'capacitor': { cost: 0.08, pkg: 'Radial 2.54mm Pitch', partNum: 'CAP-RAD-100N' },
      'potentiometer': { cost: 0.65, pkg: 'Rotary 3-Pin Breadboard', partNum: 'POT-10K-ROT' },
      'photoresistor': { cost: 0.25, pkg: 'LDR 5mm GM5528', partNum: 'GL5528' },
      'pushbutton': { cost: 0.15, pkg: 'Tactile 6x6x5mm', partNum: 'TACT-6X6' },
      'switch': { cost: 0.30, pkg: 'SPDT Slide 2.54mm', partNum: 'SS-12D00' },
      'servo': { cost: 2.80, pkg: 'Micro Servo 9g', partNum: 'SG90' },
      'buzzer': { cost: 0.40, pkg: 'Through-Hole 12mm', partNum: 'PIEZO-12MM' },
      'relay': { cost: 1.10, pkg: '5V SPDT Isolated Module', partNum: 'SRD-05VDC-SL-C' },
      'oled-ssd1306': { cost: 3.20, pkg: '0.96" I2C 128x64 PCB', partNum: 'SSD1306-0.96' },
      'lcd1602': { cost: 3.50, pkg: '16x2 HD44780 + I2C', partNum: 'LCD1602-I2C' },
      'ultrasonic': { cost: 1.50, pkg: 'Transducer Module', partNum: 'HC-SR04' },
      'dht22': { cost: 2.90, pkg: 'Single Bus Digital 4-Pin', partNum: 'DHT22 / AM2302' },
      'pir': { cost: 1.40, pkg: 'Dome Lens Module', partNum: 'HC-SR501' },
      'battery-9v': { cost: 1.50, pkg: 'PP3 9V Battery', partNum: '6LR61 / 9V' },
      'transistor-npn': { cost: 0.10, pkg: 'TO-92', partNum: '2N2222A' },
      'diode': { cost: 0.05, pkg: 'DO-41 Axial', partNum: '1N4007' },
    };

    map.forEach(({ comp, count, designators }, key) => {
      const meta = COMPONENT_CATALOG[comp.type] || COMPONENT_CATALOG['arduino-uno'];
      const pricing = costMap[comp.type] || { cost: 0.50, pkg: 'Standard Package', partNum: 'GENERIC-PART' };
      const unitCost = pricing.cost;
      const totalCost = unitCost * count;

      items.push({
        id: key,
        designator: designators.join(', '),
        name: comp.label || meta.name,
        category: meta.category,
        description: meta.description,
        package: pricing.pkg,
        qty: count,
        unitCost,
        totalCost,
        supplierUrl: `https://www.mouser.com/c/?q=${encodeURIComponent(pricing.partNum)}`,
        partNumber: pricing.partNum,
      });
    });

    return items;
  }, [components]);

  const totalBOMCost = bomItems.reduce((acc, item) => acc + item.totalCost, 0);

  const handleExportCsv = () => {
    const headers = ['Item #', 'Designator', 'Component Name', 'Category', 'Package', 'Qty', 'Unit Price ($)', 'Total Price ($)', 'MPN / Part Number'];
    const rows = bomItems.map((item, idx) => [
      idx + 1,
      `"${item.designator}"`,
      `"${item.name}"`,
      `"${item.category}"`,
      `"${item.package}"`,
      item.qty,
      item.unitCost.toFixed(2),
      item.totalCost.toFixed(2),
      `"${item.partNumber}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectName.toLowerCase().replace(/\s+/g, '_')}_BOM.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="flex flex-col w-full max-w-5xl h-[85vh] bg-[#161616] rounded-lg border border-gray-800 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#1e1e1e] border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded bg-green-500/10 text-green-400 border border-green-500/20">
              <PackageCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-100 flex items-center gap-2">
                Bill of Materials (BOM)
                <span className="text-[10px] px-2 py-0.5 rounded bg-[#222] text-green-400 font-semibold border border-gray-700">
                  {bomItems.length} Parts Defined
                </span>
              </h2>
              <p className="text-xs text-gray-400">
                Detailed parts list with footprint packages, unit costs & vendor references
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCsv}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-green-600 hover:bg-green-500 text-white text-xs font-semibold shadow-md transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded text-gray-400 hover:text-gray-200 hover:bg-[#222] text-xs font-medium ml-2"
            >
              Close
            </button>
          </div>
        </div>

        {/* Cost Summary Banner */}
        <div className="grid grid-cols-3 gap-4 px-6 py-4 bg-[#0F0F0F] border-b border-gray-800 text-xs">
          <div className="bg-[#1e1e1e] p-3 rounded-md border border-gray-800">
            <div className="text-gray-400 mb-1 text-[11px] uppercase tracking-wider">Total Components</div>
            <div className="text-xl font-bold text-gray-100">
              {components.length} <span className="text-xs font-normal text-gray-500">pcs</span>
            </div>
          </div>
          <div className="bg-[#1e1e1e] p-3 rounded-md border border-gray-800">
            <div className="text-gray-400 mb-1 text-[11px] uppercase tracking-wider">Unique Part Types</div>
            <div className="text-xl font-bold text-blue-400">{bomItems.length} line items</div>
          </div>
          <div className="bg-[#1e1e1e] p-3 rounded-md border border-gray-800">
            <div className="text-gray-400 mb-1 text-[11px] uppercase tracking-wider">Estimated Unit Production Cost</div>
            <div className="text-xl font-bold text-green-400 font-mono">
              ${totalBOMCost.toFixed(2)} USD
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-auto p-4 bg-[#0F0F0F]">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-gray-800 text-gray-400 bg-[#161616]">
                <th className="py-2.5 px-3 font-semibold">#</th>
                <th className="py-2.5 px-3 font-semibold">Designator</th>
                <th className="py-2.5 px-3 font-semibold">Component</th>
                <th className="py-2.5 px-3 font-semibold">Package / Footprint</th>
                <th className="py-2.5 px-3 font-semibold text-center">Qty</th>
                <th className="py-2.5 px-3 font-semibold text-right">Unit ($)</th>
                <th className="py-2.5 px-3 font-semibold text-right">Total ($)</th>
                <th className="py-2.5 px-3 font-semibold text-center">Supplier</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800 text-gray-300">
              {bomItems.map((item, idx) => (
                <tr key={item.id} className="hover:bg-[#1e1e1e]/60 transition-colors">
                  <td className="py-3 px-3 text-gray-500 font-mono">{idx + 1}</td>
                  <td className="py-3 px-3 font-mono text-blue-400 font-semibold">{item.designator}</td>
                  <td className="py-3 px-3">
                    <div className="font-semibold text-gray-200">{item.name}</div>
                    <div className="text-[11px] text-gray-400">{item.description}</div>
                  </td>
                  <td className="py-3 px-3 font-mono text-gray-400">{item.package}</td>
                  <td className="py-3 px-3 text-center font-bold text-gray-100">{item.qty}</td>
                  <td className="py-3 px-3 text-right font-mono text-gray-300">${item.unitCost.toFixed(2)}</td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-green-400">
                    ${item.totalCost.toFixed(2)}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <a
                      href={item.supplierUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] px-2 py-1 rounded bg-[#222] hover:bg-[#282828] border border-gray-700 text-gray-300 transition-colors"
                    >
                      <span>Mouser/LCSC</span>
                      <ExternalLink className="w-3 h-3 text-gray-400" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
