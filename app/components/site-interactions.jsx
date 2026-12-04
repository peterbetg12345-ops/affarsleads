'use client';
import {useEffect} from 'react';
import {initSite} from './site-client.mjs';
import {initCalculator} from './calculator-client.mjs';

export default function SiteInteractions({calculator = false, norwegian = false}) {
  useEffect(() => {
    const cleanSite = initSite(norwegian);
    const cleanCalculator = calculator ? initCalculator(norwegian) : () => {};
    return () => {cleanCalculator(); cleanSite();};
  }, [calculator, norwegian]);
  return null;
}
