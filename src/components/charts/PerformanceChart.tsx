import React from 'react';
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
  type ChartOptions,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

interface PerformanceChartProps {
  labels: string[];
  values: number[];
  datasetLabel?: string;
  height?: number;
}

export const PerformanceChart: React.FC<PerformanceChartProps> = ({
  labels,
  values,
  datasetLabel = 'Score (%)',
  height = 240,
}) => {
  const data = {
    labels,
    datasets: [
      {
        label: datasetLabel,
        data: values,
        backgroundColor: '#111111',
        hoverBackgroundColor: '#404040',
        borderRadius: 4,
        maxBarThickness: 36,
      },
    ],
  };

  const options: ChartOptions<'bar'> = {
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
        beginAtZero: true,
        suggestedMax: 100,
        grid: { color: '#F0F0F0' },
        ticks: { color: '#737373', font: { size: 11 } },
      },
    },
  };

  return (
    <div style={{ height }} className="w-full">
      <Bar data={data} options={options} />
    </div>
  );
};
