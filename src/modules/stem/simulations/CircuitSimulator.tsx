import React, { useEffect, useRef, useState } from 'react';
import { Power, RotateCcw } from 'lucide-react';
import { Button } from '../../../components/common/Button';

export const CircuitSimulator: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [voltage, setVoltage] = useState(12);
  const [r1, setR1] = useState(4);
  const [r2, setR2] = useState(6);
  const [topology, setTopology] = useState<'series' | 'parallel'>('series');
  const [switchClosed, setSwitchClosed] = useState(true);

  const rTotal =
    topology === 'series'
      ? r1 + r2
      : Number(((r1 * r2) / (r1 + r2)).toFixed(2));
  const totalCurrent = switchClosed ? Number((voltage / rTotal).toFixed(2)) : 0;
  const totalPower = switchClosed ? Number((voltage * totalCurrent).toFixed(2)) : 0;
  const branch1Current = switchClosed
    ? topology === 'series'
      ? totalCurrent
      : Number((voltage / r1).toFixed(2))
    : 0;
  const branch2Current = switchClosed
    ? topology === 'series'
      ? totalCurrent
      : Number((voltage / r2).toFixed(2))
    : 0;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let phase = 0;

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Clean architectural blueprint grid
      ctx.strokeStyle = '#F0F0F0';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 24) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Main circuit loop coordinates
      const left = 90;
      const right = w - 90;
      const top = 70;
      const bottom = h - 70;
      const midY = (top + bottom) / 2;

      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 2.5;

      // Left branch (DC Cell)
      ctx.beginPath();
      ctx.moveTo(left, top);
      ctx.lineTo(left, midY - 14);
      ctx.moveTo(left, midY + 14);
      ctx.lineTo(left, bottom);
      ctx.stroke();

      // Battery plates
      ctx.beginPath();
      ctx.lineWidth = 3;
      ctx.moveTo(left - 18, midY - 14);
      ctx.lineTo(left + 18, midY - 14);
      ctx.lineWidth = 5;
      ctx.moveTo(left - 10, midY + 14);
      ctx.lineTo(left + 10, midY + 14);
      ctx.stroke();

      ctx.fillStyle = '#111111';
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.fillText(`${voltage} V`, left - 56, midY + 4);

      // Top wire with switch
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(left, top);
      ctx.lineTo(left + 110, top);
      if (switchClosed) {
        ctx.lineTo(left + 170, top);
      } else {
        ctx.moveTo(left + 110, top);
        ctx.lineTo(left + 162, top - 22);
      }
      ctx.moveTo(left + 170, top);
      ctx.lineTo(right, top);
      ctx.stroke();

      // Switch terminals
      ctx.fillStyle = '#111111';
      ctx.beginPath();
      ctx.arc(left + 110, top, 4, 0, Math.PI * 2);
      ctx.arc(left + 170, top, 4, 0, Math.PI * 2);
      ctx.fill();

      // Bottom return wire
      ctx.beginPath();
      ctx.moveTo(left, bottom);
      ctx.lineTo(right, bottom);
      ctx.stroke();

      const drawResistor = (x: number, y: number, label: string) => {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#111111';
        ctx.lineWidth = 2;
        ctx.fillRect(x - 32, y - 14, 64, 28);
        ctx.strokeRect(x - 32, y - 14, 64, 28);
        ctx.fillStyle = '#111111';
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(label, x, y + 4);
        ctx.textAlign = 'left';
      };

      if (topology === 'series') {
        ctx.beginPath();
        ctx.moveTo(right, top);
        ctx.lineTo(right, bottom);
        ctx.stroke();
        drawResistor(right, top + 65, `R1 ${r1}Ω`);
        drawResistor(right, bottom - 65, `R2 ${r2}Ω`);
      } else {
        const innerX = right - 120;
        ctx.beginPath();
        ctx.moveTo(innerX, top);
        ctx.lineTo(innerX, bottom);
        ctx.moveTo(right, top);
        ctx.lineTo(right, bottom);
        ctx.stroke();
        drawResistor(innerX, midY, `R1 ${r1}Ω`);
        drawResistor(right, midY, `R2 ${r2}Ω`);
      }

      // Animated electron drift particles when switch is closed
      if (switchClosed && totalCurrent > 0) {
        const speed = Math.min(4.5, Math.max(0.6, totalCurrent * 0.45));
        phase = (phase + speed) % 40;
        ctx.fillStyle = '#111111';
        for (let x = left + phase; x < right; x += 40) {
          ctx.beginPath();
          ctx.arc(x, top, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
        for (let x = right - phase; x > left; x -= 40) {
          ctx.beginPath();
          ctx.arc(x, bottom, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animId);
  }, [voltage, r1, r2, topology, switchClosed, totalCurrent]);

  return (
    <div className="rounded-xl border border-[#E5E5E5] bg-white overflow-hidden">
      <div className="border-b border-[#E5E5E5] bg-[#F7F7F7] px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs text-[#737373]">Interactive Physics Sandbox · Works Offline</p>
          <h3 className="font-display text-base font-semibold text-[#111111]">
            Direct Current (DC) Circuit & Ohm’s Law Simulator
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={switchClosed ? 'primary' : 'secondary'}
            onClick={() => setSwitchClosed((prev) => !prev)}
          >
            <Power className="h-3.5 w-3.5" />
            <span>{switchClosed ? 'Switch: Closed' : 'Switch: Open'}</span>
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setVoltage(12);
              setR1(4);
              setR2(6);
              setTopology('series');
              setSwitchClosed(true);
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 p-4 sm:p-6 bg-white flex items-center justify-center border-b lg:border-b-0 lg:border-r border-[#E5E5E5]">
          <canvas
            ref={canvasRef}
            width={640}
            height={340}
            className="w-full max-w-[640px] h-auto rounded-lg border border-[#E5E5E5] bg-white"
          />
        </div>

        <div className="lg:col-span-4 p-6 space-y-5 bg-[#F7F7F7]">
          <div className="flex items-center gap-1 rounded-lg bg-white p-1 border border-[#E5E5E5]">
            <button
              type="button"
              onClick={() => setTopology('series')}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                topology === 'series' ? 'bg-[#111111] text-white' : 'text-[#525252]'
              }`}
            >
              Series
            </button>
            <button
              type="button"
              onClick={() => setTopology('parallel')}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                topology === 'parallel' ? 'bg-[#111111] text-white' : 'text-[#525252]'
              }`}
            >
              Parallel
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-medium text-[#111111]">
                <span>Supply Voltage (V)</span>
                <span className="font-mono">{voltage} V</span>
              </div>
              <input
                type="range"
                min={1}
                max={24}
                value={voltage}
                onChange={(e) => setVoltage(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#111111]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-[#111111]">
                <span>Resistor R1 (Ω)</span>
                <span className="font-mono">{r1} Ω</span>
              </div>
              <input
                type="range"
                min={1}
                max={20}
                value={r1}
                onChange={(e) => setR1(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#111111]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-[#111111]">
                <span>Resistor R2 (Ω)</span>
                <span className="font-mono">{r2} Ω</span>
              </div>
              <input
                type="range"
                min={1}
                max={20}
                value={r2}
                onChange={(e) => setR2(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#111111]"
              />
            </div>
          </div>

          <div className="rounded-lg border border-[#E5E5E5] bg-white p-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#737373]">Equivalent Resistance (R_eq)</span>
              <span className="font-mono font-semibold text-[#111111]">{rTotal} Ω</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#737373]">Total Current (I = V / R_eq)</span>
              <span className="font-mono font-semibold text-[#111111]">{totalCurrent} A</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#737373]">Branch Currents (I₁ / I₂)</span>
              <span className="font-mono font-semibold text-[#111111]">
                {branch1Current} A / {branch2Current} A
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#737373]">Total Power (P = V × I)</span>
              <span className="font-mono font-semibold text-[#111111]">{totalPower} W</span>
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-[#737373]">
            Model assumptions: Ideal DC source with zero internal resistance, ohmic resistors at constant temperature, and negligible conductor resistance.
          </p>
        </div>
      </div>
    </div>
  );
};
