import React from 'react';

export interface ChartDataPoint {
  category: string;
  value: number;
  fullMark: number;
  fill?: string;
}

export interface SectionContent {
  id: string;
  title: string;
  // Fix: Use React.ReactNode to avoid 'Cannot find namespace JSX' error
  content: string | React.ReactNode;
  quote?: string;
}

export enum ViewState {
  INTRO,
  THEORY,
  DATA,
  CONCLUSION
}