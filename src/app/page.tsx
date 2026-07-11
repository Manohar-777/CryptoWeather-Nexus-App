"use client";
import CryptoSection from "./components/CryptoSection";
import WeatherSection from "./components/WeatherSection";
import ErrorBoundary from "./components/ErrorBoundary";

export default function Home() {
  return (
    <main className="p-6">
      <ErrorBoundary
        componentName="CryptoSection"
        fallbackMessage="Crypto market data is temporarily unavailable. Other sections are still working."
      >
        <CryptoSection />
      </ErrorBoundary>

      <ErrorBoundary
        componentName="WeatherSection"
        fallbackMessage="Weather data is temporarily unavailable. Other sections are still working."
      >
        <WeatherSection />
      </ErrorBoundary>
    </main>
  );
}
