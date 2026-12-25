export function Title({ children, className = "" }) {
  return (
    <h1 className={`text-3xl sm:text-4xl font-extrabold tracking-tight text-[#173D30] ${className}`}>
      {children}
    </h1>
  );
}

export function H1({ children, className = "" }) {
  return (
    <h2 className={`text-xl sm:text-2xl font-bold tracking-tight text-gray-900 ${className}`}>
      {children}
    </h2>
  );
}

export function Subtitle({ children, className = "" }) {
  return (
    <p className={`text-sm text-gray-500 ${className}`}>
      {children}
    </p>
  );
}