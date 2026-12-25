export default function Card({
  children,
  onClick,
  className = "",
  variant = "default",
}) {
  const styles = {
    default: "bg-white border border-gray-100",
    categories: "bg-[#245C45] text-white",
    featured: "bg-[#173D30] text-white",
  };

  return (
    <div
      onClick={onClick}
      className={`rounded-3xl shadow-sm p-5 ${styles[variant] || styles.default} ${className}`}
    >
      {children}
    </div>
  );
}