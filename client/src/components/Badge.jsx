export default function Badge({ value }) {
  return <span className={`badge ${value}`}>{value}</span>;
}
