"use client";

type Props = {
  selectedTime: number;
  setSelectedTime: (time: number) => void;
};

const times = [15, 30, 45, 60];

export default function TimePicker({ selectedTime, setSelectedTime }: Props) {
  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3 bg-white/90 backdrop-blur-md px-4 py-2 rounded-full shadow-lg">
      {times.map((time) => (
        <button
          key={time}
          onClick={() => setSelectedTime(time)}
          className={`px-4 py-2 rounded-full text-sm font-medium transition ${
            selectedTime === time
              ? "bg-black text-white"
              : "bg-gray-200 text-gray-800 hover:bg-gray-300"
          }`}
        >
          {time} min
        </button>
      ))}
    </div>
  );
}