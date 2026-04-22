type Props = {
  transportMode: string;
  setTransportMode: (mode: string) => void;
};

export default function TransportSelector({
  transportMode,
  setTransportMode,
}: Props) {
  const modes = [
    { id: "car", icon: "🚗" },
    { id: "bike", icon: "🏍️" },
    { id: "walk", icon: "🚶" },
  ];

  return (
    <div className="absolute top-6 left-1/2 -translate-x-1/2 flex gap-2 bg-white/90 backdrop-blur-md px-3 py-2 rounded-full shadow-md">
      {modes.map((mode) => (
        <button
          key={mode.id}
          onClick={() => setTransportMode(mode.id)}
          className={`px-3 py-1 rounded-full text-lg transition ${
            transportMode === mode.id
              ? "bg-black text-white"
              : "bg-gray-200"
          }`}
        >
          {mode.icon}
        </button>
      ))}
    </div>
  );
}