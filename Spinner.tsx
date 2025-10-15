interface SpinnerProps {
  sm?: boolean;
}

export function Spinner({ sm }: SpinnerProps) {
  return (
    <div 
      className={`animate-spin rounded-full border-4 border-primary/20 border-t-primary ${
        sm ? "w-6 h-6" : "w-10 h-10"
      }`} 
    />
  );
}