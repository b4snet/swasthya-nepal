import { useId } from 'react';

/** Swasthya's four-part medical mark, shared across public and staff surfaces. */
export function BrandMark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <rect width="40" height="40" rx="12" fill="#08796C" />
      <path d="M17.5 7.5h5v8h8v5h-8v3h-5v-3h-8v-5h8z" fill="#fff" />
      <path d="M17.5 25h5v7.5h-5z" fill="#9CE9CA" />
    </svg>
  );
}

const ridge = (x: number) =>
  105 - 67 * Math.exp(-Math.pow((x - 350) / 63, 2))
  - 41 * Math.exp(-Math.pow((x - 475) / 44, 2))
  - 28 * Math.exp(-Math.pow((x - 205) / 55, 2));

/** Original contour artwork inspired by the Himalayan landscape. */
export function BrandLandscape({ className = '' }: { className?: string }) {
  const id = useId().replace(/:/g, '');
  const contours = Array.from({ length: 25 }, (_, layer) => {
    const points = Array.from({ length: 33 }, (_, i) => {
      const x = i * 20;
      const y = ridge(x) + layer * 7.1
        + Math.sin(x / 43 + layer * 0.17) * (2 + layer * 0.22)
        + Math.sin(x / 91 - layer * 0.13) * 6;
      return [x, y];
    });
    let path = `M ${points[0][0]} ${points[0][1]}`;
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i];
      const [px, py] = points[i - 1];
      path += ` C ${px + 10} ${py}, ${x - 10} ${y}, ${x} ${y}`;
    }
    return path;
  });
  return (
    <svg className={className} viewBox="0 0 640 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`contour-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#B3F5DC" stopOpacity=".12" />
          <stop offset=".55" stopColor="#A3F1D3" stopOpacity=".75" />
          <stop offset="1" stopColor="#57DAB6" stopOpacity=".25" />
        </linearGradient>
      </defs>
      <circle cx="470" cy="45" r="26" fill="#BFF5D7" opacity=".16" />
      <circle cx="470" cy="45" r="35" fill="none" stroke="#A6E9D1" strokeOpacity=".25" />
      <g fill="none" stroke={`url(#contour-${id})`} strokeWidth="1.15">
        {contours.map((path, i) => <path key={i} d={path} />)}
      </g>
      <g fill="#C6F9E5">
        <circle cx="350" cy="39" r="3" />
        <circle cx="475" cy="65" r="2.5" />
      </g>
    </svg>
  );
}
