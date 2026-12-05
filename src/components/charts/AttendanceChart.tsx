import React from 'react';
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  type ChartOptions,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip);

interface AttendanceChartProps {
  labels: string[];
  values: number[];
  datasetLabel?: string;
  height?: number;
}

export const AttendanceChart: React.FC<AttendanceChartProps> = ({
  labels,
  values,
  datasetLabel = 'Attendance (%)',
  height = 220,
}) => {
  const data = {
    labels,
    datasets: [
      {
        label: datasetLabel,
        data: values,
        borderColor: '#111111',
        backgroundColor: 'rgba(17, 17, 17, 0.06)',
        borderWidth: 2,
        pointBackgroundColor: '#111111',
        pointRadius: 3,
        fill: true,
        tension: 0.25,
      },
    ],
  };

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#111111',
        titleColor: '#FFFFFF',
        bodyColor: '#E5E5E5',
        padding: 10,
        cornerRadius: 6,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#737373', font: { size: 11 } },
      },
      y: {
        min: 50,
        max: 100,
        grid: { color: '#F0F0F0' },
        ticks: { color: '#737373', font: { size: 11 } },
      },
    },
  };

  return (
    <div style={{ height }} className="w-full">
      <Line data={data} options={options} />
    </div>
  );
};
