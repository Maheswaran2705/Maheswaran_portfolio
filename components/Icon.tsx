const paths = {
  arrow: "M7 17 17 7M9 7h8v8",
  download: "M12 4v11m0 0 4.5-4.5M12 15l-4.5-4.5M4 16v4h16v-4",
};

export default function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
