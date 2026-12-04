import { Layers } from "lucide-react";

export default function ModulePlaceholderPage({ title, day, description }) {
  return (
    <div
      className="pulse-card p-4 p-md-5 text-center mx-auto"
      style={{ maxWidth: "600px" }}
    >
      <div
        className="pulse-icon-box mx-auto mb-3"
        style={{ width: "54px", height: "54px" }}
      >
        <Layers size={26} />
      </div>
      <span className="badge rounded-pill text-bg-primary mb-2">{day}</span>
      <h2 className="h4 fw-bold mb-2">{title}</h2>
      <p className="text-secondary small mb-0">{description}</p>
    </div>
  );
}
