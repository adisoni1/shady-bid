import { Link } from "react-router-dom";

export default function ComingSoon({ title, blurb }: { title: string; blurb: string }) {
  return (
    <section className="section narrow coming-soon">
      <span className="badge badge-beta">COMING SOON</span>
      <h1 className="grad">{title}</h1>
      <p className="lede">{blurb}</p>
      <Link to="/#apply" className="btn btn-lg">Join the beta →</Link>
    </section>
  );
}
