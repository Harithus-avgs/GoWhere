"use client";

import { useState } from "react";
import MapView from "@/components/Map";
import TimePicker from "@/components/TimePicker";
import TransportSelector from "@/components/TransportSelector";

export default function Home() {
  const [selectedTime, setSelectedTime] = useState(30);
  const [transportMode, setTransportMode] = useState("car");

  return (
    <main className="w-screen h-screen relative">


      <MapView
        selectedTime={selectedTime}
        transportMode={transportMode}
      />

      <TransportSelector
        transportMode={transportMode}
        setTransportMode={setTransportMode}
      />
      <TimePicker
        selectedTime={selectedTime}
        setSelectedTime={setSelectedTime}
      />
    </main>
  );
}